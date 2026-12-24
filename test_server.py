"""Checks the website's server with a pretend AI. No key, no credits.

  python3 test_server.py            run the checks
  python3 test_server.py --serve    open the pretend site on http://localhost:8131 and click around
"""
import contextlib, http.client, io, json, os, re, sys, tempfile, threading, time
from pathlib import Path

os.environ.pop("SARVAM_API_KEY", None)
import director, purse, server, talk, tongue
with contextlib.redirect_stdout(io.StringIO()):
    import test_director as t

TMP = Path(tempfile.mkdtemp())
purse.LEDGER, purse.CAP, server.MADE = TMP / "spend.json", 50.0, TMP / "made"
VOICE = (director.HERE / "books/nirmala-2/line_07.mp3").read_bytes()
# What the pretend neighbours say when they are asked for another language: "The lane is quiet. For now."
LINE = {k: tongue.pack(k).get("ui", {}).get("गली शांत है। अभी के लिए।") for k in tongue.LANGS}
asked = lambda user: next((k for k, l in tongue.LANGS.items() if f"spoken {l['english']}," in user), "hi")
SKILL = dict(practice=dict(task="30 सेकंड में अपना महीने का budget बोलकर बताओ।", checks=["कमाई बताई", "तीन बड़े खर्च बताए", "बचत की रकम बताई"]))


class Pretend:
    slow, broke, prompts, stubborn, said = 0.0, False, [], False, []

    def __call__(self, step, system, user, max_tokens, temperature):
        time.sleep(self.slow); self.prompts.append((step, user))
        if self.broke:
            raise purse.Broke("test")
        read = t.READ | (SKILL if "practice" in user else {})
        if "UNFIT" in user:
            read = read | dict(fit=False, why_not="test")
        return json.dumps(dict(read=read, verify=t.VERIFY, write=t.WRITE, listen=t.LISTEN, stage=t.STAGE, reply=self.chat(user) if step == "reply" else 0,
            translate={str(i): LINE[asked(user)] for i in range(1, 200)}, judge=dict(caught=[3, 2, 99] if "बहस" in user.split("user ने कहा:")[-1] else []), practice=dict(done=[True, False, True], text=LINE[asked(user)] or "कमाई और बचत साफ़ बताई, शाबाश! अगली बार तीनों खर्च भी गिनाना।", en="Income and savings were clear, well done! Next time list the three expenses too."))[step], ensure_ascii=False)

    def chat(self, user):
        """Two lines that repeat your words, so you can see that the talk follows you."""
        who = re.findall(r'"who": "(\w+)"', user)[-2:]; news = re.search(r'\{"id": (\d+), "baat": "([^"]+)"\}। अर्थ', user)
        you = json.loads(re.search(r"ने अभी कहा: (.+)", user)[1])
        if (k := asked(user)) != "hi" and not self.stubborn:
            return dict(lines=[dict(who=who[0], text=LINE[k], en="The lane is quiet.", baat_id=0), dict(who=who[1], text=LINE[k], en="The lane is quiet.", baat_id=int(news[1]) if news else 0)])
        return dict(lines=[dict(who=who[0], text=f"अच्छा, तो तुम कहते हो {' '.join(you.split()[:8])}! वाह!", en="So that is what you say! Wow!", baat_id=0),
                           dict(who=who[1], text=f"और सुनो! {' '.join(news[2].split()[:22])} तुम क्या कहोगे? {{baat_id: 6}}" if news else "हमारे पास तो बातें ख़त्म हो गईं।", en="And listen to this! What would you say?", baat_id=int(news[1]) if news else 0)])

    def say(self, who, text, lang="hi"):
        time.sleep(self.slow); self.said.append((who, lang)); return VOICE

    def hear(self, sound, kind, lang="hi"):
        time.sleep(self.slow); return "आंटी, मिलावट नहीं थी, घी पर तो बस बहस हुई थी"


ai = Pretend()
site = server.Site(ai, lambda folder: ai)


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
for path in ("/", "/app.js", "/app.css", "/library/art.js", "/books/shelf.json", "/books/nirmala/story.json", "/books/nirmala-2/line_00.mp3"):
    assert call("GET", path)[0] == 200, path
for path in ("/.env", "/.git/config", "/server.py", "/purse.py", "/gossip_test/spend.json", "/gossip_test/scene.json", "/books/../.env", "/books/nirmala/../../.env", "//etc/passwd", "/made/", "/%2eenv", "/library/../.env"):
    assert call("GET", path)[0] == 404, path
