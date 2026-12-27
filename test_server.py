"""Checks the website's server with a pretend AI. No key, no credits.

  python3 test_server.py            run the checks
  python3 test_server.py --serve    open the pretend site on http://localhost:8131 and click around
"""
import contextlib, http.client, io, json, os, re, shutil, sys, tempfile, threading, time
from pathlib import Path

os.environ.pop("SARVAM_API_KEY", None)
import director, purse, server, talk, tongue
with contextlib.redirect_stdout(io.StringIO()):
    import test_director as t

TMP = Path(tempfile.mkdtemp())
purse.LEDGER, purse.DAY, server.MADE, server.ROOT = TMP / "spend.json", 50.0, TMP / "made", TMP
shutil.copytree(director.HERE / "books", TMP / "books", ignore=shutil.ignore_patterns("replies"))  # pretend voices must never reach the real books
VOICE = (director.HERE / "books/nirmala-2/line_07.mp3").read_bytes()
# What the pretend neighbours say when they are asked for another language: "The lane is quiet. For now."
LINE = {k: tongue.pack(k).get("ui", {}).get("गली शांत है। अभी के लिए।") for k in tongue.LANGS}
asked = lambda user: next((k for k, l in tongue.LANGS.items() if f"spoken {l['english']}," in user), "hi")
SKILL = dict(practice=dict(task="30 सेकंड में अपना महीने का budget बोलकर बताओ।", checks=["कमाई बताई", "तीन बड़े खर्च बताए", "बचत की रकम बताई"]))


class Pretend:
    slow, broke, prompts, stubborn, said, mute = 0.0, False, [], False, [], False

    def __call__(self, step, system, user, max_tokens, temperature):
        time.sleep(self.slow); self.prompts.append((step, user))
        if step == "translate" and self.mute:
            return "no JSON here"
        step = step.removesuffix("_backup")
        if self.broke:
            raise purse.Broke("test")
        read = t.READ | (SKILL if "practice" in user else {})
        if step == "read" and read["facts"][0]["quote"] not in user:  # not the Nirmala pages: quote whatever we were given
            w = user.split("</book>")[0].split("]", 1)[1].split()
            read = read | dict(facts=[f | dict(quote=" ".join(w[i * 20 + 3:i * 20 + 11])) for i, f in enumerate(read["facts"])])
        if "UNFIT" in user:
            read = read | dict(fit=False, why_not="test")
        return json.dumps(dict(producer=self.plan(user) if step == "producer" else 0, witness=dict(people=[dict(who=k, ok=True, why="") for k in re.findall(r'"(\w+)": \{"umar"', user)], fixes=[]), read=read, verify=dict(results=[v | dict(harm=False, rule=False) for v in t.VERIFY["results"]]), write=self.gossip(system) if step == "write" else 0, listen=t.LISTEN, stage=t.STAGE, reply=self.chat(user) if step == "reply" else 0,
            heard=self.notes(user) if step == "heard" else 0, visit=dict(text=LINE[asked(user)] or "अरे, हम तो बाज़ार में थे! तुम्हारा पेट गुड़गुड़ कर रहा है, बताओ क्या हुआ?", en="We were at the market! Your stomach is rumbling, tell us what happened?"),
            tell=dict(text=LINE[asked(user)] or ("हाय राम! और वो घी का क्या किस्सा है?" if "सवाल पर ही" in user else "वाह! अब बात हमारे पेट में है, हम चले बताने!"), en="My goodness! And what about the ghee?" if "सवाल पर ही" in user else "Now it is in our stomach. Off we go to tell!"),
            translate={str(i): LINE[asked(user)] for i in range(1, 200)}, judge=dict(caught=[3, 2, 99] if "बहस" in user.split("user ने कहा:")[-1] else []), practice=dict(done=[True, False, True], text=LINE[asked(user)] or "कमाई और बचत साफ़ बताई, शाबाश! अगली बार तीनों खर्च भी गिनाना।", en="Income and savings were clear, well done! Next time list the three expenses too."))[step], ensure_ascii=False)

    def plan(self, user):
        pages, most = [int(n) for n in re.findall(r"^\[(\d+)\] \(\d+ words\)", user, re.M)], int(re.search(r"ज़्यादा (\d+) गली", user)[1])
        each, who = -(-len(pages) // most), [("woman", "old_woman"), ("teen_boy", "old_man"), ("barber", "queen"), ("teen_girl", "cook")]
        lanes = [{"from": p[0], "to": p[-1], "tellers": who[i], "know": {who[i][0]: "छत से सब दिखता है"}} for i in range(most) if (p := pages[i * each:(i + 1) * each])]
        return dict(mohallas=[dict(name=n, name_en=e, style=s, lanes=x) for n, e, s, x in (("शादी वाला मोहल्ला", "The wedding quarter", "gond", lanes[:2]), ("झगड़े वाला मोहल्ला", "The quarrel quarter", "kalighat", lanes[2:])) if x])

    def gossip(self, system):
        """The same lines, said by whoever the producer put in this lane."""
        who = re.findall(r"^- (\w+):", system, re.M); swap = dict(zip(("woman", "old_woman"), who))
        return dict(lines=[l | dict(who=swap[l["who"]]) for l in t.WRITE["lines"]])

    loose = {}

    def notes(self, user):
        """The second listener. Hears only what a test puts in loose."""
        news = json.loads(re.search(r"passed on: (.+)", user)[1]); return dict(news=[dict(id=n["id"], words="", said=self.loose.get(n["id"], "no")) for n in news])

    def chat(self, user):
        """Two lines that repeat your words, so you can see that the talk follows you."""
        who = re.findall(r'"who": "(\w+)"', user)[-2:]; news = re.search(r'\{"id": (\d+), "baat": "([^"]+)"\}। अर्थ', user)
        you = json.loads(re.search(r"ने अभी कहा: (.+)", user)[1])
        if (k := asked(user)) != "hi" and not self.stubborn:
            return dict(lines=[dict(who=who[0], text=LINE[k], en="The lane is quiet.", baat_id=0), dict(who=who[1], text=LINE[k], en="The lane is quiet.", baat_id=int(news[1]) if news else 0)])
        return dict(lines=[dict(who=who[0], text=f"अच्छा, तो तुम कहते हो {' '.join(you.split()[:8])}! वाह! id: 6", en="So that is what you say! Wow! (id: 6)", baat_id=0),
                           dict(who=who[1], text=f"और सुनो! {' '.join(news[2].split()[:22])} तुम क्या कहोगे? {{baat_id: 6}}" if news else "हमारे पास तो बातें ख़त्म हो गईं।", en="And listen to this! What would you say?", baat_id=int(news[1]) if news else 0)])

    def say(self, who, text, lang="hi", art=""):
        time.sleep(self.slow); self.said.append((who, lang)); return VOICE

    def hear(self, sound, kind, lang="hi"):
        time.sleep(self.slow); return "आंटी, मिलावट नहीं थी, घी पर तो बस बहस हुई थी"

    def decide(self, state, questions):
        """Hears a piece of news when four letters of one of its longer words are in what the speaker said."""
        self.asked = (state, questions); you = " ".join(l for l in state.splitlines() if l.startswith("The speaker"))
        return {k: 0.95 if sum(w[:4] in you for w in re.findall(r"[\w\u0900-\u0D7F]{4,}", q.split("? ", 1)[1])) >= 2 else 0.05 for k, q in questions.items()}

    def read(self, image, lang="hi", keep=0.0):
        time.sleep(self.slow); self.kept = keep; return [dict(text="निर्मला ने खिड़की से झाँका।", box=[0.1, 0.1, 0.5, 0.03])]


ai = Pretend()
site = server.Site(ai, lambda folder, keep: ai)


def start(port):
    s = server.serve(site, port); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]


