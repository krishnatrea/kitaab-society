"""Checks the director without any AI call or credits.   python3 test_director.py

The facts and gossip are the ones Gemma wrote for the first test scene. The picture choices are written by hand,
so this shows that the director and the library work together, not how good the AI is at staging.
"""
import contextlib, copy, io, json
import director as d

OLD = json.loads((d.HERE / "gossip_test/scene.json").read_text())
SAVED = d.HERE / "books/nirmala-2/scene.js"
EN = {l["text"]: l["en"] for l in json.loads(SAVED.read_text().split("window.SCENE =", 1)[1].strip().rstrip(";"))["lines"]}
FACT_EN = {3: ("The helpers argued about whether the ghee was good.", "They bought adulterated ghee for the guests."), 7: ("He taunted her about being proud of her parents' home.", "She humiliated him in front of her parents' family.")}
TEXT = (d.HERE / "gossip_test/nirmala_p10-15.txt").read_text()

READ = dict(title="घी और घमंड", title_en="Ghee and pride", about="वकील उदयभानु की बेटी की शादी है, और खर्च पर पत्नी कल्याणी से ठनी है।",
    cast=[dict(id="kalyani", name="कल्याणी", look="woman"), dict(id="uday", name="उदयभानु", look="office"), dict(id="helper", name="कहार", look="worker"), dict(id="halwai", name="हलवाई", look="man"),
          dict(id="guest", name="बाराती", look="old_man"), dict(id="seller", name="घी वाला", look="merchant")],
    facts=[dict(fact=f["fact"], quote=f["quote"], rumour=f["rumour"], fact_en=FACT_EN.get(f["id"], ("",))[0], rumour_en=FACT_EN.get(f["id"], ("", ""))[1]) for f in OLD["facts"]])
VERIFY = dict(results=[dict(id=i, fact_ok=True, rumour_false=i in (3, 7)) for i in range(1, 8)])
LISTEN = dict(results=[dict(id=i, told_as_true=True, given_away=False) for i in range(1, 8)])
WHO = dict(sharma="woman", verma="old_woman")
WRITE = dict(lines=[dict(who=WHO[l["who"]], text=l["text"], en=EN[l["text"]], baat_id=l["baat_id"], punch=i in (5, 9)) for i, l in enumerate(OLD["lines"])])
p = lambda who, does, **k: dict(who=who, does=does, **k)
STAGE = dict(shots=[
    dict(lines=[0], place="room", people=[p("uday", "argue"), p("kalyani", "argue")], things=["coins"], mood="money"),
    dict(lines=[1], place="yard", people=[p("helper", "run"), p("halwai", "argue")], things=["stove"], mood="fight"),
    dict(lines=[2, 3], place="room", people=[p("uday", "bow"), p("guest", "wow"), p("kalyani", "argue")], things=[], mood="fight"),
    dict(lines=[4, 5], place="yard", people=[p("guest", "argue"), p("helper", "give", holds="cup")], things=["mandap", "food"], mood="none"),
    dict(lines=[6, 7], place="market", people=[p("seller", "whisper"), p("uday", "give", holds="coin")], things=["pot"], mood="secret"),
    dict(lines=[8, 9], place="court", people=[p("uday", "talk", holds="book"), p("guest", "cry")], things=["scale"], mood="none"),
    dict(lines=[10, 11], place="room", people=[p("uday", "argue"), p("kalyani", "leave")], things=[], mood="fight"),
    dict(lines=[12, 13], place="shop", people=[p("kalyani", "argue"), p("seller", "wow")], things=["pot"], mood="fight")],
    truths=[dict(id=3, place="yard", people=[p("helper", "argue"), p("halwai", "argue")], things=["pot"], mood="fight"), dict(id=7, place="room", people=[p("uday", "argue"), p("kalyani", "cry")], things=[], mood="sad")])


WITNESS = dict(people=[dict(who=k, ok=True, why="") for k in ("woman", "old_woman")], fixes=[])
PLAN = dict(mohallas=[dict(name="शादी वाला मोहल्ला", name_en="The wedding quarter", style="gond", lanes=[{"from": 10, "to": 15, "tellers": ["woman", "old_woman"], "know": dict(woman="छत से सब दिखता है", bunty="x")}])])


