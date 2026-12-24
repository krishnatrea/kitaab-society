"""Packs the recorded test scene for the web page. Uses only saved files: no Sarvam calls, no credits.

  python3 build_page.py      needs ffmpeg and the .wav files made by gossip_test.py
"""
import array, json, subprocess
from pathlib import Path

HERE = Path(__file__).parent
SRC, OUT = HERE / "gossip_test", HERE / "books" / "nirmala-2"
BOOK = (SRC / "nirmala_p10-15.txt").read_text()

# Written by hand for this first page. The book maker should write these later.
EN = [
    "Dadi, war has broken out at Udaybhanu the lawyer's house. It's their daughter's wedding, and they're fighting over the budget!",
    "War with whom? That's no war, it's noise. My ears are ringing.",
    "That's the one! Kalyani bhabhi trashed his honour in front of everyone. Right in front of her own parents' family!",
    "He's a lawyer. He must be used to losing.",
    "But look at her logic. She says you can't please wedding guests, they'll always find some fault.",
    "She's right. We ran short of paneer once, and got taunted for three and a half years.",
    "Forget that. The real news is how stingy they are: they bought adulterated ghee for the guests!",
    "Ghee? Or oil?",
    "It's ghee, but adulterated! When stomachs go bad, the lawyer himself will fight the case.",
    "And deduct his own fee.",
    "Don't laugh. The fight got so bad that Kalyani bhabhi walked right out of the room.",
    "Where did she go?",
    "No idea. But I hear she went to complain at that adulterated ghee man's shop!",
    "So now the ghee man will need a lawyer too...",
]
PIC = ["house", "house", "quarrel", "quarrel", "guests", "paneer", "ghee", "ghee", "ghee", "ghee", "door", "door", "shop", "shop"]
ABOUT = [4, 2, 7, 7, 5, 5, 3, 3, 3, 3, 6, 6, 3, 3]  # which fact each line is about
FACT_EN = {
    2: ("The helpers make more noise and arguments than work.", None),
    3: ("The helpers only argued about whether the ghee was good. These pages never say it was adulterated.", "They bought adulterated ghee for the guests."),
    4: ("They fought over money: his estimate had reached 10,000, and she wanted to stop at 5,000.", None),
    5: ("Kalyani believes wedding guests can never be pleased.", None),
    6: ("The quarrel ended with Kalyani walking out of the room.", None),
    7: ("It was the other way round: he taunted her about being proud of her parents' home.", "She humiliated him in front of her parents' family."),
}
FACT_HI = {  # shorter wording, same facts
    3: "घी अच्छा है या खराब, इस पर काम करने वालों में बहस हुई थी। मिलावट की बात इन पन्नों में नहीं है।",
    7: "उल्टा हुआ था: उदयभानु ने कल्याणी को मायके के घमंड का ताना मारा था।",
}
HEARD = {3: "बारातियों के लिए मिलावटी घी खरीदा है।", 7: "कल्याणी ने मायके वालों के सामने वकील साहब को धो दिया।"}
PASSAGE = {  # fact: (page, first words, last words, words to highlight)
    2: (11, "जहाँ एक आदमी को जाना", "निश्चय करना पड़ता है।", "काम कम होता है, हुल्लड़ अधिक।"),
    3: (11, "एक कहता है, यह घी", "झगड़ा चुकाना पड़ता है।", "एक कहता है, यह घी खराब है। दूसरा कहता है, इससे अच्छा बाजार में मिल जाय, तो टाँग की राह निकल जाऊँ।"),
    4: (13, "कल्याणी--कह तो रही हूँ", "कुछ चाहिए।", "पक्का इरादा कर लो कि पाँच हजार से अधिक न खर्च करेंगे।"),
    5: (12, "कल्याणी--जब से ब्रह्मा", "नानाशाह बन बैठता है।", "तब से आज तक कभी बारातियों को कोई प्रसन्न नहीं कर सका।"),
    6: (15, "उदयभानु--तब कहाँ", "बाहर निकल गई।", "यह कह कर कल्याणी कमरे के बाहर निकल गई।"),
    7: (15, "यह कहते-कहते कल्याणी", "रोटियों पर जा पडूँ।", "बोले--मैके का घमण्ड होगा।"),
}
ASKS = {  # after line N: what you can say. The replies were recorded in the Dec 25 test.
    5: [dict(say="दादी, कल्याणी भाभी कितने में शादी निपटाना चाहती थीं?", en="Dadi, how much did Kalyani bhabhi want to spend?",
             who="verma", think="think_verma_1", think_text="रुको, पहले चश्मा लगा लूँ...", think_en="Wait, let me put my glasses on first...",
             reply="reply_05", text="पाँच हज़ार बेटा, पाँच हज़ार! तूने अपनी शादी में कितना उड़ाया था?", text_en="Five thousand, child, five thousand! How much did you blow on your own wedding?")],
    9: [dict(say="आंटी, मिलावट नहीं थी। घी पर तो बस बहस हुई थी।", en="Aunty, it wasn't adulterated. They only argued about the ghee.", catches=3,
             who="sharma", think="think_sharma_1", think_text="हाय राम, ये तुमने क्या पूछ लिया!", think_en="Oh Ram, what have you asked me!",
             reply="reply_09", text="अच्छा! अब तुम वकील साहब के घर के accountant बन गए? हमें क्या पता, हम तो बस अंदाज़ा लगा रहे थे बेटा।", text_en="Oh! So now you're the lawyer's accountant? How would we know, child, we were only guessing."),
        dict(say="हाँ आंटी, घी तो पक्का मिलावटी होगा!", en="Yes aunty, it must be adulterated!", falls=3,
             who="verma", think="think_verma_0", think_text="हम्म... याद करने दो बेटा...", think_en="Hmm... let me remember, child...")],
}


