"""Two aunties gossip about Nirmala, pages 10-15.

  uv run --env-file .env gossip_test.py script   write a new scene and its secret facts
  uv run --env-file .env gossip_test.py voice    record scene.json (skips lines already recorded)
  uv run --env-file .env gossip_test.py chat     listen, type to join in, get the diary at the end
  uv run --env-file .env gossip_test.py test     the same chat with ready-made answers
"""
import base64, difflib, json, os, random, re, subprocess, sys, threading, time
from pathlib import Path

from sarvamai import SarvamAI

DIR = Path(__file__).parent / "gossip_test"
CAP = 40.0  # credits in total, with everything else in this project. Listed prices leave out GST
LEDGER = DIR / "spend.json"
BOOK = (DIR / "nirmala_p10-15.txt").read_text()
VOICES = {
    "sharma": dict(speaker="ritu_hi_social_lively", pace=1.05),
    "verma": dict(speaker="suman_hi_companion", pace=0.92),
}
FILLERS = {
    "sharma": ["अरे रुको रुको, सोचने दो...", "हाय राम, ये तुमने क्या पूछ लिया!"],
    "verma": ["हम्म... याद करने दो बेटा...", "रुको, पहले चश्मा लगा लूँ..."],
}
PRICE = {  # credits per million tokens in and out, from Sarvam's pricing page
    "sarvam-105b": (10, 25), "deepseekv4.1-flash-1214": (14, 55),
    "glm5.3-flash": (13.5, 45), "gemma4": (35, 90), "glm5.3": (126, 390),
}
WRITER = os.environ.get("WRITER", "gemma4")
client = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"], timeout=90)


def spent():
    return sum(x["credits"] for x in json.loads(LEDGER.read_text())) if LEDGER.exists() else 0.0


def allow(worst):
    if spent() + worst > CAP:
        sys.exit(f"Stopped: {spent():.2f} credits used, next call could pass the {CAP} cap.")


def record(what, credits, secs):
    log = json.loads(LEDGER.read_text()) if LEDGER.exists() else []
    log.append(dict(what=what, credits=round(credits, 4), secs=round(secs, 2)))
    LEDGER.write_text(json.dumps(log, indent=1))


def ask(what, model, system, user, shape, max_tokens, effort=None, temperature=0.8):
    p_in, p_out = PRICE[model]
    user += "\n\nसिर्फ़ एक valid JSON दो, इसी आकार में, और कुछ नहीं:\n" + shape
    # A token is never shorter than a byte, so this is the most the call can cost.
    allow((len((system + user).encode()) * p_in + max_tokens * p_out) / 1e6)
    t = time.time()
    r = client.chat.completions_v2(
        model=model, max_tokens=max_tokens, temperature=temperature, **({"reasoning_effort": effort} if effort else {}),
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
    )
    record(f"{what} {model}", (r.usage.prompt_tokens * p_in + r.usage.completion_tokens * p_out) / 1e6, time.time() - t)
    text = r.choices[0].message.content or ""
    try:
        return json.loads(text[text.index("{"):text.rindex("}") + 1])
    except ValueError:
        (DIR / "bad_reply.txt").write_text(text)
        sys.exit(f"{what}: reply was not JSON ({r.choices[0].finish_reason}), saved to bad_reply.txt")


def say(who, text, path):
    allow(len(text) * 2 / 1000)
    t = time.time()
    r = client.text_to_speech.convert(
        text=text, language_code="hi-IN", model="bulbul:v4-flash",
        speech_sample_rate=24000, output_audio_codec="wav", temperature=0.9, **VOICES[who])
    raw = path.with_suffix(".raw.wav")
    raw.write_bytes(base64.b64decode("".join(r.audios)))
    record(f"voice {who}", len(text) * 2 / 1000, time.time() - t)
    left, right = (0.95, 0.3) if who == "sharma" else (0.3, 0.95)  # Sharma sits on the left, Verma on the right
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"pan=stereo|c0={left}*c0|c1={right}*c0", path], check=True)
    raw.unlink()
    return path


