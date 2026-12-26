"""The same gossip in another language: names, a check that the script is right, and the translator.

lang/ui.json    every sentence on the page, as the code writes it -> English
lang/xx.json    {ui, names}: the same sentences, and what the neighbours are called, in language xx
story_xx.json   a whole book in language xx, next to its Hindi story.json. The real page is never translated
"""
import copy, json, re, unicodedata
from functools import lru_cache

import director, purse
from director import CATALOG, HERE

LANGS = CATALOG["languages"]


def known(lang):
    return lang if isinstance(lang, str) and lang in LANGS else "hi"


@lru_cache
def pack(lang):
    path = HERE / f"lang/{lang}.json"
    return json.loads(path.read_text()) if path.exists() else {}


def folk(scene):
    """The art whose own people sit in this lane. Books from before that keep the old names: their voices already say them."""
    return scene["style"] if scene.get("folk") else ""


def name(who, lang="hi", art=""):
    p = CATALOG["people"][who]
    if art:
        en, hi = CATALOG["folk"][art]["names"][who]
        return hi if lang == "hi" else pack(lang).get("folk", {}).get(art, {}).get(who, en)
    return p["name_hi"] if lang == "hi" else pack(lang).get("names", {}).get(who, p["name"])


def speaks(text, lang):
    """Is this written in the language's own script? English words inside are normal, a whole sentence in the wrong script is not."""
    low, high = (int(x, 16) for x in LANGS[lang]["script"].split("-"))
    letters = [c for c in text.lower() if unicodedata.category(c)[0] in "LM"]
    return not letters or sum(low <= ord(c) <= high for c in letters) >= (0.9 if lang == "en" else 0.4) * len(letters)


def voice(who, lang, art=""):
    """A native voice, kept at the person's own speed. Neighbours who sit together never share one.

    In Hindi, people of an art from Bengal or Telangana get a voice from there, so the accent is real. Sarvam has none for Mithila, the Gond villages, Awadh or Rajasthan.
    """
    v, home = CATALOG["people"][who]["voice"], CATALOG["folk"][art]["voices"] if art else ""
    if lang == "hi" and not home:
        return v
    l = LANGS[home if lang == "hi" else lang]
    women = CATALOG["women"]
    group = women if who in women else [k for k in CATALOG["people"] if k not in women]
    pool = l["women"] if who in women else l["men"]
    return dict(speaker=pool[group.index(who) % len(pool)], pace=v["pace"], pitch=0.0)


# Letters that sound alike, by their place in the block, so that a Hindi word looks the same in every script.
ALIKE = {0x08: 0x07, 0x0A: 0x09, 0x40: 0x3F, 0x42: 0x41, 0x48: 0x47, 0x4C: 0x4B, 0x4E: 0x47, 0x46: 0x47, 0x4A: 0x4B, 0x45: 0x47, 0x49: 0x4B, 0x35: 0x2C, 0x36: 0x38, 0x37: 0x38, 0x5F: 0x2F}


def bare(text):
    """The Indian words of a text, all in one script and without the fine marks."""
    out = []
    for c in unicodedata.normalize("NFD", text):
        at = ord(c) % 0x80
        if not 0x900 <= ord(c) <= 0xD7F or at in (0x64, 0x65):
            out.append(" ")
        elif at not in (0x01, 0x02, 0x3C, 0x4D, 0x70, 0x71):
            out.append(chr(0x900 + ALIKE.get(at, at)))
    return "".join(out).split()


SMALL = set("hai hain ka ki ke ko mein aur toh nahi nahin kya wo woh ye yeh bhi gaya gayi kar karke mujhe tumko unhone uske apna apni ek kuch kaise".split())  # little Hindi words that no English sentence needs


