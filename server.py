"""The Kitaab Society website.

  uv run --env-file .env server.py      then open http://localhost:8130

Without a key, or when the credits run low, recorded books still play. Only live talk and new books switch off.
Settings: PORT, HOST, KITAAB_DAILY (credits a day), KITAAB_KEEP (how many of those new books must leave for live talk),
KITAAB_BOOK (the most one new book may cost), KITAAB_CAP (credits in total, no limit unless you set one).
Online (see HOSTING.md): KITAAB_DATA (a folder that survives restarts), KITAAB_IP_HEADER (where the host writes the visitor's address),
KITAAB_JUDGE (a secret code; whoever opens /#/judge/CODE may use the credits kept for judges), KITAAB_JUDGE_KEEP (how many a day).
"""
import hashlib, hmac, ipaddress, json, os, re, secrets, shutil, signal, sys, threading, time
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import director, purse, talk, tongue

HERE = Path(__file__).parent
ROOT = Path(os.environ.get("KITAAB_DATA") or HERE)  # where books/ is
MADE = ROOT / "made"  # books people bring. Only someone who has the link can open one
KEEP = float(os.environ.get("KITAAB_KEEP", 5.0))
BOOK = float(os.environ.get("KITAAB_BOOK", 8.0))
JUDGE = os.environ.get("KITAAB_JUDGE", "").strip()
JUDGE_KEEP = float(os.environ.get("KITAAB_JUDGE_KEEP", 10.0)) if JUDGE else 0.0
PER_SCENE = 1.2  # a new lane, without voices. Those are made when somebody listens
MIN_WORDS, MAX_WORDS, MAX_SCENES = 250, 16000, 4  # 30 full pages
MIN_PAPER = 100  # a bill or a notice is short
MAX_LANES = 40  # in one book, however often its owner adds the next pages
OPEN = re.compile(r"(index\.html|(app|pdf)\.js|app\.css|library\.html|stage\.html|art-map\.html|library/[a-z]+\.js|library/icon/(icon\.svg|icon-\d{2,3}\.png|site\.json)|books/shelf\.json|lang/[a-z]{2}\.json|books/[a-z0-9-]+/[a-z0-9_]+\.(json|js|mp3)|made/[A-Za-z0-9_-]{16}/(story(_[a-z]{2})?\.json|[a-z0-9_]+\.mp3))")
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".png": "image/png"}
SOUNDS = {"audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav"}
STEPS = {"producer": "गलियाँ बाँटी जा रही हैं", "witness": "गवाह बोली परख रहा है", "done": "गली तैयार", "left": "यह गली नहीं बनी", "read": "किताब पढ़ी जा रही है", "verify": "हर बात का सबूत ढूँढा जा रहा है", "tales": "हर बात का सबूत ढूँढा जा रहा है", "write": "गपशप लिखी जा रही है", "listen": "झूठ और सच की आख़िरी जाँच", "stage": "तस्वीरें बन रही हैं", "translate": "दूसरी भाषा में लिखा जा रहा है"}


class No(Exception):
    """A polite refusal the page can show."""
    def __init__(self, code, why):
        super().__init__(why); self.code, self.why = code, why


KEY = re.compile(r"[A-Za-z0-9_-]{32,64}")


def seal(key):
    return hashlib.sha256(key.encode()).hexdigest()


def look(owner):
    """The name of a shelf for visitors. It gives no way back to the key."""
    return hashlib.sha256(b"look " + owner.encode()).hexdigest()[:24]


def judge(who):
    return who.startswith("judge ")