STYLE = """तुम एक हिंदी कॉमेडी लेखक हो। मोहल्ले की दो औरतें चबूतरे पर बैठकर पड़ोस के वकील साहब के घर की गपशप कर रही हैं।
- sharma: शर्मा आंटी, 45 साल। तेज़, नाटकीय, हर बात को breaking news बनाती हैं। खुद को सब पता है।
- verma: वर्मा दादी, 72 साल। धीमी, सूखा व्यंग्य, एक छोटी बात से सबकी हवा निकाल देती हैं। ऊँचा सुनती हैं।
भाषा: रोज़ बोली जाने वाली हिंदी, देवनागरी में। आम English शब्द Latin में (budget, manager, tension)। किताबी हिंदी नहीं।
हँसी कैसे आए: एक दूसरे की बात काटना, घर की छोटी चीज़ों से तुलना (घी, कुकर, दूधवाला), अपनी शेखी मारकर फँस जाना। चुटकुले सुनाना नहीं।
हर बात एक या दो छोटे वाक्य की। किसी लड़की की उम्र, शरीर या शादी के लायक होने पर मज़ाक नहीं। गाली नहीं।"""


EXAMPLE = """टोन का नमूना (दूसरी कहानी, इसकी लाइनें दोबारा मत लिखना):
sharma: सुना? गुप्ता जी ने gym join किया है!
verma: कौन सा जिन?
sharma: Gym दादी, gym! पूरे साल की fees भर दी।
verma: अच्छा। और गए कितने दिन?
sharma: ...एक। पर photo बारह डाली हैं।
verma: तो photo ही पतली हो जाएगी।"""


def words(t):
    return re.sub(r"[^\u0900-\u097F ]+", " ", t.replace("़", "")).split()


def find_page(quote):
    """Find the printed page a quote is really on. The model's own page numbers are not trusted."""
    q, best = words(quote), (0, None)
    if len(q) < 4:
        return None
    for m in re.finditer(r"\[पेज (\d+)\](.*?)(?=\[पेज|\Z)", BOOK, re.S):
        w = words(m[2])
        for i in range(max(1, len(w) - len(q) + 1)):
            score = difflib.SequenceMatcher(None, q, w[i:i + len(q)]).ratio()
            best = max(best, (score, int(m[1])), key=lambda x: x[0])
    return best[1] if best[0] >= 0.8 else None