def fake(**changed):
    """Stands in for the AI. A list gives a different answer on each try."""
    answers = dict(producer=PLAN, read=READ, verify=VERIFY, write=WRITE, witness=WITNESS, listen=LISTEN, stage=STAGE) | changed
    calls = []

    def ai(step, system, user, max_tokens, temperature):
        calls.append((step, user))
        a = answers[step](user) if callable(answers[step]) else answers[step]
        a = a.pop(0) if isinstance(a, list) else a
        return a if isinstance(a, str) else json.dumps(a, ensure_ascii=False)
    ai.calls = calls
    return ai


def run(ai, **k):
    with contextlib.redirect_stdout(io.StringIO()):
        return d.direct(ai, TEXT, "Nirmala", **k)


def refused(ai):
    try:
        run(ai)
    except d.Problem as e:
        return str(e)
    raise AssertionError("this should have been refused")


def edit(base, change):
    new = copy.deepcopy(base); change(new); return new


# 1. A good book goes all the way through, and the real page is found for each fact.
ai = fake(); book = run(ai, style="kalighat"); s = book["scenes"][0]
assert [f["book"]["page"] for f in s["facts"]] == [f["page"] for f in OLD["facts"]]
assert all(f["book"]["mark"] in f["book"]["text"] for f in s["facts"])
assert s["lies"] == [3, 7] and s["pauses"] == [5, 9] and len(s["shots"]) == 8 and [f["id"] for f in s["facts"] if "true_shot" in f] == [3, 7]
assert "झूठ" not in next(u for step, u in ai.calls if step == "write"), "the writer must not be told what is false"
assert s["invite"]["who"] == "woman" and "?" in s["invite"]["text"]
# A lie that the talk itself gives away is written again, and so is gossip where one person does all the telling.
gone = edit(LISTEN, lambda x: x["results"][2].update(given_away=True)); ai = fake(listen=[gone, LISTEN]); run(ai)
assert "baat [3] must be told" in [u for step, u in ai.calls if step == "write"][1] and "failed 3 times" in refused(fake(listen=gone))
assert "Both must bring news" in refused(fake(write=edit(WRITE, lambda w: [l.update(baat_id=0) for l in w["lines"] if l["who"] == "old_woman"] and [w["lines"][i].update(who="woman") for i in range(14)])))
# 2. A made-up quote is dropped, and too few real ones stops the run.
one = edit(READ, lambda r: r["facts"][0].update(quote="यह वाक्य इस किताब में कहीं भी नहीं लिखा है"))
v6 = dict(results=[dict(id=i, fact_ok=True, rumour_false=True) for i in range(1, 7)])
every = edit(STAGE, lambda x: x.update(truths=[dict(x["truths"][0], id=i) for i in range(1, 7)]))
assert len(run(fake(read=one, verify=v6, stage=every, write=edit(WRITE, lambda w: [l.update(baat_id=i % 7) for i, l in enumerate(w["lines"])])))["scenes"][0]["facts"]) == 6
assert "really in the book" in refused(fake(read=edit(READ, lambda r: [f.update(quote="कुछ भी लिख दिया है यहाँ पर") for f in r["facts"]])))
# 3. Broken JSON gets one more try, told what was wrong.
ai = fake(write=["माफ़ कीजिए, यह रही गपशप", WRITE]); run(ai)
assert "not valid JSON" in [u for step, u in ai.calls if step == "write"][1]
# 4. Forgetting a planted lie is refused.
assert "must be used" in refused(fake(write=edit(WRITE, lambda w: [l.update(baat_id=0) for l in w["lines"] if l["baat_id"] == 3])))
# 5. Pictures the library lacks are swapped or dropped, and written down.
odd = edit(STAGE, lambda x: x["shots"][0].update(place="spaceship", people=[p("kalyani", "teleport"), p("nobody", "talk")], things=["trees", "dragon", "pots"], mood="furious"))
s5 = run(fake(stage=odd))["scenes"][0]
assert s5["shots"][0] == dict(place="room", people=[dict(who="kalyani", does="stand")], things=["tree", "pot"], mood="none"), s5["shots"][0]
assert {"places: spaceship", "things: dragon", "actions: teleport", "moods: furious"} <= set(s5["missing"])
# 6. Text without page marks still works, and three scenes get three different styles.
unit, parts = d.read_pages("\n\n".join(["शब्द " * 100] * 6)); assert unit == "part" and len(parts) == 3
assert [len(x) for x in d.split_scenes([(i, "a b c") for i in range(9)], 3)] == [3, 3, 3]
# 7. A skill book needs something to practise.
try:
    run(fake(), kind="skill"); raise AssertionError("skill without practice was accepted")
