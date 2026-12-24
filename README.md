# Kitaab Society

**Your book becomes a neighbourhood that gossips about it.**

Pick a short book, and each chapter becomes a *mohalla* where aunties and dadis talk about what happened. Listen quietly, or speak up and they answer you. Some of what they say is wrong. A secret diary keeps track of what was *sach* and what was *jhooth*, then sends you to the real page: "Sach jaanna hai? Page 11 padho."

> **Sharma aunty:** "Pet kharab hoga toh vakeel sahab hi case ladenge!"
>
> **Verma dadi:** "Apni fees kaat lenge."

🎧 [Listen to the first test scene](gossip_test/aunties_test.mp3) (99 seconds, best with headphones). The robotic voice is a stand-in for the user.

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), in the "Read More Books" track.

## Status: early build

| Part | State |
| --- | --- |
| Painted society map (`art-map.html`) | Playable. Its gossip lines are handwritten |
| AI gossip, voices, typed replies and diary (`gossip_test.py`) | Works in the terminal, for one scene |
| First web page (`index.html`): art, voices, tap-to-talk and diary | Playable, for one scene. Every voice and reply is recorded, so it makes no AI calls |
| Art library (`library/`, `library.html`): 34 people, 20 actions, 30 places, 60 things, 30 held items and 20 moods in 5 styles | Drawn. Each person has a persona and a Sarvam voice picked by name, not listened to yet |
| Director (`director.py`): turns a short book into gossip scenes using the library | Passes its tests with stand-in AI answers. Not run on a real book with live AI yet |
| Live replies on the website | Not built yet |
| Mic, book uploads | Not built yet |

The first scene covers pages 10–15 of *Nirmala*. We corrected two facts and chose the pauses by hand. The director is meant to make that automatic for any book.

## Sarvam products used so far

- **Token Factory:** Gemma 4 writes the gossip and the live replies.
- **Bulbul v4 Flash:** gives each aunty a voice.
- **Saaras v4:** used once to check that the recorded speech is clear. It will power the mic.

## Try it

**The first scene:** open `index.html` in a browser, with sound on. It needs no key.

**The map:** open `art-map.html` in a browser. It needs no key.

**The art library:** open `library.html` to see every drawing and persona, or `stage.html` to watch the first scene staged with it. Neither needs a key.

**The director:** `--plan` shows the likely cost and calls nothing. Remove it to make the scenes, which needs a key and spends credits.

```bash
python3 test_director.py    # no key, no credits
python3 director.py gossip_test/nirmala_p10-15.txt --title Nirmala --plan
```

**The aunties:** you need [uv](https://docs.astral.sh/uv/), [ffmpeg](https://ffmpeg.org/) and a Sarvam API key. Playback uses `afplay`, so this test runs on a Mac.

```bash
cp .env.example .env    # then put your key in .env
uv venv
uv pip install -r requirements.txt
uv run --env-file .env gossip_test.py voice   # records the scene, about 2 credits
uv run --env-file .env gossip_test.py chat    # press Enter to listen, or type to join in
```

The script adds up what it spends and stops before 8 credits.

To rebuild the page's audio and text from a recorded scene, run `python3 build_page.py`. It makes no Sarvam calls.

## Credits

- *Nirmala* is by Premchand. The text comes from [Hindi Wikisource](https://hi.wikisource.org/wiki/निर्मला), which marks it as public domain in India.
- The art is drawn in code and inspired by Kaavad (Rajasthan), Madhubani (Bihar), Kalighat (Kolkata), Gond (Madhya Pradesh), Cheriyal (Telangana), and Mughal and Awadh court painting. Thank you to the artist communities who keep these traditions alive.