# 2. Every voice and picture the first book names is really there.
story = json.loads((director.HERE / "books/nirmala/story.json").read_text()); s = story["scenes"][0]
for b in json.loads((director.HERE / "books/shelf.json").read_text()):
    folder = director.HERE / b["book"]
    for x in json.loads((folder / "story.json").read_text())["scenes"]:
        clips = [l["clip"] for l in x["lines"]] + [y["clip"] for l in x["lines"] for a in l.get("asks", []) for y in (a, a["think"]) if "clip" in y] + [y["clip"] for y in [*x["think"].values(), x["invite"]]]
        assert len(clips) >= 12 and all((folder / c).resolve().is_file() for c in clips), b["title"]
        assert all(f["book"]["mark"] in dict(map(tuple, x["text"]))[f["book"]["page"]] for f in x["facts"])
        assert all("true_shot" in f and f["rumour"] for f in x["facts"] if f["id"] in x["lies"]) and (b["kind"] == "story" or len(x["practice"]["checks"]) == 3)
# 3. Talking: the right neighbour answers, with a voice, and only lies already told can be caught.
said = [dict(who="woman", text="घी मिलावटी था"), dict(who="old_woman", text="हाय राम!")]
ask = dict(book="books/nirmala", scene=0, talk=said, told=[1, 3], text="आंटी, घी पर तो बस बहस हुई थी")
code, r = call("POST", "/api/reply", ask); assert code == 200 and [l["who"] for l in r["lines"]] == ["woman", "old_woman"] and all(l["audio"] for l in r["lines"]) and r["caught"] == [3], (code, r)
assert "baat" not in r["lines"][1]["text"] and r["lines"][1]["text"].endswith("?")
assert r["lines"][1]["fact"] == 7, "the lie that is still untold comes next"
assert call("POST", "/api/reply", ask | dict(told=[1]))[1]["caught"] == [], "a lie nobody told cannot be caught"
assert [l["who"] for l in call("POST", "/api/reply", ask | dict(text="सच में?"))[1]["lines"]] == ["old_woman", "woman"], "the last one to speak answers"
assert call("POST", "/api/reply", ask | dict(told=[1, 2, 3, 4, 5, 6, 7]))[1]["lines"][1]["fact"] == 0
prompt = next(u for step, u in ai.prompts if step == "reply"); lie = next(f for f in s["facts"] if f["id"] == 3)
assert lie["rumour"] in prompt and lie["fact"] not in prompt, "a neighbour must not know her gossip is false"
for bad in (dict(book="books/../x"), dict(scene=9), dict(scene=True), dict(told="x"), dict(talk="x"), dict(text="  "), dict(book=None)):
    assert call("POST", "/api/reply", ask | bad)[0] in (400, 404), bad
assert call("POST", "/api/reply", ask | dict(talk=["x", dict(who="hacker", text="x")]))[0] == 200
assert call("POST", "/api/reply", ask, Origin="https://evil.example")[0] == 403 and call("POST", "/api/reply", b"[1]")[0] == 400
# 4. The mic.
assert "बहस" in call("POST", "/api/hear", b"x" * 900, Content_Type="audio/webm;codecs=opus")[1]["text"]
assert call("POST", "/api/hear", b"x" * 900, Content_Type="text/plain")[0] == 400 and call("POST", "/api/hear", b"x" * 400_001, Content_Type="audio/webm")[0] == 413
# 5. A new book, with voices, that only its link opens. Then a skill book with practice.
new = dict(title="Meri kitaab", kind="story", text=t.TEXT, scenes=1, allowed=True)
code, j = call("POST", "/api/books", new); assert code == 200, j
done = finish(j["id"]); assert done["state"] == "ready", done
made = call("GET", f"/{done['book']}/story.json")[1]; assert all(l["clip"] for l in made["scenes"][0]["lines"]) and call("GET", f"/{done['book']}/s0_00.mp3")[0] == 200 and made["scenes"][0]["text"][0][0] == 10
assert call("POST", "/api/reply", ask | dict(book=done["book"], text="सच में?"))[0] == 200 and call("POST", "/api/practice", dict(book=done["book"], scene=0, text="x"))[0] == 400
skill = finish(call("POST", "/api/books", new | dict(kind="skill"))[1]["id"]); assert call("POST", "/api/practice", dict(book=skill["book"], scene=0, text="मेरी कमाई बीस हज़ार"))[1]["done"] == [True, False, True]
for bad in (dict(allowed=False), dict(text="छोटा"), dict(scenes=9), dict(kind="x"), dict(title="")):
    assert call("POST", "/api/books", new | bad)[0] == 400, bad
with contextlib.redirect_stdout(io.StringIO()):
    assert finish(call("POST", "/api/books", new | dict(text=t.TEXT + " UNFIT"))[1]["id"])["state"] == "failed"
