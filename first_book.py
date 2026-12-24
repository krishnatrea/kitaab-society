"""Puts the first recorded scene of Nirmala into the website's book format. No Sarvam calls.

  python3 first_book.py      uses books/nirmala-2 (voices, checked facts) and books/nirmala-director (pictures)
"""
import add_book
import json
import director as d

BOOKS, WHO = d.HERE / "books", dict(sharma="woman", verma="old_woman")
load = lambda path, name: json.loads((BOOKS / path).read_text().split(f"window.{name} =", 1)[1].strip().rstrip(";"))
old, staged = load("nirmala-2/scene.js", "SCENE"), load("nirmala-director/story.js", "STORY")["scenes"][0]
clip = lambda name: f"../nirmala-2/{name}.mp3"
shots = {f["id"]: {k: f[k] for k in ("true_shot", "lie_shot") if k in f} for f in staged["facts"]}

lines = [dict(who=WHO[l["who"]], text=l["text"], en=l["en"], fact=l["fact"], shot=s["shot"], clip=clip(l["clip"]), lie=s["lie"],
              asks=[dict(say=a["say"], en=a["en"], who=WHO[a["who"]], think=dict(text=a["think_text"], en=a["think_en"], clip=clip(a["think"])),
                         **(dict(text=a["text"], text_en=a["text_en"], clip=clip(a["reply"])) if "reply" in a else {}), **{k: a[k] for k in ("catches", "falls") if k in a}) for a in l["asks"]])
         for l, s in zip(old["lines"], staged["lines"], strict=True)]
facts = [dict(id=f["id"], fact=f["text"], fact_en=f["en"], rumour=f["heard"], rumour_en=f["heard_en"], book=f["book"], **shots[f["id"]]) for f in old["facts"]]
scene = dict(title="रिश्ता गली", title_en="Rishta Gali", about=staged["about"], style="madhubani", pages=staged["pages"], tellers=["woman", "old_woman"], panned=True,
             cast=staged["cast"], shots=staged["shots"], lines=lines, facts=facts, lies=[f["id"] for f in old["facts"] if f["lie"]], pauses=staged["pauses"], practice=None,
             think=dict(woman=dict(text="हाय राम, ये तुमने क्या पूछ लिया!", en="Oh Ram, what have you asked me!", clip=clip("think_sharma_1")), old_woman=dict(text="हम्म... याद करने दो बेटा...", en="Hmm... let me remember, child...", clip=clip("think_verma_0"))),
             invite=dict(who="old_woman", text="अरे बेटा, छुपकर क्या सुनना? इधर आओ! बताओ, शादी पर इतना खर्च करना चाहिए क्या?", en="Why listen in hiding, child? Come here! Tell us, should anyone spend this much on a wedding?", clip="s0_invite.mp3", mono=True),
             text=[list(p) for p in d.read_pages((d.HERE / "gossip_test/nirmala_p10-15.txt").read_text())[1]])
book = dict(title="निर्मला", title_en="Nirmala", by="Premchand", kind="story", unit="page", link=old["chapter"], scenes=[scene])
(BOOKS / "nirmala").mkdir(exist_ok=True)
(BOOKS / "nirmala/story.json").write_text(json.dumps(book, ensure_ascii=False, indent=1) + "\n")
add_book.shelve(book, "nirmala")
print("Saved books/nirmala/story.json:", len(lines), "lines,", len(facts), "facts, lies", scene["lies"])