def pack(name):
    """Make a small mp3, and a string of loudness digits (one per 80 ms) that moves the mouth."""
    wav, mp3 = SRC / f"{name}.wav", OUT / f"{name}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-map_metadata", "-1", "-b:a", "80k", mp3], check=True)
    pcm = array.array("h", subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]))
    loud = [sum(v * v for v in pcm[i:i + 640]) ** 0.5 for i in range(0, len(pcm), 640)]
    top = sorted(loud)[int(len(loud) * 0.95)] or 1
    return dict(id=name, secs=round(len(pcm) / 8000, 2), mouth="".join(str(min(9, int(9 * v / top))) for v in loud))


def passage(page, first, last, mark):
    text = BOOK.split(f"[पेज {page}]")[1].split("[पेज")[0]
    a = text.index(first)
    cut = text[a:text.index(last, a) + len(last)]
    assert mark in cut, (page, mark)
    return dict(page=page, text=cut, mark=mark)


scene = json.loads((SRC / "scene.json").read_text())
OUT.mkdir(parents=True, exist_ok=True)
lines, clips = [], {}
for i, l in enumerate(scene["lines"]):
    clips[f"line_{i:02}"] = pack(f"line_{i:02}")
    lines.append(dict(clip=f"line_{i:02}", who=l["who"], text=l["text"], en=EN[i], pic=PIC[i], fact=ABOUT[i], asks=ASKS.get(i, [])))
for a in sum(ASKS.values(), []):
    for key in ("think", "reply"):
        if key in a:
            clips[a[key]] = pack(a[key])
facts = []
for f in scene["facts"]:
    if f["id"] in FACT_EN:
        lie = f["id"] in scene["lies"]
        facts.append(dict(id=f["id"], lie=lie, text=FACT_HI.get(f["id"], f["fact"]), en=FACT_EN[f["id"]][0],
                          heard=HEARD.get(f["id"]), heard_en=FACT_EN[f["id"]][1], **{"book": passage(*PASSAGE[f["id"]])}))
data = dict(lines=lines, clips=clips, facts=facts, chapter="https://hi.wikisource.org/wiki/निर्मला/२")
(OUT / "scene.js").write_text("// Made by build_page.py\nwindow.SCENE = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
print(len(clips), "clips,", sum(p.stat().st_size for p in OUT.iterdir()) // 1024, "KB,", round(sum(c["secs"] for c in clips.values())), "seconds")