def respelt(hindi, texts, lang):
    """Is this only the Hindi, written in other letters? Real translations share under a third of their words with it, Punjabi up to half. Respelt Hindi shares more."""
    if lang == "en":
        words = [w for t in texts for w in re.findall("[a-z]+", t.lower())]
        return sum(w in SMALL for w in words) > 0.04 * max(25, len(words))
    pairs = [(set(bare(h)), bare(t)) for h, t in zip(hindi, texts)]
    return sum(w in h for h, ws in pairs for w in ws) > (0.55 if lang == "pa" else 0.42) * max(12, sum(len(ws) for _, ws in pairs))


# ================= translating a book =================
def strings(book):
    """Every sentence a reader sees or hears, as (where, key), always in the same order."""
    out = []
    for s in book["scenes"]:
        out += [(s, "mohalla")] * bool(s.get("mohalla")) + [(s, "title"), (s, "about")] + [(c, "name") for c in s["cast"].values()]
        for l in s["lines"]:
            out.append((l, "text"))
            for a in l.get("asks") or []:
                out += [(a, "say"), (a["think"], "text")] + [(a, "text")] * ("text" in a)
        for f in s["facts"]:
            out += [(f, "fact")] + [(f, "rumour")] * bool(f.get("rumour"))
        out += [(s["invite"], "text")] * bool(s.get("invite")) + [(t, "text") for t in s["think"].values()]
        if s.get("practice"):
            out += [(s["practice"], "task")] + [(s["practice"]["checks"], i) for i in range(len(s["practice"]["checks"]))]
    return out


def fill(book, texts, lang):
    """A copy of the book with these sentences in it, and without the Hindi voices."""
    new = copy.deepcopy(book); places = strings(new)
    if len(places) != len(texts):
        raise director.Problem(f"{len(texts)} sentences for {len(places)} places")
    for (where, key), t in zip(places, texts):
        where[key] = t
    for s in new["scenes"]:
        s.pop("panned", None)
        for x in [*s["lines"], *s["think"].values(), *([s["invite"]] if s.get("invite") else []), *(y for l in s["lines"] for a in l.get("asks") or [] for y in (a, a["think"]))]:
            x.pop("mono", None); x["clip"] = None
    return dict(new, lang=lang)


# Letters some scripts do not have, by their place in the block: the nearest one that they do.
NEAR = {**{x: 0x15 for x in (0x16, 0x17, 0x18)}, 0x1B: 0x1A, 0x1D: 0x1C, **{x: 0x1F for x in (0x20, 0x21, 0x22)}, **{x: 0x24 for x in (0x25, 0x26, 0x27)}, **{x: 0x2A for x in (0x2B, 0x2C, 0x2D)}, 0x35: 0x2C, 0x33: 0x32, 0x37: 0x36, 0x36: 0x38, 0x45: 0x47, 0x49: 0x4B, 0x46: 0x47, 0x4A: 0x4B, 0x0E: 0x0F, 0x12: 0x13, 0x01: 0x02}


def stray(text, lang):
    """Letters of another Indian script: a word the AI forgot to turn."""
    low = 0x900 if lang == "en" else int(LANGS[lang]["script"].split("-")[0], 16)
    return [c for c in text if 0x900 <= ord(c) <= 0xDFF and not low <= ord(c) <= low + 0x7F and c not in "।॥"]


def mend(text, lang):
    """Turn stray letters into this script. The Indian scripts follow one order, so the same letter has the same place in each. No AI."""
    if lang == "en" or not stray(text, lang):
        return text
    low, bad, out = int(LANGS[lang]["script"].split("-")[0], 16), set(stray(text, lang)), []
    for i, c in enumerate(text):
        at = ord(c) % 0x80
        if c not in bad or ord(c) >= 0xD80:  # Sinhala keeps another order
            out.append(c); continue
        while at in NEAR and not unicodedata.name(chr(low + at), ""):
            at = NEAR[at]
        new = chr(low + at)
        out.append("ம்" if lang == "ta" and at == 0x02 else new if unicodedata.name(new, "") else "")
        if lang in ("ta", "te", "kn", "ml") and 0x15 <= at <= 0x39 and not text[i + 1:i + 2].isalpha() and not unicodedata.category(text[i + 1:i + 2] or " ").startswith("M"):
            out.append(chr(low + 0x4D))  # the south writes a closed last letter with a mark
    return "".join(out)