def call(method, path, body=None, **headers):
    c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=20)
    c.request(method, path, json.dumps(body) if isinstance(body, dict) else body, {k.replace("_", "-"): v for k, v in headers.items()})
    r = c.getresponse(); data = r.read(); c.close()
    return r.status, json.loads(data) if r.headers["Content-Type"].startswith("application/json") else data


def finish(name):
    for _ in range(200):
        j = call("GET", f"/api/jobs/{name}")[1]
        if j["state"] != "making":
            return j
        time.sleep(0.05)
    raise AssertionError("the book never finished")


if "--serve" in sys.argv:
    ai.slow = 0.8; start(8131); print("Pretend site: http://localhost:8131", flush=True); threading.Event().wait()

PORT = start(0)
# 1. Only the website's own files are handed out.
for path in ("/", "/app.js", "/app.css", "/library/art.js", "/library/icon/icon.svg", "/library/icon/icon-180.png", "/library/icon/site.json", "/books/shelf.json", "/books/nirmala/story.json", "/books/nirmala-2/line_00.mp3"):
    assert call("GET", path)[0] == 200, path
for path in ("/.env", "/.git/config", "/server.py", "/purse.py", "/gossip_test/spend.json", "/gossip_test/scene.json", "/books/../.env", "/books/nirmala/../../.env", "//etc/passwd", "/made/", "/%2eenv", "/library/../.env"):
    assert call("GET", path)[0] == 404, path
# 2. Every voice and picture the first book names is really there.
story = json.loads((director.HERE / "books/nirmala/story.json").read_text()); s = story["scenes"][0]
for b in json.loads((director.HERE / "books/shelf.json").read_text()):
    folder = director.HERE / b["book"]
    for x in json.loads((folder / "story.json").read_text())["scenes"]:
        clips = [l["clip"] for l in x["lines"]] + [y["clip"] for l in x["lines"] for a in l.get("asks", []) for y in (a, a["think"]) if "clip" in y] + [y["clip"] for y in [*x["think"].values(), x["invite"]]]
        recorded = b["book"][6:] in ("nirmala", "emi-ka-sach", "upi-ka-sach")  # the others get their voices from the first listener
        assert len(clips) >= 12 and all((folder / c).resolve().is_file() if c else not recorded for c in clips), b["title"]
        assert all(f["book"]["mark"] in dict(map(tuple, x["text"]))[f["book"]["page"]] for f in x["facts"])
        assert all("true_shot" in f and f["rumour"] for f in x["facts"] if f["id"] in x["lies"]) and (b["kind"] == "story" or len(x["practice"]["checks"]) == 3)
