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


def fake(**changed):
    """Stands in for the AI. A list gives a different answer on each try."""
    answers = dict(read=READ, verify=VERIFY, write=WRITE, listen=LISTEN, stage=STAGE) | changed
    calls = []

    def ai(step, system, user, max_tokens, temperature):
        calls.append((step, user))
        a = answers[step]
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
assert run(fake(read=READ | dict(practice=dict(task="अपना महीने का budget बोलो", checks=["कमाई", "खर्च", "बचत"]))), kind="skill")["scenes"][0]["practice"]["checks"][2] == "बचत"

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
assert count == dict(styles=5, people=34, actions=20, holds=30, places=30, things=60, moods=20), count
assert len({v["voice"]["speaker"] for v in C["people"].values()}) == 34 and all(0.5 <= v["voice"]["pace"] <= 2 and -0.5 <= v["voice"]["pitch"] <= 0.5 for v in C["people"].values())
assert set(sum(d.TELLERS, ())) <= set(C["people"])

print("All director checks passed, no credits used.\nSaved", d.save(book, "nirmala-director").relative_to(d.HERE), "to watch in stage.html")