class Site:
    def __init__(self, ai=None, book_ai=None):
        key = bool(os.environ.get("SARVAM_API_KEY"))
        self.ai = ai or (talk.Sarvam() if key else None)
        self.book_ai = book_ai or (lambda folder, keep: talk.Sarvam(folder, keep=keep, budget=BOOK))
        self.jobs, self.voicing, self.lock = {}, threading.Lock(), threading.Lock()
        self.making = {False: threading.Lock(), True: threading.Lock()}  # one new book at a time, and one more for a judge
        self.seen = defaultdict(deque)

    def limit(self, who, what, most, secs):
        """At most `most` calls in `secs` seconds from one address. A judge gets five times as many."""
        most *= 5 if judge(who) else 1
        with self.lock:
            now, q = time.time(), self.seen[who, what]
            while q and q[0] < now - secs:
                q.popleft()
            if len(q) >= most:
                raise No(429, "थोड़ा रुको, मोहल्ला साँस ले रहा है। कुछ देर बाद फिर बोलना।")
            q.append(now)
            if len(self.seen) > 5000:
                for k in [k for k, v in self.seen.items() if not v or v[-1] < now - 86400]:
                    del self.seen[k]

    def status(self, who=""):
        left = purse.left() - (0 if judge(who) else JUDGE_KEEP)
        live = bool(self.ai) and left > 0.3
        return dict(live=live, books=int(min(MAX_SCENES, max(0, (left - KEEP) / PER_SCENE))) if self.ai else 0, words=MAX_WORDS, least=MIN_WORDS, paper=MIN_PAPER)

    def find(self, name, lang="hi"):
        if not re.fullmatch(r"books/[a-z0-9-]+|made/[A-Za-z0-9_-]{16}", str(name)):
            raise No(404, "यह किताब नहीं मिली।")
        folder = ROOT / name if name.startswith("books/") else MADE / name[5:]
        path = next((p for p in (folder / f"story_{lang}.json", folder / "story.json") if p.exists()), None)
        if not path:
            raise No(404, "यह किताब नहीं मिली।")
        return path

    def story(self, name, lang="hi"):
        return json.loads(self.find(name, lang).read_text())

    def scene(self, d):
        scenes, i = self.story(d.get("book"), tongue.known(d.get("lang")))["scenes"], d.get("scene")
        if type(i) is not int or not 0 <= i < len(scenes):
            raise No(400, "यह गली नहीं मिली।")
        return scenes[i]

    def live(self, who):
        if not self.status(who)["live"]:
            raise No(503, "आज के credits ख़त्म। रिकॉर्ड की हुई गपशप सुन सकते हो।")

    # ---- what the page can ask for
    def reply(self, d, who):
        scene, text = self.scene(d), " ".join(str(d.get("text", "")).split())[:300]
        if not text or not isinstance(d.get("talk", []), list) or not isinstance(d.get("told", []), list):
            raise No(400, "कुछ सुनाई नहीं दिया।")
        told = {i for i in d.get("told", []) if type(i) is int} & {f["id"] for f in scene["facts"]}
        said = [dict(who=t["who"], text=str(t["text"])[:400]) for t in d.get("talk", [])[-20:] if isinstance(t, dict) and t.get("who") in ["user", *scene["tellers"]] and "text" in t]
        self.live(who); self.limit(who, "talk", 30, 3600)
        return talk.reply(self.ai, scene, said, told, text, tongue.known(d.get("lang")), d.get("last") is True)

    def voices(self, d, who):
        """The next few lines get their voices, once and for everybody, when the first listener reaches them. Nobody listens: nothing is paid."""
        path, i, start = self.find(d.get("book"), tongue.known(d.get("lang"))), d.get("scene"), d.get("from")
        self.scene(d)
        if type(start) is not int or start < 0:
            raise No(400, "बात समझ नहीं आई।")
        with self.voicing:
            book = json.loads(path.read_text()); s = book["scenes"][i]; lang = tongue.known(book.get("lang"))
            if jobs := talk.few(s, i, start, lang):
                self.live(who); self.limit(who, "voices", 80, 3600)
                talk.record(self.ai, book, path.parent, lang=lang, jobs=jobs)
                new = path.with_suffix(".new"); new.write_text(json.dumps(book, ensure_ascii=False, indent=1)); new.replace(path)
        return dict(lines={n: l.get("clip") for n, l in enumerate(s["lines"])}, invite=(s.get("invite") or {}).get("clip"))

    def practice(self, d, who):
        scene, text = self.scene(d), " ".join(str(d.get("text", "")).split())[:900]
        if not scene.get("practice") or not text:
            raise No(400, "कुछ सुनाई नहीं दिया।")
        self.live(who); self.limit(who, "talk", 30, 3600)
        return talk.practice(self.ai, scene, text, tongue.known(d.get("lang")))

    def visit(self, d, who):
        """Somebody who missed the gossip comes by. Their first line and its voice are made once, like the other voices, and kept with the lane."""
        path, i, lang = self.find(d.get("book"), tongue.known(d.get("lang"))), d.get("scene"), tongue.known(d.get("lang"))
        self.scene(d)
        with self.voicing:
            book = json.loads(path.read_text()); s = book["scenes"][i]; lang = tongue.known(book.get("lang"))
            v = s.get("visit")
            if not v or not v.get("clip"):
                self.live(who); self.limit(who, "talk", 30, 3600)
                v = s["visit"] = v or talk.opener(self.ai, s, lang)
                talk.record(self.ai, book, path.parent, lang=lang, jobs=[(v, v["who"], v["text"], f"{'' if lang == 'hi' else lang + '_'}s{i}_visit.mp3", tongue.folk(s))])
                new = path.with_suffix(".new"); new.write_text(json.dumps(book, ensure_ascii=False, indent=1)); new.replace(path)
        return v

    def tell(self, d, who):
        """You tell the visitor what you heard, in one or two goes with their question between."""
        scene, said, heard = self.scene(d), d.get("said"), d.get("heard")
        if not isinstance(said, list) or len(said) not in (1, 3) or not isinstance(heard, list):
            raise No(400, "बात समझ नहीं आई।")
        said = [" ".join(str(x).split())[:900] for x in said]
        if not all(said):
            raise No(400, "कुछ सुनाई नहीं दिया।")
        heard = {i for i in heard if type(i) is int} & {f["id"] for f in scene["facts"]}
        if not heard:
            raise No(400, "बात समझ नहीं आई।")
        self.live(who); self.limit(who, "talk", 30, 3600)
        return talk.tell(self.ai, scene, said, heard, tongue.known(d.get("lang")))

    def hear(self, sound, kind, who, lang="hi"):
        kind = SOUNDS.get(kind.split(";")[0].strip())
        if not kind or len(sound) < 500:
            raise No(400, "कुछ सुनाई नहीं दिया।")
        self.live(who); self.limit(who, "hear", 40, 3600)
        return dict(text=self.ai.hear(sound, kind, lang)[:900])

    def read(self, image, kind, who, lang="hi"):
        """One photographed page of a PDF, read by Sarvam's Document AI. Too few credits: the page reads it with its own OCR instead."""
        if kind.split(";")[0].strip() != "image/jpeg" or len(image) < 2000:
            raise No(400, "यह पन्ना पढ़ा नहीं गया।")
        self.live(who); self.limit(who, "read", 60, 3600)
        return dict(lines=self.ai.read(image, lang, KEEP + BOOK + (0 if judge(who) else JUDGE_KEEP))[:400])

    # ---- whose book it is. A browser makes a long secret key; only its hash is kept, in a file that is never handed out
    def owned(self, d):
        """The folder and the record of a book, if this key made it. Everybody else may listen, never change."""
        name, key = str(d.get("book")), str(d.get("key"))
        file = MADE / name[5:] / "owner.json"
        if not re.fullmatch(r"made/[A-Za-z0-9_-]{16}", name) or not file.is_file():
            raise No(403, "यह सिर्फ़ किताब लाने वाला कर सकता है।")
        rec = json.loads(file.read_text())
        if not KEY.fullmatch(key) or not hmac.compare_digest(rec["owner"], seal(key)):
            raise No(403, "यह सिर्फ़ किताब लाने वाला कर सकता है।")
        return file.parent, rec

    def records(self):
        for file in sorted(MADE.glob("*/owner.json"), key=lambda p: p.stat().st_mtime):
            try:
                if (file.parent / "story.json").exists():
                    yield f"made/{file.parent.name}", json.loads(file.read_text())
            except (OSError, ValueError):  # erased this very moment
                continue

    def mine(self, d, who):
        """Every book this key made, and the name of the shelf that others may look at."""
        key = str(d.get("key")); self.limit(who, "shelf", 300, 3600)
        if not KEY.fullmatch(key):
            raise No(400, "बात समझ नहीं आई।")
        me = seal(key)
        return dict(look=look(me), books=[dict(book=b, **{k: r[k] for k in ("title", "kind", "paper", "last", "count")}) for b, r in self.records() if hmac.compare_digest(r["owner"], me)])

    def shelf(self, name, who):
        """What a visitor sees. Papers from home are never on it."""
        self.limit(who, "shelf", 300, 3600)
        return dict(books=[dict(book=b, title=r["title"], kind=r["kind"]) for b, r in self.records() if not r["paper"] and hmac.compare_digest(look(r["owner"]), name)])

    def erase(self, d, who):
        """Gone from the disk: the lanes, the page text and the voices."""
        folder, _ = self.owned(d)
        with self.lock:
            if any(j.get("more") == d["book"] and j["state"] == "making" for j in self.jobs.values()):
                raise No(409, "इस किताब की नई गलियाँ अभी बन रही हैं। उसके बाद मिटाना।")
        with self.voicing:  # not while a voice is being written into it
            shutil.rmtree(folder)
        return dict(gone=True)

    def make(self, d, who):
        folder, rec = self.owned(d | dict(book=d["more"])) if d.get("more") else (None, None)
        if rec:  # the next pages of a book that is already there
            d = d | dict(title=rec["title"], kind=rec["kind"], lang=rec["lang"], paper=False)
            old = json.loads((folder / "story.json").read_text())
            if rec["paper"] or not rec["last"] or min((n for n, _ in director.read_pages(str(d.get("text", "")))[1]), default=0) <= rec["last"]:
                raise No(400, "ये पन्ने इस किताब में पहले से हैं।")
            if len(old["scenes"]) >= MAX_LANES:
                raise No(400, "इस किताब में बहुत गलियाँ हो गईं। आगे के पन्नों की नई किताब बनाओ।")
        title, text, kind = " ".join(str(d.get("title", "")).split())[:80], str(d.get("text", "")).strip(), d.get("kind")
        paper = d.get("paper") is True  # something from daily life, such as a bill: always a skill, never a story
        if paper:
            kind, text = "skill", director.hide(text)
        count, least = len(text.split()), MIN_PAPER if paper else MIN_WORDS
        if not title or kind not in ("story", "skill") or d.get("allowed") is not True:
            raise No(400, "किताब का नाम, हिस्सा और इजाज़त, तीनों चाहिए।")
        if not least <= count <= MAX_WORDS:
            raise No(400, f"इसमें {count} शब्द हैं। {least} से {MAX_WORDS} शब्द चाहिए।")
        scenes = self.status(who)["books"]  # the producer may use fewer
        if not scenes:
            raise No(503, "अभी नई किताब के लिए credits कम हैं।")
        making = self.making[judge(who)]
        if not making.acquire(blocking=False):
            raise No(429, "एक किताब अभी बन रही है। थोड़ी देर में आना।")
        try:
            self.limit(who, "make", 3, 86400)
        except No:
            making.release(); raise
        name, pdf, key = secrets.token_urlsafe(12), d.get("pdf") if isinstance(d.get("pdf"), dict) else {}, str(d.get("key"))
        last, pages = pdf.get("last"), pdf.get("count")
        if paper or not (type(last) is int and type(pages) is int and 0 < last <= pages < 10000):
            last = pages = 0  # not a PDF, so there are no next pages
        if rec:
            rec = rec | dict(last=max(last, rec["last"], max(n for n, _ in director.read_pages(text)[1])))
        elif KEY.fullmatch(key):
            rec = dict(owner=seal(key), title=title, kind=kind, paper=paper, lang=tongue.known(d.get("lang")), last=last, count=pages)
        job = self.jobs[name] = dict(state="making", step=STEPS["producer"], lanes=[], book="", why="", more=d["more"] if folder else "")
        threading.Thread(target=self.work, args=(name, job, title, text, kind, scenes, tongue.known(d.get("lang")), KEEP + (0 if judge(who) else JUDGE_KEEP), making, paper, rec, folder), daemon=True).start()
        return dict(id=name)

    def work(self, name, job, title, text, kind, scenes, lang, keep, making, paper=False, rec=None, old=None):
        folder = old or MADE / name  # old: the lanes join a book that is already there
        try:
            folder.mkdir(parents=True, exist_ok=bool(old))
            ai, now = self.book_ai(folder / "replies", keep), {}
            before = director.so_far(json.loads((old / "story.json").read_text())) if old else ""

            def tell(i, step, plan):
                now[i] = STEPS[step]
                job.update(step=STEPS[step], lanes=[dict(pages=[l["run"][0][0], l["run"][-1][0]], tellers=l["tellers"], style=l["style"], step=now.get(n, "")) for n, l in enumerate(plan)])
            book = talk.ready(director.direct(ai, text, title, kind, scenes, auto=True, lang=lang, tell=tell, paper=paper, before=before))
            if old:
                new = {"story.json": book}
                if lang != "hi":
                    job.update(step=STEPS["translate"]); new[f"story_{lang}.json"] = tongue.translate(ai, book, lang)
                self.join(old, new, rec)
                shutil.rmtree(folder / "replies", ignore_errors=True)
                return job.update(state="ready", book=f"made/{old.name}")
            if lang != "hi":  # the Hindi one stays too, with captions only, for a friend who opens the link in another language
                book["made"] = lang  # so its page can offer the language it was made in
                (folder / "story.json").write_text(json.dumps(book, ensure_ascii=False))
                job.update(step=STEPS["translate"])
                book = tongue.translate(ai, book, lang)
            (folder / ("story.json" if lang == "hi" else f"story_{lang}.json")).write_text(json.dumps(book, ensure_ascii=False))
            if rec:
                (folder / "owner.json").write_text(json.dumps(rec, ensure_ascii=False))
            shutil.rmtree(folder / "replies", ignore_errors=True)
            job.update(state="ready", book=f"made/{name}")
        except Exception as e:
            print("  book failed:", type(e).__name__, e)
            why = {director.Unfit: "इस हिस्से पर गपशप नहीं बना सकते। कोई कहानी या कुछ सिखाने वाला हिस्सा दो।", purse.Broke: "credits ख़त्म हो गए, किताब पूरी नहीं हुई।",
                   director.Problem: "इस हिस्से से अच्छी गपशप नहीं बनी। थोड़ा लंबा या दूसरा हिस्सा आज़माओ।"}.get(type(e), "कुछ गड़बड़ हो गई। फिर से कोशिश करो।")
            shutil.rmtree(folder / "replies" if old else folder, ignore_errors=True)  # the lanes people already have are never touched
            job.update(state="failed", why=why)
        finally:
            making.release()

    def join(self, folder, new, rec):
        """New lanes go after the old ones, so every address, note and voice of the old lanes stays right."""
        with self.voicing:  # the voices write into the same files
            fresh = []
            for name, book in new.items():
                path = folder / name; whole = json.loads(path.read_text()); whole["scenes"] += book["scenes"]
                fresh.append((path, path.with_suffix(".new"))); fresh[-1][1].write_text(json.dumps(whole, ensure_ascii=False))
            for path, ready in fresh:
                ready.replace(path)
            (folder / "owner.json").write_text(json.dumps(rec, ensure_ascii=False))