# 3. Talking: the right neighbour answers, with a voice, and only lies already told can be caught.
said = [dict(who="woman", text="घी मिलावटी था"), dict(who="old_woman", text="हाय राम!")]
ask = dict(book="books/nirmala", scene=0, talk=said, told=[1, 3], text="आंटी, घी पर तो बस बहस हुई थी")
code, r = call("POST", "/api/reply", ask); assert code == 200 and [l["who"] for l in r["lines"]] == ["woman", "old_woman"] and all(l["audio"] for l in r["lines"]) and r["caught"] == [3], (code, r)
assert "baat" not in r["lines"][1]["text"] and not re.search(r"id\W*\d", r["lines"][0]["text"] + r["lines"][0]["en"]) and r["lines"][1]["text"].endswith("?")
assert r["lines"][1]["fact"] == 7, "the lie that is still untold comes next"
assert call("POST", "/api/reply", ask | dict(told=[1]))[1]["caught"] == [], "a lie nobody told cannot be caught"
assert [l["who"] for l in call("POST", "/api/reply", ask | dict(text="सच में?"))[1]["lines"]] == ["old_woman", "woman"], "the last one to speak answers"
assert call("POST", "/api/reply", ask | dict(told=[1, 2, 3, 4, 5, 6, 7]))[1]["lines"][1]["fact"] == 0
# A talk ends by itself: with all the news told they close it, and after many turns they take the gossip back.
assert (r["close"], r["end"]) == (False, False)
ai.prompts.clear(); code, r = call("POST", "/api/reply", ask | dict(told=[f["id"] for f in s["facts"]])); u = next(u for step, u in ai.prompts if step == "reply")
assert (r["close"], r["end"]) == (True, True) and not any(l["fact"] or l["text"].endswith("?") for l in r["lines"]) and "आख़िरी जवाब" in u and "एक छोटा सवाल" not in u, (code, r)
ai.prompts.clear(); r = call("POST", "/api/reply", ask | dict(last=True))[1]; u = next(u for step, u in ai.prompts if step == "reply")
assert (r["close"], r["end"]) == (True, False) and not any(l["fact"] for l in r["lines"]) and "चुपचाप सुनो" in u, r
assert call("POST", "/api/reply", ask | dict(last="yes"))[1]["close"] is False
ai.prompts.clear(); call("POST", "/api/reply", ask)
prompt = next(u for step, u in ai.prompts if step == "reply"); lie = next(f for f in s["facts"] if f["id"] == 3)
assert lie["rumour"] in prompt and lie["fact"] not in prompt, "a neighbour must not know her gossip is false"
for bad in (dict(book="books/../x"), dict(scene=9), dict(scene=True), dict(told="x"), dict(talk="x"), dict(text="  "), dict(book=None)):
    assert call("POST", "/api/reply", ask | bad)[0] in (400, 404), bad
assert call("POST", "/api/reply", ask | dict(talk=["x", dict(who="hacker", text="x")]))[0] == 200
assert call("POST", "/api/reply", ask, Origin="https://evil.example")[0] == 403 and call("POST", "/api/reply", b"[1]")[0] == 400
# 3b. You become the gossip: somebody who missed it comes by, and you tell them. Their first line is paid for once.
come = dict(book="books/nirmala", scene=0); ai.said.clear(); code, v = call("POST", "/api/visit", come); assert code == 200 and v["who"] not in s["tellers"] and v["clip"] == "s0_visit.mp3" and len(ai.said) == 1, (code, v)
assert call("POST", "/api/visit", come)[1] == v and len(ai.said) == 1 and call("GET", "/books/nirmala/s0_visit.mp3")[0] == 200 and not (director.HERE / "books/nirmala/s0_visit.mp3").exists(), "kept for the next listener, never in the real books"
F = {f["id"]: f for f in s["facts"]}; news = come | dict(heard=list(F))
class Sure(Pretend):
    def __init__(self, **yes): self.yes = yes
    def decide(self, state, questions): self.asked = (state, questions); return {k: self.yes.get(k, 0.1) for k in questions}
def told(yes, said=("x",), heard=F): return talk.tell(Sure(**yes), s, list(said), set(heard), "hi")
r = told(dict(f2=.9, r3=.97, f4=.79)); assert (r["told"], r["passed"], r["more"]) == ([2], [3], True) and r["who"] == v["who"] and r["audio"], "sure enough counts, a lie is noticed, and one question follows"
r = told(dict(f3=.96, r3=.9)); assert (r["told"], r["passed"]) == ([3], []), "whoever corrects a lie has not passed it on"
r = told(dict(f2=.9), ("a", "b", "c")); assert not r["more"], "one question, not an interrogation"
assert not told({f"f{i}": .9 for i in F})["more"] and told(dict(f2=.9, f4=.9), heard=[2])["told"] == [2], "nothing left to ask, and only news you heard counts"
class Casual(Sure):
    def __init__(self, loose, **yes): super().__init__(**yes); self.loose = loose
def loose(l, **yes): r = talk.tell(Casual(l, **yes), s, ["x"], set(F), "hi"); return r["told"], r["passed"]
assert loose({2: "A", 3: "B"}) == ([2], [3]), "short and loose words count too"
assert loose({4: "A"}, f2=.9, r3=.9) == ([2, 4], [3]), "what either listener hears counts"
assert loose({3: "A"}, r3=.9) == ([3], []), "when they disagree, the one who understands loose talk decides"
assert loose({2: "B"}, f4=.9) == ([4], []), "an answer that cannot be right is dropped, and the other listener is enough"
class Deaf(Casual):
    def decide(self, *a): raise RuntimeError("test")