except d.Problem as e:
    assert "practice" in str(e)
SKILL = READ | dict(practice=dict(task="अपना महीने का budget बोलो", checks=["कमाई", "खर्च", "बचत"]))
judged = lambda ok, n=7, **bad: dict(results=[dict(id=i, fact_ok=True, rumour_false=i in (3, 7), harm=False, rule=False) | ({} if i in ok else bad) for i in range(1, n + 1)])
assert run(fake(read=SKILL, verify=judged((3, 7))), kind="skill")["scenes"][0]["practice"]["checks"][2] == "बचत"
# 7b. A skill book never tells a harmful lie or a wrong rule, not even when nothing else is left. It asks for harmless ones, or tells fewer lies.
tale = dict(facts=[{k: f[k] for k in ("fact", "quote", "rumour")} for f in READ["facts"][:2]])
fresh = lambda **bad: dict(results=[dict(id=i, fact_ok=True, rumour_false=True, harm=False, rule=False) | bad for i in (8, 9)])
line = lambda ids: edit(WRITE, lambda w: [l.update(baat_id=ids[i] if i < len(ids) else 0) for i, l in enumerate(w["lines"])])
truths = lambda ids: edit(STAGE, lambda x: x.update(truths=[dict(x["truths"][0], id=i) for i in ids] or []))
heard = lambda ids: dict(results=[dict(id=i, told_as_true=True, given_away=False) for i in ids])
for bad in (dict(harm=True), dict(rule=True), dict(harm=None), dict(harm="no")):
    s = run(fake(read=SKILL, verify=[judged((), **bad), fresh()], tales=tale, write=line([1, 8, 9, 2, 3, 4]), listen=heard([8, 9]), stage=truths([8, 9])), kind="skill")["scenes"][0]
    assert s["lies"] == [8, 9] and {l["fact"] for l in s["lines"] if l["lie"]} == {8, 9}, bad
    s = run(fake(read=SKILL, verify=[judged((3,), **bad), fresh(**bad)], tales=tale, write=line([3, 1, 2, 4, 5]), listen=heard([3]), stage=truths([3])), kind="skill")["scenes"][0]
    assert s["lies"] == [3], "one harmless lie is better than a second one that hurts"
    ai = fake(read=SKILL, verify=judged((), **bad), tales="no", write=line([1, 2, 4, 5, 6]), listen=heard([]), stage=truths([])); s = run(ai, kind="skill")["scenes"][0]
    assert s["lies"] == [] and not any(l["lie"] for l in s["lines"]) and "ज़रूर हों" not in next(u for step, u in ai.calls if step == "write"), bad
assert "Not enough" in refused(fake(verify=judged((3, 7), n=7) | dict(results=[dict(id=i, fact_ok=True, rumour_false=False) for i in range(1, 8)]))), "a story without lies is still refused"

# 8. Any two of the 34 people can gossip, and the writer is told who they are.
ai = fake(write=edit(WRITE, lambda w: [l.update(who={"woman": "barber", "old_woman": "cook"}[l["who"]]) for l in w["lines"]]))
assert run(ai, tellers=["barber", "cook"])["scenes"][0]["tellers"] == ["barber", "cook"]
try:
    run(fake(), tellers=["barber", "cook"]); raise AssertionError("lines by people outside the pair were accepted")
except d.Problem as e:
    assert "barber or cook" in str(e)
assert all("नंदू" in d.voice(["barber", k]) and v["name_hi"] in d.voice(["barber", k]) and v["persona"] in d.voice(["barber", k]) for k, v in d.CATALOG["people"].items())
# 9. The library has what we promised, and every person has a voice of their own.
C = d.CATALOG; count = {k: len([w for w in C[k] if w != "none"]) for k in C if k not in ("languages", "women")}
assert count == dict(styles=6, people=34, actions=20, holds=30, places=30, things=60, moods=20, folk=6), count
for art, f in d.CATALOG["folk"].items():  # every art has all its own people, and no two share a name
    assert art in d.CATALOG["styles"] and set(f["names"]) == set(d.CATALOG["people"]) and len({n[1] for n in f["names"].values()}) == 34, art