def handler(site):
    class Page(BaseHTTPRequestHandler):
        protocol_version, server_version, sys_version, timeout = "HTTP/1.1", "Kitaab", "", 75  # a silent connection is dropped

        def send(self, code, body, kind=".json", cache="no-store"):
            body = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode()
            self.send_response(code)
            for k, v in {"Content-Type": TYPES[kind], "Content-Length": str(len(body)), "Cache-Control": cache, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "SAMEORIGIN"}.items():
                self.send_header(k, v)
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def who(self):
            """The visitor's address, for the limits. It stays in memory and is never written down."""
            who = self.headers.get(os.environ.get("KITAAB_IP_HEADER") or "-") or self.client_address[0]
            try:
                ip = ipaddress.ip_address(who.strip())
                who = str(ipaddress.ip_network((ip, 64), strict=False)) if ip.version == 6 else str(ip)  # one home owns a whole /64
            except ValueError:
                who = self.client_address[0]
            return "judge " + who if JUDGE and hmac.compare_digest(self.headers.get("X-Kitaab-Judge", "").encode(), JUDGE.encode()) else who

        def do_GET(self):
            path = urlsplit(self.path).path.lstrip("/") or "index.html"
            if path == "api/status":
                return self.send(200, site.status(self.who()))
            if m := re.fullmatch(r"api/jobs/([A-Za-z0-9_-]{16})", path):
                job = site.jobs.get(m[1])
                return self.send(200 if job else 404, job or dict(why="यह किताब नहीं मिली।"))
            if m := re.fullmatch(r"api/shelf/([0-9a-f]{24})", path):
                try:
                    return self.send(200, site.shelf(m[1], self.who()))
                except No as e:
                    return self.send(e.code, dict(why=e.why))
            file = (MADE / path[5:] if path.startswith("made/") else ROOT / path if path.startswith("books/") else HERE / path) if OPEN.fullmatch(path) else None
            if not file or not file.is_file():
                return self.send(404, dict(why="यहाँ कुछ नहीं है।"))
            self.send(200, file.read_bytes(), file.suffix, "max-age=3600" if file.suffix == ".mp3" else "no-cache")
        do_HEAD = do_GET

        def do_POST(self):
            try:
                path, size = urlsplit(self.path).path, int(self.headers.get("Content-Length") or 0)
                if size > (900_000 if path in ("/api/books", "/api/read") else 400_000):
                    for _ in range(min(size, 4_000_000) // 65536 + 1):  # take it in first, or the browser never sees the answer
                        if not self.rfile.read(min(65536, size)):
                            break
                        size = max(0, size - 65536)
                    self.close_connection = True
                    raise No(413, "यह बहुत बड़ा है।")
                body, origin = self.rfile.read(size), self.headers.get("Origin")
                if origin and urlsplit(origin).netloc != self.headers.get("Host"):
                    raise No(403, "यह माँग किसी और जगह से आई है।")
                if path == "/api/hear":
                    return self.send(200, site.hear(body, self.headers.get("Content-Type", ""), self.who(), tongue.known(parse_qs(urlsplit(self.path).query).get("lang", ["hi"])[0])))
                if path == "/api/read":
                    return self.send(200, site.read(body, self.headers.get("Content-Type", ""), self.who(), tongue.known(parse_qs(urlsplit(self.path).query).get("lang", ["hi"])[0])))
                job = {"/api/reply": site.reply, "/api/practice": site.practice, "/api/visit": site.visit, "/api/tell": site.tell, "/api/voices": site.voices, "/api/books": site.make, "/api/mine": site.mine, "/api/delete": site.erase}.get(path)
                if not job:
                    raise No(404, "यहाँ कुछ नहीं है।")
                try:
                    d = json.loads(body)
                except ValueError:
                    d = None
                if not isinstance(d, dict):
                    raise No(400, "बात समझ नहीं आई।")
                self.send(200, job(d, self.who()))
            except No as e:
                self.send(e.code, dict(why=e.why))
            except purse.Broke:
                self.send(503, dict(why="आज के credits ख़त्म। रिकॉर्ड की हुई गपशप सुन सकते हो।"))
            except Exception as e:
                print("  request failed:", type(e).__name__, str(e)[:200])
                self.send(502, dict(why="आवाज़ बीच में कट गई। फिर से बोलो।"))

        def log_message(self, *a):
            pass  # what people say is never written down
    return Page


def serve(site, port, host="127.0.0.1"):
    return ThreadingHTTPServer((host, port), handler(site))


def settle(data):
    """Online: the voices of the books on the shelf go to the disk that survives restarts. New versions of those books replace the old ones."""
    shipped, books = HERE / "books", data / "books"
    mark = hashlib.sha256(b"".join(str(p.relative_to(shipped)).encode() + p.read_bytes() for p in sorted(shipped.rglob("*")) if p.is_file())).hexdigest()
    seal = data / "books.version"
    if not books.is_dir() or not seal.is_file() or seal.read_text() != mark:
        shutil.rmtree(books, ignore_errors=True); shutil.copytree(shipped, books); seal.write_text(mark)
    if os.getuid() == 0:  # a fresh disk belongs to root. Take what is needed, then stop being root
        for p in [data, *data.rglob("*")]:
            os.chown(p, 1000, 1000)
        os.setgroups([]); os.setgid(1000); os.setuid(1000)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))  # the host asks us to stop
    if ROOT != HERE:
        settle(ROOT)
    port, site = int(os.environ.get("PORT", 8130)), Site()
    s = site.status()
    print(f"Kitaab Society: http://localhost:{port}   live talk {'on' if s['live'] else 'off'}, new books {'on' if s['books'] else 'off'}, {purse.spent(purse.today()):.2f} credits used today, {f'at most {purse.DAY:g} a day' if purse.DAY < float('inf') else 'no daily limit'}", flush=True)
    serve(site, port, os.environ.get("HOST", "127.0.0.1")).serve_forever()
