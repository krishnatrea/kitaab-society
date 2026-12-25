"""The same gossip in another language: names, a check that the script is right, and the translator.

lang/ui.json    every sentence on the page, as the code writes it -> English
lang/xx.json    {ui, names}: the same sentences, and what the neighbours are called, in language xx
story_xx.json   a whole book in language xx, next to its Hindi story.json. The real page is never translated
"""
import copy, json, unicodedata
from functools import lru_cache

import director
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


def translate(ai, book, lang):
    """One question for each lane. Plain code checks that nothing is missing and the script is right."""
    language, texts = LANGS[lang]["english"], []
    for s in book["scenes"]:
        src = {str(i): w[k] for i, (w, k) in enumerate(strings(dict(scenes=[s])), 1)}

        def check(d):
            got = {k: str(d[k]).strip() for k in src}
            bad = [k for k, t in got.items() if not t or not speaks(t, lang) and speaks(src[k], "hi")]
            if bad:
                raise director.Problem(f"these numbers are empty or not in {language} script: {', '.join(bad[:8])}")
            return list(got.values())
        texts += director.ask(ai, "translate", f"You write funny neighbourhood gossip in {language}, the way people really talk at home, never bookish. You turn Hindi gossip into {language}.",
            f"""Put each numbered sentence into spoken {language}, in {language} script. Everyday English words may stay in English, as people say them.
Keep every fact, number and name exactly the same. A joke should be funny in {language}, so change the wording if needed, but never what happened.
The two gossiping neighbours are: {', '.join(f"{name(k, art=folk(s))} = {name(k, lang, folk(s))}" for k in s['tellers'])}. Use these names.{f" They come from {CATALOG['styles'][s['style']]}: keep a light touch of that place in how they talk." if folk(s) else ""}
Nobody knows if the listener is a man or a woman, so do not show it.

{json.dumps(src, ensure_ascii=False, indent=0)}""", '{"1": "...", "2": "..."}', check, max_tokens=8000, temperature=0.4)
    new, first = fill(book, texts, lang), {}
    for old, s in zip(book["scenes"], new["scenes"]):
        if old.get("mohalla"):  # lanes of one mohalla were translated apart, but its name must stay the same
            s["mohalla"] = first.setdefault(old["mohalla"], s["mohalla"])
    return new