r = talk.tell(Deaf({2: "A"}), s, ["x"], set(F), "hi"); assert r["told"] == [2], "Prism may fail"
ai.prompts.clear(); code, r = call("POST", "/api/tell", news | dict(said=["बारातियों के लिए मिलावटी घी खरीदा है"])); assert code == 200 and 3 in r["passed"] and r["audio"] and r["more"], (code, r)
prompt = next(u for step, u in ai.prompts if step == "tell"); assert not any(F[i]["fact"] in prompt for i in s["lies"]), "the visitor must not learn what is false"
assert not any(x in json.dumps(r, ensure_ascii=False) for x in ("jhooth", "झूठ")), "nothing is given away before the diary"
for bad in (dict(said=[]), dict(said="x"), dict(said=["a", "b"]), dict(said=[" "]), dict(heard=[]), dict(heard="x"), dict(heard=[99]), dict(scene=9), dict(book="books/../x"), dict(said=["a"] * 5)):
    assert call("POST", "/api/tell", news | dict(said=["x"]) | bad)[0] in (400, 404), bad
assert call("POST", "/api/visit", dict(book="books/nirmala", scene=9))[0] == 400
for b in json.loads((director.HERE / "books/shelf.json").read_text()):
    for x in json.loads((director.HERE / b["book"] / "story.json").read_text())["scenes"]:
        for k in tongue.LANGS:
            w = talk.visitor(x, k); assert w not in x["tellers"] and tongue.voice(w, k, tongue.folk(x))["speaker"] not in {tongue.voice(y, k, tongue.folk(x))["speaker"] for y in x["tellers"]}, (b["book"], k)
site.seen.clear()
# 4. The mic.
assert "बहस" in call("POST", "/api/hear", b"x" * 900, Content_Type="audio/webm;codecs=opus")[1]["text"]
assert call("POST", "/api/hear", b"x" * 900, Content_Type="text/plain")[0] == 400 and call("POST", "/api/hear", b"x" * 400_001, Content_Type="audio/webm")[0] == 413
# A photographed PDF page goes to Document AI, which must leave enough credits for the book it belongs to.
assert call("POST", "/api/read?lang=hi", b"x" * 600_000, Content_Type="image/jpeg")[1]["lines"][0]["text"] == "निर्मला ने खिड़की से झाँका।" and ai.kept >= server.KEEP + server.BOOK
assert call("POST", "/api/read", b"x" * 900, Content_Type="image/jpeg")[0] == 400 and call("POST", "/api/read", b"x" * 9000, Content_Type="image/png")[0] == 400 and call("POST", "/api/read", b"x" * 900_001, Content_Type="image/jpeg")[0] == 413
assert talk.plain("# अध्याय 1\n\n![photo](a.png)\nवह **चुप** रही।\n| क | ख |") == "अध्याय 1\n\nवह चुप रही।\nक ख"
assert talk.plain("<table><tr><td>यूनिट</td><td>120</td></tr><tr><td>कुल</td><td>&#8377;900</td></tr></table>") == "यूनिट 120\nकुल ₹900"
found = talk.blocks(dict(documents=[dict(pages=[dict(blocks=[dict(text="दूसरा", reading_order=2, bbox_norm=[0.1, 0.5, 0.6, 0.6]), dict(text="# पहला", reading_order=1, bbox_norm=[0, 0, 9, 9]), dict(text="a cat", reading_order=3, layout_tag="image")])])]))
assert found == [dict(text="पहला", box=None), dict(text="दूसरा", box=[0.1, 0.5, 0.5, 0.1])] and talk.blocks({}) == []
# Numbers and addresses of real people never reach the writer. Amounts, dates and page marks stay.
for private in ("9876543210", "98765 43210", "+91 98765 43210", "XXXXXX1234", "1234 5678 9012", "1234 5678 9012 3456", "ABCDE1234F", "a.b@c.in", "ravi@upi"):
    assert director.hide(f"[page 12] {private}, रकम") == "[page 12] •••, रकम", private
assert director.hide("उपभोक्ता: राकेश कुमार · यूनिट 250\nAddress: 12, MG Road, Pune\nकुल: 900") == "उपभोक्ता: ••• · यूनिट 250\nAddress: •••\nकुल: 900"
for plain in ("[page 7]", "₹1,25,000 और 1450.50", "25-12-2026", "यूनिट 1200 1350 150", "Rs 12,34,56,789"):
    assert director.hide(plain) == plain, plain
# 5. A new book, with voices, that only its link opens. Then a skill book with practice.
new = dict(title="Meri kitaab", kind="story", text=t.TEXT, allowed=True)
code, j = call("POST", "/api/books", new); assert code == 200, j
done = finish(j["id"]); assert done["state"] == "ready", done
made = call("GET", f"/{done['book']}/story.json")[1]; assert not any(l.get("clip") for l in made["scenes"][0]["lines"]) and made["scenes"][0]["text"][0][0] == 10
assert call("POST", "/api/reply", ask | dict(book=done["book"], text="सच में?"))[0] == 200 and call("POST", "/api/practice", dict(book=done["book"], scene=0, text="x"))[0] == 400
skill = finish(call("POST", "/api/books", new | dict(kind="skill"))[1]["id"]); assert call("POST", "/api/practice", dict(book=skill["book"], scene=0, text="मेरी कमाई बीस हज़ार"))[1]["done"] == [True, False, True]
for bad in (dict(allowed=False), dict(text="छोटा"), dict(text="शब्द " * 16001), dict(kind="x"), dict(title="")):
    assert call("POST", "/api/books", new | bad)[0] == 400, bad