assert len({v["voice"]["speaker"] for v in C["people"].values()}) == 34 and all(0.5 <= v["voice"]["pace"] <= 2 and -0.5 <= v["voice"]["pitch"] <= 0.5 for v in C["people"].values())
assert set(sum(d.TELLERS, ())) <= set(C["people"])

# 10. The producer plans the lanes. Whatever it answers, the plan can be made: real pages, not too long, nobody twice, no shared voice, someone with slang.
import tongue
long = [(n, "शब्द " * 170) for n in range(3, 33)]  # 30 pages, 5,100 words
ask = lambda a, b, *who, **k: {"from": a, "to": b, "tellers": list(who), "know": {who[0]: "मज़ेदार कारण"}} | k


def plan(answer, pages=long, most=3, lang="hi"):
    with contextlib.redirect_stdout(io.StringIO()):
        return d.produce(fake(producer=answer), pages, "story", most, lang)


def sound(p, lang="hi"):
    who = [k for l in p for k in l["tellers"]]; last = 0
    assert len(set(who)) == len(who) and all(d.CATALOG["people"][k]["age"] >= 18 for k in who), who
    assert len(p) == 1 or any(d.CATALOG["people"][k].get("slang") for k in who), who
    for l in p:
        assert tongue.voice(l["tellers"][0], lang)["speaker"] != tongue.voice(l["tellers"][1], lang)["speaker"], (lang, l["tellers"])
        assert l["run"][0][0] > last and sum(len(t.split()) for _, t in l["run"]) <= d.MAX_WORDS; last = l["run"][-1][0]
    return p


two = dict(mohallas=[dict(name="एक", style="gond", lanes=[ask(3, 9, "woman", "old_woman"), ask(10, 32, "woman", "cook")]), dict(name="दो", style="gond", lanes=[ask(30, 32, "barber", "queen")])])
p2 = sound(plan(two)); assert [l["mohalla"] for l in p2] == ["एक", "एक", "दो"] and p2[0]["style"] == p2[1]["style"] != p2[2]["style"] and p2[0]["know"] and p2[1]["run"][-1][0] < 32
for lang in tongue.LANGS:
    sound(plan(two, lang=lang), lang)
    for a in d.CATALOG["people"]:
        if d.CATALOG["people"][a]["age"] >= 18:
            sound(d.seat([d.lane(long[:3], (a, a), "gond"), d.lane(long[3:6], (a, "woman"), "gond"), d.lane(long[6:9], ("woman", a), "gond")], lang), lang)
for junk in ("not json", dict(mohallas=[]), dict(mohallas=[dict(name="x", style="x", lanes=[ask(90, 99, "woman", "cook")])]), dict(mohallas=[dict(name="x", lanes=[ask(3, 9, "girl", "boy")])]), dict(mohallas="x")):
    assert len(sound(plan(junk))) == 3, junk
assert len(plan(two, pages=long[:3])) == 1 and len(sound(plan(two, most=1))) == 1
assert plan(two | dict(people=[dict(name="रवि", kaun="दूल्हे के पिता"), "x"]), [(n, t + (" रवि" if n == long[0][0] else "")) for n, t in long])[0]["log"] == "रवि (दूल्हे के पिता)"
# 10b. The AI's private marks are never heard or read.
for x in ("बाहर निकल गईं। id: 6", "बाहर निकल गईं। {baat_id: 6}", "बाहर निकल गईं। (baat id 6)", "बाहर निकल गईं। [id=6]", 'बाहर निकल गईं। "id": 6', "बाहर निकल गईं। ID 6", "बाहर निकल गईं। आईडी: ६", "बाहर निकल गईं। baat_id"):
    assert d.spoken(x) == "बाहर निकल गईं।", (x, d.spoken(x))
assert d.spoken("निकल गईं। id: 6 तुम बताओ?") == "निकल गईं। तुम बताओ?" and d.spoken(None) == ""
for x in ("मेरी email id भूल गई!", "Covid 19 के बाद", "10 हज़ार दिए, id card भी", "I did 6 rounds", "घड़ी में 6 बजे"):
    assert d.spoken(x) == x, (x, d.spoken(x))