def make_script():
    raw = ask("facts", WRITER, "तुम किताब ध्यान से पढ़कर उसकी बातें अपने शब्दों में बताते हो। जो लिखा नहीं, वह नहीं जोड़ते। किसने कहा और किसके बारे में कहा, इसमें गलती नहीं करते।",
        BOOK + """

7 तथ्य चुनो जिन पर मोहल्ला सबसे ज़्यादा बातें करेगा: खर्च का झगड़ा, घी पर बहस, कामचोर रिश्तेदार, बारातियों के नखरे, किसने किसे क्या सुनाया।
fact: आज की आसान बोलचाल में एक वाक्य। किताब का वाक्य copy मत करो।
quote: सबूत के लिए किताब से 6 से 12 लगातार शब्द हूबहू।
rumour: वही बात गलत रूप में, जैसे पड़ोसन ने उल्टा सुन लिया हो। सुनने में सच लगे, पर fact के साथ सच न हो सके। "अफ़वाह" शब्द मत लिखो।""",
        '{"facts": [{"fact": "...", "quote": "...", "rumour": "..."}]}', 8000, temperature=0.3)["facts"]
    facts = []
    for f in raw:
        f["page"] = find_page(f["quote"])
        print("  kept" if f["page"] else "  DROPPED, quote not found", f["page"], f["fact"], "| rumour:", f["rumour"])
        if f["page"]:
            facts.append(dict(id=len(facts) + 1, **f))
    lies = set(random.sample([f["id"] for f in facts], 2))
    told = [dict(id=f["id"], baat=f["rumour"] if f["id"] in lies else f["fact"]) for f in facts]
    lines = ask("scene", WRITER, STYLE + "\n\n" + EXAMPLE,
        "वकील साहब (उदयभानु) की बेटी की शादी है। बीवी का नाम कल्याणी है। मोहल्ले तक पहुँची बातें:\n" + json.dumps(told, ensure_ascii=False) + f"""

14 संवाद की गपशप लिखो।
1. पहले 3 संवादों में साफ़ हो जाए कि किसके घर शादी है और खर्च पर मियाँ बीवी में ठनी है।
2. ऊपर की बातें रट कर मत सुनाओ। औरतें अपनी राय, ताने और अपने घर के किस्से मिलाकर बताएँ।
3. कुल 5 बातें आएँ, जिनमें {sorted(lies)} ज़रूर हों, और उनका मतलब बिल्कुल न बदले। जिस संवाद में कोई बात आए, baat_id में उसका id दो, वरना 0।
4. एक मज़ाक शुरू में बोओ और आख़िर में नए मोड़ के साथ वापस लाओ।
5. कुछ संवाद सिर्फ़ दो या तीन शब्द के हों। कोई संवाद 25 शब्द से लंबा न हो।
6. आख़िरी संवाद बीच में रुके, ताकि आगे सुनने का मन करे।""",
        '{"lines": [{"who": "sharma या verma", "text": "...", "baat_id": 0}]}', 8000, temperature=0.9)["lines"]
    for l in lines:
        l["lie"] = l["baat_id"] in lies
        print(f"{l['who']}{' [LIE]' if l['lie'] else ''}{' (' + str(l['baat_id']) + ')' if l['baat_id'] else ''}: {l['text']}")
    (DIR / f"scene_{WRITER}.json").write_text(json.dumps(dict(facts=facts, lies=sorted(lies), lines=lines), ensure_ascii=False, indent=1))


def make_voices():
    scene = json.loads((DIR / "scene.json").read_text())
    for i, l in enumerate(scene["lines"]):
        if not (DIR / f"line_{i:02}.wav").exists():
            say(l["who"], l["text"], DIR / f"line_{i:02}.wav")
    for who, texts in FILLERS.items():
        for i, text in enumerate(texts):
            if not (DIR / f"think_{who}_{i}.wav").exists():
                say(who, text, DIR / f"think_{who}_{i}.wav")


def reply(scene, who, heard, user, model=os.environ.get("TALKER", "gemma4")):
    """One aunty answers. She believes the rumours, and never says she might be wrong unless the user corrects her."""
    known = [f["rumour"] if f["id"] in scene["lies"] else f["fact"] for f in scene["facts"]]
    return ask("reply", model, STYLE + "\n\n" + EXAMPLE,
        "वकील साहब के घर बेटी की शादी है। दोनों औरतें इतना ही जानती और मानती हैं:\n" + json.dumps(known, ensure_ascii=False)
        + "\n\nअब तक की बातचीत:\n" + "\n".join(heard) + f"\nपास खड़ा पड़ोसी (user): {user}" + """

सिर्फ़ {WHO} user को सीधे जवाब दे।
- ज़्यादा से ज़्यादा 2 छोटे वाक्य, कुल 25 शब्द। पहले user की बात पर असली प्रतिक्रिया, फिर ताना या उल्टा सवाल।
- ऊपर की बातों से बाहर घर की कोई नई घटना मत गढ़ो। नहीं पता तो मज़ेदार तरीके से टाल दो।
- user अदब से, वजह देकर गलती सुधारे तो नखरे से ही सही, मान लो। बदतमीज़ी करे तो रूठ जाओ।
- user लड़का है या लड़की, पता नहीं, इसलिए उसे "बेटा" कहो।""".replace("{WHO}", who),
        '{"text": "..."}', 300)["text"]


