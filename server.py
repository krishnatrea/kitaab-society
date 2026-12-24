"""The Kitaab Society website.

  uv run --env-file .env server.py      then open http://localhost:8130

Without a key, or when the credits run low, recorded books still play. Only live talk and new books switch off.
Settings: PORT, HOST, KITAAB_CAP (all credits), KITAAB_DAILY (credits a day), KITAAB_KEEP (credits new books may not touch).
"""
import json, os, re, secrets, shutil, threading, time
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import director, purse, talk, tongue

HERE = Path(__file__).parent
MADE = HERE / "made"  # books people bring. Only someone who has the link can open one
DAILY = float(os.environ.get("KITAAB_DAILY", 5.0))
KEEP = float(os.environ.get("KITAAB_KEEP", 0.5))
PER_SCENE = 3.3  # a new scene with voices, a little above what we expect
MIN_WORDS, MAX_SCENES = 250, 3
OPEN = re.compile(r"(index\.html|app\.(js|css)|library\.html|stage\.html|art-map\.html|library/[a-z]+\.js|books/shelf\.json|lang/[a-z]{2}\.json|books/[a-z0-9-]+/[a-z0-9_]+\.(json|js|mp3)|made/[A-Za-z0-9_-]{16}/(story(_[a-z]{2})?\.json|[a-z0-9_]+\.mp3))")
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".mp3": "audio/mpeg"}
SOUNDS = {"audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav"}
STEPS = {"read": "किताब पढ़ी जा रही है", "verify": "हर बात का सबूत ढूँढा जा रहा है", "write": "गपशप लिखी जा रही है", "listen": "गपशप लिखी जा रही है", "stage": "तस्वीरें बन रही हैं", "translate": "दूसरी भाषा में लिखा जा रहा है", "voice": "आवाज़ें रिकॉर्ड हो रही हैं"}


class No(Exception):
    """A polite refusal the page can show."""
    def __init__(self, code, why):
        super().__init__(why); self.code, self.why = code, why


class Site:
    def __init__(self, ai=None, book_ai=None):
        key = bool(os.environ.get("SARVAM_API_KEY"))
        self.ai = ai or (talk.Sarvam(daily=DAILY) if key else None)
        self.book_ai = book_ai or (lambda folder: talk.Sarvam(folder, keep=KEEP, daily=None))
        self.jobs, self.making, self.lock = {}, threading.Lock(), threading.Lock()
        self.seen = defaultdict(deque)

    def limit(self, who, what, most, secs):
        """At most `most` calls in `secs` seconds from one address."""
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

    def status(self):
        live = bool(self.ai) and purse.left() > 0.3 and purse.spent(time.strftime("%Y-%m-%d")) < DAILY - 0.3
        return dict(live=live, books=min(MAX_SCENES, max(0, int((purse.left() - KEEP) / PER_SCENE))) if self.ai else 0, words=director.MAX_WORDS, least=MIN_WORDS)

    def story(self, name, lang="hi"):
        if not re.fullmatch(r"books/[a-z0-9-]+|made/[A-Za-z0-9_-]{16}", str(name)):
            raise No(404, "यह किताब नहीं मिली।")
        folder = HERE / name if name.startswith("books/") else MADE / name[5:]
        path = next((p for p in (folder / f"story_{lang}.json", folder / "story.json") if p.exists()), None)
        if not path:
            raise No(404, "यह किताब नहीं मिली।")
        return json.loads(path.read_text())

    def scene(self, d):
        scenes, i = self.story(d.get("book"), tongue.known(d.get("lang")))["scenes"], d.get("scene")
        if type(i) is not int or not 0 <= i < len(scenes):
            raise No(400, "यह गली नहीं मिली।")
        return scenes[i]

    def live(self):
        if not self.status()["live"]:
            raise No(503, "आज के credits ख़त्म। रिकॉर्ड की हुई गपशप सुन सकते हो।")

    # ---- what the page can ask for
    def reply(self, d, who):
        scene, text = self.scene(d), " ".join(str(d.get("text", "")).split())[:300]
        if not text or not isinstance(d.get("talk", []), list) or not isinstance(d.get("told", []), list):
            raise No(400, "कुछ सुनाई नहीं दिया।")
        told = {i for i in d.get("told", []) if type(i) is int} & {f["id"] for f in scene["facts"]}
        said = [dict(who=t["who"], text=str(t["text"])[:400]) for t in d.get("talk", [])[-20:] if isinstance(t, dict) and t.get("who") in ["user", *scene["tellers"]] and "text" in t]
        self.live(); self.limit(who, "talk", 30, 3600)
        return talk.reply(self.ai, scene, said, told, text, tongue.known(d.get("lang")))

    def practice(self, d, who):
        scene, text = self.scene(d), " ".join(str(d.get("text", "")).split())[:900]
        if not scene.get("practice") or not text:
            raise No(400, "कुछ सुनाई नहीं दिया।")
        self.live(); self.limit(who, "talk", 30, 3600)
        return talk.practice(self.ai, scene, text, tongue.known(d.get("lang")))

    def hear(self, sound, kind, who, lang="hi"):
        kind = SOUNDS.get(kind.split(";")[0].strip())
        if not kind or len(sound) < 500:
            raise No(400, "कुछ सुनाई नहीं दिया।")
        self.live(); self.limit(who, "hear", 40, 3600)
        return dict(text=self.ai.hear(sound, kind, lang)[:900])

    def make(self, d, who):
        title, text, kind, scenes = " ".join(str(d.get("title", "")).split())[:80], str(d.get("text", "")).strip(), d.get("kind"), d.get("scenes")
        count = len(text.split())
        if not title or kind not in ("story", "skill") or type(scenes) is not int or not 1 <= scenes <= MAX_SCENES or d.get("allowed") is not True:
            raise No(400, "किताब का नाम, हिस्सा और इजाज़त, तीनों चाहिए।")
        if not MIN_WORDS <= count <= director.MAX_WORDS * scenes:
            raise No(400, f"इसमें {count} शब्द हैं। {MIN_WORDS} से {director.MAX_WORDS * scenes} शब्द चाहिए।")
        if self.status()["books"] < scenes:
            raise No(503, "अभी नई किताब के लिए credits कम हैं।")
        if not self.making.acquire(blocking=False):
            raise No(429, "एक किताब अभी बन रही है। थोड़ी देर में आना।")
        try:
            self.limit(who, "make", 3, 86400)
        except No:
            self.making.release(); raise
        name = secrets.token_urlsafe(12)
        job = self.jobs[name] = dict(state="making", step=STEPS["read"], scene=1, scenes=scenes)
        threading.Thread(target=self.work, args=(name, job, title, text, kind, scenes, tongue.known(d.get("lang"))), daemon=True).start()
        return dict(id=name)

    def work(self, name, job, title, text, kind, scenes, lang):
        folder = MADE / name
        try:
            folder.mkdir(parents=True)
            ai, reads = self.book_ai(folder / "replies"), [0]

            def watched(step, *a):
                reads[0] += step == "read" and "पिछले जवाब में यह गलती थी" not in a[1]
                job.update(step=STEPS[step], scene=max(1, reads[0]))
                return ai(step, *a)
            book = talk.ready(director.direct(watched, text, title, kind, scenes))
            if lang != "hi":  # the Hindi one stays too, with captions only, for a friend who opens the link in another language
                (folder / "story.json").write_text(json.dumps(book, ensure_ascii=False))
                book = tongue.translate(watched, book, lang)
            job.update(step=STEPS["voice"], voices="0")
            talk.record(ai, book, folder, lambda done, total: job.update(voices=f"{done}/{total}"), lang)
            (folder / ("story.json" if lang == "hi" else f"story_{lang}.json")).write_text(json.dumps(book, ensure_ascii=False))
            shutil.rmtree(folder / "replies", ignore_errors=True)
            job.update(state="ready", book=f"made/{name}")
        except Exception as e:
            print("  book failed:", type(e).__name__, e)
            why = {director.Unfit: "इस हिस्से पर गपशप नहीं बना सकते। कोई कहानी या कुछ सिखाने वाला हिस्सा दो।", purse.Broke: "credits ख़त्म हो गए, किताब पूरी नहीं हुई।",
                   director.Problem: "इस हिस्से से अच्छी गपशप नहीं बनी। थोड़ा लंबा या दूसरा हिस्सा आज़माओ।"}.get(type(e), "कुछ गड़बड़ हो गई। फिर से कोशिश करो।")
            shutil.rmtree(folder, ignore_errors=True)
            job.update(state="failed", why=why)
        finally:
            self.making.release()