leak = run(fake(write=edit(WRITE, lambda w: [l.update(text=l["text"] + " id: 6", en=l["en"] + " (id: 6)") for l in w["lines"]])))["scenes"][0]["lines"]; assert not [l for l in leak if "id" in l["text"] or "id: 6" in l["en"]]
# 10c. Names the book cuts short or the scan misread come out in full. The real page is never touched.
BOOK = [(1, "भाल०--मैं क्या करूँ? भालचन्द्र चुप हो गये। माल० हँसे। मोटे० ने ५०० रु० माँगे।"), (2, "मोटेराम मालूम करने आये। मुवन बोला, भुवनमोहन मुस्कुराया। वावू जी और बाबू जी। डा० साहब।")]
odd = d.doubtful(BOOK); assert "भालचन्द्र" in odd["भाल०"] and odd["मोटे०"] == ["मोटेराम"] and "भुवनमोहन" in odd["मुवन"] and "५००" not in str(odd) and "डा०" not in odd, odd
good = [dict(seen="भाल०", real="भालचन्द्र"), dict(seen="माल०", real="भालचन्द्र"), dict(seen="मुवन", real="भुवन")]
bad = [dict(seen="साहब", real="गधा"), dict(seen="राम", real="रामू"), dict(seen="नहीं है", real="x"), dict(seen="मोटे०", real="मोटे०"), dict(seen="मालूम", real=""), "x", dict(seen=None), dict(real="y")]
names = d.settle_names(BOOK, good + bad); assert names == {"मोटे०": "मोटेराम", "भाल०": "भालचन्द्र", "माल०": "भालचन्द्र", "मुवन": "भुवन"}, names
assert d.settle_names(BOOK) == {"मोटे०": "मोटेराम"} and d.settle_names(BOOK, "x") == {"मोटे०": "मोटेराम"}, "two possible names: only the producer may choose"
assert d.named("भाल० ने मुवन को माल दिया, मोटे॰ को ५०० रु०, डा० को भुवनमोहन, और हरि० गया", names) == "भालचन्द्र ने भुवन को माल दिया, मोटेराम को ५०० रुपये, डॉक्टर को भुवनमोहन, और हरि गया"
who = [dict(name="रंगीली", kaun="मुवन की माँ"), dict(name="भलामानस", kaun="मुवन के पिता"), dict(name="मुवन", kaun="भलामानस का बेटा"), dict(name="भाल०", kaun="मोटे० के मित्र"), "x"]
assert d.known_people(who, BOOK + [(3, "रंगीली बोली")], names) == "रंगीली (भुवन की माँ); भालचन्द्र (मोटेराम के मित्र)" and d.known_people(None, BOOK, names) == "", "a made-up person must not reach the reader"
cut = TEXT.replace("कल्याणी", "कल्या०"); short = lambda x: x.replace("कल्याणी", "कल्या०")
r2 = json.loads(short(json.dumps(READ, ensure_ascii=False))); ai = fake(producer=PLAN | dict(names=[dict(seen="कल्या०", real="कल्याणी")]), read=r2)
with contextlib.redirect_stdout(io.StringIO()):
    s = d.direct(ai, cut, "Nirmala", auto=True)["scenes"][0]
assert "०" not in "".join([s["title"], s["about"], *[f["fact"] + f["rumour"] for f in s["facts"]], *[c["name"] + c["kaun"] for c in s["cast"].values()]]) and "कल्याणी" in s["about"]
assert all("कल्याणी" not in t for _, t in s["text"]) and all(f["book"]["mark"] in f["book"]["text"] for f in s["facts"]) and "कल्या० = कल्याणी" in dict(ai.calls)["read"]
# 11. The finished book keeps its mohalla. A lane that fails is left out; if all fail, the run stops.
steps = []; ai = fake()
with contextlib.redirect_stdout(io.StringIO()):
    b = d.direct(ai, TEXT, "Nirmala", scenes=3, auto=True, tell=lambda i, step, plan: steps.append((i, step)))
s = b["scenes"][0]; assert s["mohalla"] == "शादी वाला मोहल्ला" and s["style"] == "gond" and s["know"] == dict(woman="छत से सब दिखता है") and steps[0] == (None, "producer") and steps[-1] == (0, "done")
assert "छत से सब दिखता है" in next(u for step, u in ai.calls if step == "write")
try:
    run(fake(read="no"), auto=True); raise AssertionError("a book without lanes was accepted")