assert len([p for p in server.MADE.iterdir()]) == 2, "a failed book must leave nothing behind"
assert call("POST", "/api/books", new)[0] == 429, "three books a day from one address"
# 6. Every language: the whole page, both books, a live answer, practice, and a new book.
ui = json.loads((director.HERE / "lang/ui.json").read_text()); code_text = (director.HERE / "app.js").read_text() + (director.HERE / "index.html").read_text() + (director.HERE / "server.py").read_text()
assert len(tongue.LANGS) == 11 and not [k for k in ui if k not in code_text and not k.startswith(("Page {", "Hissa {"))], [k for k in ui if k not in code_text]
used = set(re.findall(r"(?<![\w$.])t\('([^']+)'", (director.HERE / "app.js").read_text())) | set(re.findall(r'data-t="([^"]+)"', (director.HERE / "index.html").read_text())); assert used <= set(ui), used - set(ui)
for k in tongue.LANGS:
    site.seen.clear()
    p = call("GET", f"/lang/{k}.json")[1]; assert set(p["ui"]) == set(ui) and all(p["ui"].values()) and len(p["names"]) >= 6, k
    if k != "hi":
        for b in ("nirmala", "emi-ka-sach"):
            hi, x = (json.loads((director.HERE / f"books/{b}/{n}.json").read_text()) for n in ("story", f"story_{k}"))
            assert call("GET", f"/books/{b}/story_{k}.json")[0] == 200 and x["lang"] == k and len(tongue.strings(hi)) == len(tongue.strings(x)) and all(tongue.speaks(w[i], k) for w, i in tongue.strings(x) if len(w[i]) > 25), (k, b)
            assert [l["fact"] for l in hi["scenes"][0]["lines"]] == [l["fact"] for l in x["scenes"][0]["lines"]] and hi["scenes"][0]["text"] == x["scenes"][0]["text"] and hi["scenes"][0]["lies"] == x["scenes"][0]["lies"]
    ai.said.clear(); code, r = call("POST", "/api/reply", ask | dict(lang=k)); assert code == 200 and len(r["lines"]) == 2 and all(tongue.speaks(l["text"], k) and l["audio"] for l in r["lines"]) and {l for _, l in ai.said} == {k}, (k, code, r)
    for a, b in director.TELLERS:
        va, vb = tongue.voice(a, k), tongue.voice(b, k); assert va["speaker"] != vb["speaker"], (k, a, b)
    assert talk.who_answers(s, [], tongue.name("old_woman", k) + "!", k) == "old_woman", k
    assert call("POST", "/api/practice", dict(book="books/emi-ka-sach", scene=0, text="x", lang=k))[0] == 200
assert talk.who_answers(s, [dict(who="old_woman", text="x")], "ആന്റീ, മായമില്ലായിരുന്നു", "ml") == "woman", "calling someone changes the end of the name"
ai.stubborn = True
with contextlib.redirect_stdout(io.StringIO()):
    assert call("POST", "/api/reply", ask | dict(lang="ta"))[0] == 502, "Hindi is refused when Tamil was asked for"
ai.stubborn = False; site.seen.clear()
assert call("POST", "/api/reply", ask | dict(lang="../x"))[0] == 200 and call("GET", "/lang/../.env")[0] == 404
site.seen.clear(); done = finish(call("POST", "/api/books", new | dict(lang="ta"))[1]["id"]); assert done["state"] == "ready", done
tamil, hindi = (call("GET", f"/{done['book']}/{n}.json")[1]["scenes"][0] for n in ("story_ta", "story")); assert tamil["lines"][0]["clip"] == "ta_s0_00.mp3" and call("GET", f"/{done['book']}/ta_s0_00.mp3")[0] == 200 and not hindi["lines"][0].get("clip")
# 7. Limits: too much talk is slowed down, and low credits switch live talk off but not the saved books.
codes = [call("POST", "/api/reply", ask)[0] for _ in range(32)]; assert codes[-1] == 429
site.seen.clear(); ai.broke = True; assert call("POST", "/api/reply", ask)[0] == 503; ai.broke = False
purse.LEDGER.write_text(json.dumps([dict(what="x", credits=49.8)])); assert call("GET", "/api/status")[1] | dict(words=0, least=0) == dict(live=False, books=0, words=0, least=0)
assert call("POST", "/api/reply", ask)[0] == 503 and call("GET", "/books/nirmala/story.json")[0] == 200
# 8. The purse never lets calls running side by side pass the cap, and does not charge for an error answer.
purse.LEDGER.write_text("[]"); purse.CAP, refused = 1.0, []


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