with contextlib.redirect_stdout(io.StringIO()):
    assert finish(call("POST", "/api/books", new | dict(text=t.TEXT + " UNFIT"))[1]["id"])["state"] == "failed"
assert len([p for p in server.MADE.iterdir()]) == 2, "a failed book must leave nothing behind"
assert call("POST", "/api/books", new)[0] == 429, "three books a day from one address"
# 5b. A paper from home may be short, is always a skill, and nobody's number is kept.
short = " ".join([f"शर्त{i}" for i in range(160)] + ["9876543210"])
site.seen.clear(); assert call("POST", "/api/books", new | dict(text=short))[0] == 400, "too short for a book"
bill = finish(call("POST", "/api/books", new | dict(text=short, paper=True, kind="story"))[1]["id"]); assert bill["state"] == "ready", bill
bill = call("GET", f"/{bill['book']}/story.json")[1]; assert bill["kind"] == "skill" and "9876543210" not in json.dumps(bill) and "•••" in json.dumps(bill, ensure_ascii=False)
shutil.rmtree(max(server.MADE.iterdir(), key=lambda p: p.stat().st_mtime)); assert any("असली कागज़" in u for step, u in ai.prompts if step == "read"); site.seen.clear()
# 5c. Next pages, real delete and shelves: the one who made a book can change it, everybody else can only listen.
A, B = "a" * 32, "b" * 32; shift = lambda text, n: re.sub(r"\[(पेज|page) (\d+)\]", lambda m: f"[page {int(m[2]) + n}]", text); more = shift(t.TEXT, 20)
had = {p.name for p in server.MADE.iterdir()}
j = call("POST", "/api/books", new | dict(key=A, pdf=dict(last=16, count=300)))[1]; mine = finish(j["id"])["book"]; home = server.MADE / mine[5:]
assert call("GET", f"/{mine}/owner.json")[0] == 404 and A not in (home / "owner.json").read_text(), "the key is never kept, its hash never handed out"
assert call("POST", "/api/voices", dict(book=mine, scene=0, **{"from": 0}))[0] == 200; was = json.loads((home / "story.json").read_text()); assert was["scenes"][0]["lines"][0]["clip"]
go = new | dict(key=A, more=mine, text=more, pdf=dict(last=40, count=300))
for bad, code in ((dict(key=B), 403), (dict(key=None), 403), (dict(key=""), 403), (dict(more=done["book"]), 403), (dict(more="made/../../etc"), 403), (dict(more="books/nirmala"), 403), (dict(text=t.TEXT), 400), (dict(text="शब्द " * 400), 400)):
    assert call("POST", "/api/books", go | bad)[0] == code, bad
for bad in (dict(key=B), dict(key=None), dict(), dict(key=A, book="books/nirmala"), dict(key=A, book=done["book"]), dict(key=A, book="made/" + "x" * 16)):
    assert call("POST", "/api/delete", dict(book=mine) | bad)[0] == 403, bad
assert json.loads((home / "story.json").read_text()) == was, "a visitor changed nothing"
site.seen.clear(); ai.prompts.clear(); ai.slow = .05; j = call("POST", "/api/books", go | dict(title="Hacked", kind="skill"))[1]; assert call("POST", "/api/delete", dict(book=mine, key=A))[0] == 409, "not while its new lanes are being made"
ai.slow = 0.0; assert finish(j["id"]) | dict(state="ready", book=mine) == finish(j["id"]); now = json.loads((home / "story.json").read_text())
assert now["scenes"][:len(was["scenes"])] == was["scenes"] and len(now["scenes"]) > len(was["scenes"]) and now["title"] == new["title"] and now["kind"] == "story", "old lanes and voices stay as they were"
assert now["scenes"][-1]["pages"][0] > 20 and any("पिछले पन्नों से" in u for step, u in ai.prompts if step == "read"), "the crew knows what came before"
assert call("POST", "/api/voices", dict(book=mine, scene=len(was["scenes"]), **{"from": 0}))[0] == 200
listed = call("POST", "/api/mine", dict(key=A))[1]; assert [(b["book"], b["last"], b["count"]) for b in listed["books"]] == [(mine, 40, 300)] and call("POST", "/api/mine", dict(key=B))[1]["books"] == [] and call("POST", "/api/mine", dict(key="x"))[0] == 400
with contextlib.redirect_stdout(io.StringIO()):
    keep = (home / "story.json").read_bytes(); assert finish(call("POST", "/api/books", go | dict(text=shift(t.TEXT, 60) + " UNFIT"))[1]["id"])["state"] == "failed"