except d.Problem:
    pass
# 12. The witness mends weak lines but never the news. The fact checker takes out events nobody planted.
WL = OLD["lines"]; free, news = [i for i, l in enumerate(WL) if not l["baat_id"]], [i for i, l in enumerate(WL) if l["baat_id"]]
fix = lambda i, t="अरे वाह, full scene है!": dict(line=i, text=t, en="Wow")
s = run(fake(witness=WITNESS | dict(fixes=[fix(free[0]), fix(news[0]), fix(99), fix("x")])))["scenes"][0]
assert s["lines"][free[0]]["text"].startswith("अरे वाह") and s["lines"][news[0]]["text"] == WL[news[0]]["text"]
assert len(run(fake(witness="no")) ["scenes"][0]["lines"]) == 14, "no witness, same gossip"
s = run(fake(listen=LISTEN | dict(invented=[free[1], news[0], 77])))["scenes"][0]; assert len(s["lines"]) == 13 and WL[free[1]]["text"] not in [l["text"] for l in s["lines"]] and all(p < 12 for p in s["pauses"])
assert len(run(fake(listen=LISTEN | dict(insults=[free[1]])))["scenes"][0]["lines"]) == 13 and "insults" in refused(fake(listen=LISTEN | dict(insults=[news[0]])))
assert plan(dict(mohallas=[dict(name="x", style="gond", lanes=[ask(3, 9, "रिया", "मिश्रा दादा")])]), most=1)[0]["tellers"] == ["teen_girl", "old_man"]
slip = lambda *n: edit(LISTEN, lambda x: x["results"][2].update(given_away=True, where=list(n)))
ai = fake(listen=slip(free[1])); s = run(ai)["scenes"][0]; assert len(s["lines"]) == 13 and [step for step, _ in ai.calls].count("write") == 1, "one doubting remark goes, no new gossip is paid for"
assert "must be told" in refused(fake(listen=slip(news[0]))) and "must be told" in refused(fake(listen=slip(free[0], news[0])))
all_false = dict(results=[dict(id=i, fact_ok=True, rumour_false=True, leaked=i not in (3, 7)) for i in range(1, 8)]); assert run(fake(verify=all_false))["scenes"][0]["lies"] == [3, 7], "a lie the summary corrects is not used"
assert d.worn([dict(who="old_man", text=x) for x in ("हमारे ज़माने में मिठाई", "अरे, हमारे ज़माने में शादी", "कुछ और बात")]) == {"हमारे जमाने में": [0, 1]}
assert len(run(fake(witness=WITNESS | dict(fixes=[fix(free[0], "बहुत " * 24)])))["scenes"][0]["lines"][free[0]]["text"].split()) < 24, "a mended line may not grow long"
assert all(d.RUDE.search(x) for x in ("काले रंग का", "रंग बहुत काला है", "वे काफी मोटे हैं", "अफ्रीका के हबशी", "नीची जात"))
assert not [x for x in ("पंडित मोटेराम के साथ मिठाई खाई", "रँगीलीबाई के घर", "दाल में कुछ काला है", "घर से निकाली गई", "मोटा दहेज चाहिए", "मोटे तौर पर", "बदलते रंगों से", "काला धन") if d.RUDE.search(x)]
nasty = edit(READ, lambda r: r["facts"][0].update(fact="उनका रंग बहुत काला है")); assert len(run(fake(read=nasty, verify=v6, stage=every, write=edit(WRITE, lambda w: [l.update(baat_id=i % 7) for i, l in enumerate(w["lines"])])))["scenes"][0]["facts"]) == 6
assert "insults" in refused(fake(write=edit(WRITE, lambda w: w["lines"][1].update(text="वह तो काले आदमी हैं"))))
# 13. Slang belongs to some people only, and their neighbour is the one who gets it wrong.
assert "rizz" in d.voice(["teen_boy", "old_woman"]) and "उलटा समझे" in d.voice(["teen_boy", "old_woman"]) and "slang" not in d.voice(["woman", "old_woman"]) and "Tamil" in d.voice(["teen_girl", "maid"], "ta")

print("All director checks passed, no credits used.\nSaved", d.save(book, "nirmala-director").relative_to(d.HERE), "to watch in stage.html")