def handler(site):
    class Page(BaseHTTPRequestHandler):
        protocol_version, server_version, sys_version = "HTTP/1.1", "Kitaab", ""

        def send(self, code, body, kind=".json", cache="no-store"):
            body = body if isinstance(body, bytes) else json.dumps(body, ensure_ascii=False).encode()
            self.send_response(code)
            for k, v in {"Content-Type": TYPES[kind], "Content-Length": str(len(body)), "Cache-Control": cache, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "SAMEORIGIN"}.items():
                self.send_header(k, v)
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def who(self):
            ahead = self.headers.get("X-Forwarded-For") if os.environ.get("TRUST_PROXY") else None
            return ahead.split(",")[-1].strip() if ahead else self.client_address[0]

        def do_GET(self):
            path = urlsplit(self.path).path.lstrip("/") or "index.html"
            if path == "api/status":
                return self.send(200, site.status())
            if m := re.fullmatch(r"api/jobs/([A-Za-z0-9_-]{16})", path):
                job = site.jobs.get(m[1])
                return self.send(200 if job else 404, job or dict(why="यह किताब नहीं मिली।"))
            file = (MADE / path[5:] if path.startswith("made/") else HERE / path) if OPEN.fullmatch(path) else None
            if not file or not file.is_file():
                return self.send(404, dict(why="यहाँ कुछ नहीं है।"))
            self.send(200, file.read_bytes(), file.suffix, "max-age=3600" if file.suffix == ".mp3" else "no-cache")
        do_HEAD = do_GET

        def do_POST(self):
            try:
                path, size = urlsplit(self.path).path, int(self.headers.get("Content-Length") or 0)
                if size > 400_000:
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
                job = {"/api/reply": site.reply, "/api/practice": site.practice, "/api/books": site.make}.get(path)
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


if __name__ == "__main__":
    port, site = int(os.environ.get("PORT", 8130)), Site()
    s = site.status()
    print(f"Kitaab Society: http://localhost:{port}   live talk {'on' if s['live'] else 'off'}, new books {'on' if s['books'] else 'off'}, {purse.spent():.2f} of {purse.CAP:g} credits used", flush=True)
    serve(site, port, os.environ.get("HOST", "127.0.0.1")).serve_forever()