assert (home / "story.json").read_bytes() == keep and call("POST", "/api/mine", dict(key=A))[1]["books"][0]["last"] == 40, "new pages that fail leave the book alone"
site.seen.clear(); ta = finish(call("POST", "/api/books", new | dict(key=B, lang="ta", pdf=dict(last=16, count=99)))[1]["id"])["book"]; n = len(call("GET", f"/{ta}/story_ta.json")[1]["scenes"])
assert finish(call("POST", "/api/books", dict(allowed=True, key=B, more=ta, text=more))[1]["id"])["state"] == "ready"
assert len(call("GET", f"/{ta}/story_ta.json")[1]["scenes"]) == len(call("GET", f"/{ta}/story.json")[1]["scenes"]) > n, "both languages grow together"
paper = finish(call("POST", "/api/books", new | dict(text=short, paper=True, key=A, pdf=dict(last=1, count=9)))[1]["id"])["book"]
assert call("POST", "/api/books", go | dict(more=paper))[0] == 400, "a bill has no next pages"
seen = call("GET", "/api/shelf/" + listed["look"]); assert seen[1]["books"] == [dict(book=mine, title=new["title"], kind="story")], "a visitor's shelf has no papers and no keys"
assert call("GET", "/api/shelf/" + "0" * 24)[1]["books"] == [] and call("GET", "/api/shelf/" + A)[0] == 404
assert call("POST", "/api/delete", dict(book=mine, key=A))[1] == dict(gone=True) and not home.exists() and call("GET", f"/{mine}/story.json")[0] == 404 and call("GET", f"/{mine}/s0_00.mp3")[0] == 404
assert call("GET", "/api/shelf/" + listed["look"])[1]["books"] == [] and call("POST", "/api/delete", dict(book=mine, key=A))[0] == 403
for p in [p for p in server.MADE.iterdir() if p.name not in had]:
    shutil.rmtree(p)
site.seen.clear()
# 6. Every language: the whole page, both books, a live answer, practice, and a new book.
fake, small = Pretend(), json.loads((director.HERE / "books/genz-slang/story.json").read_text()); fake.mute, fake.prompts = True, []
assert len(tongue.translate(fake, small, "ta")["scenes"]) == 1 and [s for s, _ in fake.prompts] == ["translate", "translate", "translate_backup"], "the backup model does a lane that Sarvam's own model could not"
hindi = [w[k] for w, k in tongue.strings(small)]
assert tongue.respelt([], ["O Bhombol, suna? Wo Babloo naya phone lene gaya tha, par Chaman ne use bacha liya. Ghar mein jagah hai kya?"] * 3, "en") and not tongue.respelt([], ["Arre baba, did you hear? Khanna ji went to buy a phone, and Sharma ji saved him from a scam."] * 3, "en"), "Hindi in English letters is no translation"
assert tongue.respelt(hindi, ["".join(chr(ord(c) + 0x200) if 0x900 <= ord(c) <= 0x94D else c for c in x) for x in hindi], "od") and tongue.respelt(hindi, hindi, "mr"), "Hindi in Odia letters is no translation"
class Named(Pretend):
    def __call__(self, step, system, user, *_):
        return json.dumps({str(i): f"{tongue.name(small['scenes'][0]['tellers'][0], 'ta', tongue.folk(small['scenes'][0]))}: {LINE['ta']}" for i in range(1, 200)})
assert all(l["text"] == LINE["ta"] for l in tongue.translate(Named(), small, "ta")["scenes"][0]["lines"]), "the speaker's name is not part of what they say"
assert director.MODELS["translate"] in director.PRICES and "translate_backup" not in director.MODELS
was, purse.DAY = purse.DAY, float("inf"); r = call("GET", "/api/status")[1]; purse.DAY = was
assert r["live"] and r["books"] >= 1, "no daily limit leaves new books on"
for b in json.loads((director.HERE / "books/shelf.json").read_text()):
    h = [w[k] for w, k in tongue.strings(json.loads((director.HERE / b["book"] / "story.json").read_text()))]
    for l in tongue.LANGS.keys() - {"hi"}:
        assert not tongue.respelt(h, [w[k] for w, k in tongue.strings(json.loads((director.HERE / b["book"] / f"story_{l}.json").read_text()))], l), (b["book"], l, "is a real translation")