def translate(ai, book, lang):
    """One question for each lane. Plain code checks that nothing is missing and the script is right."""
    language, texts, asked = LANGS[lang]["english"], [], set()
    for s in book["scenes"]:
        src = {str(i): w[k] for i, (w, k) in enumerate(strings(dict(scenes=[s])), 1)}

        spoken = re.compile("^(" + "|".join(re.escape(n) for k in s["tellers"] for n in (name(k, art=folk(s)), name(k, lang, folk(s)))) + r")\s*:\s*", re.I)  # "Ghosh babu: ..." would be read aloud

        def check(d):
            got = {k: str(d[k]).strip() if ":" in src[k] else spoken.sub("", str(d[k]).strip()) for k in src}
            bad = [k for k, t in got.items() if not t or not speaks(t, lang) and speaks(src[k], "hi")]
            if bad:
                raise director.Problem(f"these numbers are empty or not in {language} script: {', '.join(bad[:8])}")
            if respelt(src.values(), got.values(), lang):
                raise director.Problem(f"this is still Hindi, only spelt in other letters. Say it in real {language} words")
            far = [k for k, t in got.items() if any(unicodedata.category(c) == "Lo" and not 0x900 <= ord(c) <= 0xDFF for c in t)]
            if far and s["title"] not in asked:  # Burmese or Korean letters slip in now and then. Asked about once, never a reason to lose the book
                asked.add(s["title"])
                raise director.Problem(f"these numbers have letters from a foreign script: {', '.join(far[:8])}. Use only {language} letters")
            return list(got.values())
        ask = (f"You write funny neighbourhood gossip in {language}, the way people really talk at home, never bookish. You turn Hindi gossip into {language}.",
            f"""Put each numbered sentence into spoken {language}, in {language} script, people's names too. Everyday English words may stay in English, as people say them.
Every value must be real {language}: never copy the Hindi sentence, and never write Hindi words in {language} letters.{" \"Bablu phone lene gaya tha\" is Hindi, not English: write \"Bablu went to buy a phone\"." if lang == "en" else ""} Answer all {len(src)} numbers, written 1, 2, 3.
Keep every fact, number and name exactly the same. A joke should be funny in {language}, so change the wording if needed, but never what happened.
The two gossiping neighbours are: {', '.join(f"{name(k, art=folk(s))} = {name(k, lang, folk(s))}" for k in s['tellers'])}. Use these names.{f" They come from {CATALOG['styles'][s['style']]}: keep a light touch of that place in how they talk." if folk(s) else ""}
Keep every family word the same person: दादी is a grandmother and never a grandfather, चाचा is an uncle, भतीजा a nephew. Slang keeps its meaning, never word for word.
Nobody knows if the listener is a man or a woman, so do not show it.

{json.dumps(src, ensure_ascii=False, indent=0)}""", f'{{"1": "sentence 1 in {language}", "2": "sentence 2 in {language}", ...}}', check, dict(max_tokens=8000, temperature=0.4))
        try:
            texts += director.ask(ai, "translate", *ask[:4], **ask[4])
        except purse.Broke:
            raise
        except Exception as e:  # Sarvam's own model gave no good answer, or is resting: the director's model does this lane
            print(f"  translate: {director.MODEL} takes over ({type(e).__name__})")
            texts += director.ask(ai, "translate_backup", *ask[:4], **ask[4])
    texts = [mend(t, lang) for t in texts]
    new, first = fill(book, texts, lang), {}
    for old, s in zip(book["scenes"], new["scenes"]):
        if old.get("mohalla"):  # lanes of one mohalla were translated apart, but its name must stay the same
            s["mohalla"] = first.setdefault(old["mohalla"], s["mohalla"])
    return new