def diary(scene, talk):
    """The secret notes. True and false come from the saved facts; the model only judges what the user said."""
    told = [scene["facts"][l["baat_id"] - 1] | {"lie": l["lie"]} for l in scene["lines"] if l["baat_id"]]
    lies = [dict(id=f["id"], sach=f["fact"], jhooth=f["rumour"]) for f in told if f["lie"]]
    said = [t for t in talk if t.startswith("user:")]
    judged = ask("diary", "gemma4", "तुम सिर्फ़ user की बातें जाँचते हो। सख़्त रहो: सवाल पूछना गलती पकड़ना नहीं है।",
        "झूठी बातें:\n" + json.dumps(lies, ensure_ascii=False) + "\n\nuser ने कहा:\n" + "\n".join(said)
        + "\n\ncaught: उन झूठी बातों के id जिन्हें user ने गलत बताया और सही बात भी कही। note: user ने कैसे बात की, एक गर्मजोश छोटा वाक्य, 'तुमने' से शुरू।",
        '{"caught": [1], "note": "..."}', 300, temperature=0.1) if said else dict(caught=[], note="")
    print("\n===== गुप्त डायरी =====")
    for f in told:
        if f["lie"]:
            print(f"झूठ {'(तुमने पकड़ा!)' if f['id'] in judged['caught'] else '(निकल गया)'}: {f['rumour']}")
            print(f"     असल में: {f['fact']}  सच जानना है? पेज {f['page']} पढ़ो।")
        else:
            print(f"सच : {f['fact']}  (पेज {f['page']})")
    print(judged["note"] or "तुमने चुपचाप सब सुना। किसकी बात सही लगी?")


def chat(script=None):
    """Plays the scene. Press Enter to keep listening, or type to join in. `script` answers for a test run."""
    scene, talk, tape = json.loads((DIR / "scene.json").read_text()), [], []

    def play(path, label=""):
        tape.append(str(path))
        print(label)
        if script is None:
            subprocess.run(["afplay", str(path)])

    for i, l in enumerate(scene["lines"]):
        play(DIR / f"line_{i:02}.wav", f"{l['who']}: {l['text']}")
        talk.append(f"{l['who']}: {l['text']}")
        if i not in scene.get("pauses", [5, 9, 12]):  # only after a punchline, never in the middle of a joke
            continue
        user = input("   [Enter = सुनते रहो, या लिखो] ").strip() if script is None else script.get(i, "")
        if not user:
            continue
        print("user:", user)
        tape.append("USER " + user)
        start, box = time.time(), {}
        who = "verma" if "दादी" in user else "sharma" if "आंटी" in user else l["who"]

        def work():
            box["text"] = reply(scene, who, talk, user)
            box["at_text"] = time.time() - start
            say(who, box["text"], DIR / f"reply_{i:02}.wav")
            box["at_voice"] = time.time() - start

        job = threading.Thread(target=work)
        job.start()
        play(DIR / f"think_{who}_{i % 2}.wav", f"   ({who} सोच रही हैं...)")
        job.join()
        if "at_voice" not in box:
            sys.exit("No reply, see the message above.")
        play(DIR / f"reply_{i:02}.wav", f"{who}: {box['text']}   [words {box['at_text']:.1f}s, voice ready {box['at_voice']:.1f}s]")
        tape.append(f"WAIT {box['at_voice']:.2f}")
        talk += [f"user: {user}", f"{who}: {box['text']}"]
    diary(scene, talk)
    (DIR / "tape.json").write_text(json.dumps(tape, ensure_ascii=False, indent=1))


TEST_TALK = {  # one question, one polite correction, then silence
    5: "दादी, आपके यहाँ का पनीर छोड़िए! कल्याणी भाभी कितने में शादी निपटाना चाहती थीं?",
    9: "आंटी, मिलावट वाली बात सही नहीं है। घी पर तो बस घर के लोगों की बहस हुई थी, किसी ने कहा हीक आती है।",
}

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "chat"
    {"script": make_script, "voice": make_voices, "chat": chat, "test": lambda: chat(TEST_TALK)}[mode]()
    print(f"-- {spent():.2f} of {CAP} credits used")