assert tongue.mend("ठाकुर விஷ்வநாத்", "ta") == "டாகுர் விஷ்வநாத்" and tongue.mend("ਬਨिये ਦੀ", "pa") == "ਬਨਿਯੇ ਦੀ" and tongue.mend("ঠিক আছে।", "bn") == "ঠিক আছে।", "a letter from another script is turned"
ui = json.loads((director.HERE / "lang/ui.json").read_text()); code_text = (director.HERE / "app.js").read_text() + (director.HERE / "index.html").read_text() + (director.HERE / "server.py").read_text()
assert len(tongue.LANGS) == 11 and not [k for k in ui if k not in code_text and not k.startswith(("Page {", "Hissa {"))], [k for k in ui if k not in code_text]
used = set(re.findall(r"(?<![\w$.])t\('([^']+)'", (director.HERE / "app.js").read_text())) | set(re.findall(r'data-t="([^"]+)"', (director.HERE / "index.html").read_text())); assert used <= set(ui), used - set(ui)
for k in tongue.LANGS:
    site.seen.clear()
    p = call("GET", f"/lang/{k}.json")[1]; assert set(p["ui"]) == set(ui) and all(p["ui"].values()) and len(p["names"]) >= 6, k
    if k != "hi":
        for b in (x["book"][6:] for x in json.loads((director.HERE / "books/shelf.json").read_text())):
            hi, x = (json.loads((director.HERE / f"books/{b}/{n}.json").read_text()) for n in ("story", f"story_{k}"))
            assert call("GET", f"/books/{b}/story_{k}.json")[0] == 200 and x["lang"] == k and len(tongue.strings(hi)) == len(tongue.strings(x)) and all(tongue.speaks(w[i], k) for w, i in tongue.strings(x) if len(w[i]) > 25), (k, b)
            assert [l["fact"] for l in hi["scenes"][0]["lines"]] == [l["fact"] for l in x["scenes"][0]["lines"]] and hi["scenes"][0]["text"] == x["scenes"][0]["text"] and hi["scenes"][0]["lies"] == x["scenes"][0]["lies"]
    ai.said.clear(); code, r = call("POST", "/api/reply", ask | dict(lang=k)); assert code == 200 and len(r["lines"]) == 2 and all(tongue.speaks(l["text"], k) and l["audio"] for l in r["lines"]) and {l for _, l in ai.said} == {k}, (k, code, r)
    for a, b in director.TELLERS:
        va, vb = tongue.voice(a, k), tongue.voice(b, k); assert va["speaker"] != vb["speaker"], (k, a, b)
    for art in ("", tongue.folk(s)):  # the everyday name and the one from the art's own place
        assert all(talk.who_answers(s, [], tongue.name(w, k, art) + "!", k) == w for w in s["tellers"]), (k, art)
    assert call("POST", "/api/practice", dict(book="books/emi-ka-sach", scene=0, text="x", lang=k))[0] == 200
    v, r = call("POST", "/api/visit", come | dict(lang=k)), call("POST", "/api/tell", news | dict(lang=k, said=["x"])); assert v[0] == r[0] == 200 and tongue.speaks(v[1]["text"], k) and tongue.speaks(r[1]["text"], k), (k, v, r)
    site.seen.clear()
assert talk.who_answers(s, [dict(who="old_woman", text="x")], "ആന്റീ, മായമില്ലായിരുന്നു", "ml") == "woman", "calling someone changes the end of the name"
ai.stubborn = True
with contextlib.redirect_stdout(io.StringIO()):
    assert call("POST", "/api/reply", ask | dict(lang="ta"))[0] == 502, "Hindi is refused when Tamil was asked for"
ai.stubborn = False; site.seen.clear()
assert call("POST", "/api/reply", ask | dict(lang="../x"))[0] == 200 and call("GET", "/lang/../.env")[0] == 404
big = "\n\n".join(f"[page {n}]\n" + " ".join(f"शब्द{n}क{i}" for i in range(170)) for n in range(20, 44))
site.seen.clear(); done = finish(call("POST", "/api/books", new | dict(text=big))[1]["id"]); assert done["state"] == "ready" and [l["step"] for l in done["lanes"]] == ["गली तैयार"] * 4, done
many = call("GET", f"/{done['book']}/story.json")[1]["scenes"]; assert [x["pages"] for x in many] == [[20, 25], [26, 31], [32, 37], [38, 43]] and many[0]["style"] == many[1]["style"] != many[2]["style"] and many[2]["mohalla"].startswith("झगड़े") and many[1]["tellers"][0] == "teen_boy"
# Voices: four lines at a time, once for everybody, with the invite when you are called in. Nobody listens, nothing is paid.
site.seen.clear(); L = many[0]["lines"]; pause = many[0]["pauses"][0]; v = dict(book=done["book"], scene=0); want = lambda **k: call("POST", "/api/voices", v | k)
ai.said.clear(); code, x = want(**{"from": 0}); assert code == 200 and [bool(x["lines"][str(n)]) for n in range(len(L))] == [n < 4 for n in range(len(L))] and len(ai.said) == 4 + (pause < 4), (code, x)
assert call("GET", f"/{done['book']}/{x['lines']['0']}")[0] == 200 and call("GET", f"/{done['book']}/story.json")[1]["scenes"][0]["lines"][0]["clip"] == "s0_00.mp3"
ai.said.clear(); assert want(**{"from": 0})[0] == 200 and not ai.said, "a voice is paid for once"
assert want(**{"from": pause // 4 * 4})[1]["invite"] and want(**{"from": 99})[0] == 200 and all(want(**bad)[0] in (400, 404) for bad in ({"from": -1}, {"from": "x"}, {"from": 0, "scene": 9}, {"from": 0, "book": "books/../x"}))
ai.said.clear(); assert call("POST", "/api/voices", dict(book="books/nirmala", scene=0, lang="hi") | {"from": 0})[0] == 200 and not ai.said, "recorded books cost nothing"
assert call("POST", "/api/voices", dict(book="books/nirmala", scene=0, lang="ta") | {"from": 0})[1]["lines"]["0"] == "ta_s0_00.mp3" and ai.said[0][1] == "ta" and call("GET", "/books/nirmala/ta_s0_00.mp3")[0] == 200 and not (director.HERE / "books/nirmala/ta_s0_00.mp3").exists()
site.seen.clear(); done = finish(call("POST", "/api/books", new | dict(lang="ta"))[1]["id"]); assert done["state"] == "ready", done
tamil, hindi = (call("GET", f"/{done['book']}/{n}.json")[1]["scenes"][0] for n in ("story_ta", "story")); assert tongue.speaks(tamil["lines"][0]["text"], "ta") and tongue.speaks(hindi["lines"][0]["text"], "hi")
assert call("POST", "/api/voices", dict(book=done["book"], scene=0, lang="ta") | {"from": 0})[1]["lines"]["0"] == "ta_s0_00.mp3" and not call("GET", f"/{done['book']}/story.json")[1]["scenes"][0]["lines"][0].get("clip")
# 7. Limits: too much talk is slowed down, and low credits switch live talk off but not the saved books.
codes = [call("POST", "/api/reply", ask)[0] for _ in range(32)]; assert codes[-1] == 429
site.seen.clear(); ai.broke = True; assert call("POST", "/api/reply", ask)[0] == 503; ai.broke = False
purse.LEDGER.write_text(json.dumps([dict(what="x", credits=49.8, day=purse.today())])); assert call("GET", "/api/status")[1] | dict(words=0, least=0, paper=0) == dict(live=False, books=0, words=0, least=0, paper=0)
assert call("POST", "/api/reply", ask)[0] == 503 and call("GET", "/books/nirmala/story.json")[0] == 200
# 7b. Judges keep credits of their own, and more patience. The address comes from the host's header only when we ask for that.
server.JUDGE, server.JUDGE_KEEP = "secret-code", 10.0; site.seen.clear(); J = dict(X_Kitaab_Judge="secret-code")
purse.LEDGER.write_text(json.dumps([dict(what="x", credits=42, day=purse.today())]))
assert [call("GET", "/api/status", **h)[1]["live"] for h in ({}, dict(X_Kitaab_Judge="wrong"), dict(X_Kitaab_Judge="é"), J)] == [False, False, False, True]
assert call("POST", "/api/reply", ask)[0] == 503 and call("POST", "/api/reply", ask, **J)[0] == 200 and call("POST", "/api/books", new)[0] == 503 and call("GET", "/api/status", **J)[1]["books"] == 2
purse.LEDGER.write_text("[]"); assert {call("POST", "/api/reply", ask, **J)[0] for _ in range(40)} == {200}
site.seen.clear(); site.making[False].acquire(); assert call("POST", "/api/books", new)[0] == 429; x = call("POST", "/api/books", new, **J); assert x[0] == 200 and finish(x[1]["id"])["state"] == "ready"; site.making[False].release()
server.JUDGE, server.JUDGE_KEEP = "", 0.0; assert call("GET", "/api/status", X_Kitaab_Judge="")[0] == 200
seen = lambda: {w for w, _ in site.seen}
site.seen.clear(); call("POST", "/api/reply", ask, Fly_Client_IP="9.9.9.9"); assert seen() == {"127.0.0.1"}, "nobody may choose an address"
os.environ["KITAAB_IP_HEADER"] = "Fly-Client-IP"; site.seen.clear()
for ip in ("9.9.9.9", "2001:db8:1:2::1", "2001:db8:1:2:ffff::9", "nonsense"):
    call("POST", "/api/reply", ask, Fly_Client_IP=ip)
assert seen() == {"9.9.9.9", "2001:db8:1:2::/64", "127.0.0.1"}, seen(); del os.environ["KITAAB_IP_HEADER"]; site.seen.clear()
# 7c. The disk that survives restarts: voices made there stay, until the shelf itself changes.
disk = TMP / "disk"; disk.mkdir(); (disk / "made").mkdir(); (disk / "made/x").write_text("mine"); server.settle(disk); (disk / "books/nirmala/ta_new.mp3").write_text("voice")
server.settle(disk); assert (disk / "books/nirmala/ta_new.mp3").exists() and (disk / "books/nirmala/story.json").exists()
(disk / "books.version").write_text("old"); server.settle(disk); assert not (disk / "books/nirmala/ta_new.mp3").exists() and (disk / "made/x").read_text() == "mine"
# 8. The purse never lets calls running side by side pass the limit of the day, and does not charge for an error answer.
purse.LEDGER.write_text(json.dumps([dict(what="old", credits=500, day="2026-01-01"), dict(what="older", credits=500, day=None)])); assert purse.left() == 50, "earlier days do not count, and there is no total limit"
helper = director.Sarvam(TMP, budget=1.0)
with helper.pay("t", 0.9) as bill:
    bill(0.4)
try:
    with helper.pay("t", 0.7):
        raise AssertionError("one book went past its budget")
except purse.Broke:
    pass
purse.LEDGER.write_text("[]"); purse.DAY, refused = 1.0, []


def buy():
    try:
        with purse.pay("t", 0.3) as bill:
            time.sleep(0.05); bill(0.3)
    except purse.Broke:
        refused.append(1)


many = [threading.Thread(target=buy) for _ in range(10)]; [x.start() for x in many]; [x.join() for x in many]
assert len(refused) == 7 and abs(purse.spent() - 0.9) < 1e-9 and abs(purse.left() - 0.1) < 1e-9


class Refused(Exception):
    status_code = 400


for error, cost in ((Refused(), 0), (TimeoutError(), 0.05)):
    before = purse.spent()
    try:
        with purse.pay("t", 0.05):
            raise error
    except (Refused, TimeoutError):
        assert abs(purse.spent() - before - cost) < 1e-9
print("All server checks passed, no credits used.")
