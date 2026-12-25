# Kitaab Society

**Your book becomes a neighbourhood that gossips about it.**

Pick a short book, and each chapter becomes a *mohalla* where aunties and dadis talk about what happened. Listen quietly, or speak up and they answer you. Some of what they say is wrong. A secret diary keeps track of what was *sach* and what was *jhooth*, then sends you to the real page: "Sach jaanna hai? Page 11 padho."

> **Sharma aunty:** "Pet kharab hoga toh vakeel sahab hi case ladenge!"
>
> **Verma dadi:** "Apni fees kaat lenge."

🎧 [Listen to the first test scene](gossip_test/aunties_test.mp3) (99 seconds, best with headphones). The robotic voice is a stand-in for the user.

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), for people who want to read more books, or learn a skill from one.

## Status

| Part | State |
| --- | --- |
| Website (`index.html`, `app.js`, `app.css`) | Playable, with one story (*Nirmala*) and one skill book (*EMI ka sach*). Both are fully recorded, so they run with no AI calls |
| Server (`server.py`, `talk.py`): spoken and typed talk, your own book, skill practice | Built. The recorded gossip opens each lane; once you speak, both neighbours answer you live and carry on from what you said. Go quiet and the recorded gossip continues. One exchange costs about 0.45 credits |
| Director (`director.py`): turns a short book into gossip scenes | Made the *EMI ka sach* lane live with Gemma 4. We then corrected one truth card, one line and the practice by hand |
| Your own PDF (`pdf.js`) and the crew that plans its lanes | Built and tested with a pretend AI, not yet with the real one |
| Art library (`library/`, `library.html`): 34 people, 20 actions, 30 places, 60 things, 30 held items and 20 moods in 5 styles | Drawn. Each person has a persona and a Sarvam voice picked by name, not listened to yet |
| Spending (`purse.py`) | No limit on the total. Every call reserves its worst cost first, and one day or one book cannot pass its own safety limit. Past the day's limit, live talk rests until tomorrow and saved books keep playing |

The first scene covers pages 10–15 of *Nirmala*. We corrected two facts and chose the pauses by hand. The director is meant to make that automatic for any book.

## Sarvam products used so far

- **Token Factory:** Gemma 4 writes the gossip and the live replies.
- **Bulbul v4 Flash:** gives each aunty a voice.
- **Saaras v4:** turns what you say into text for the mic, and was used to check that the recorded speech is clear.
- **Document AI (Parse):** reads scanned PDF pages, in all 11 languages, when you bring your own book.

## Try it

**The website:** this needs only Python, no key. The recorded book plays in full; live talk and new books stay off.

```bash
python3 server.py       # then open http://localhost:8130
```

**Everything, with a pretend AI:** talk to the aunties, bring a book and try skill practice without a key or credits. The answers are canned.

```bash
python3 test_server.py --serve    # then open http://localhost:8131
```

**Live:** put your Sarvam key in `.env` (steps below), then start the server with it. It keeps its own costs down:

- Voices are made four lines at a time, only when somebody reaches them, and kept for the next listener.
- A new book costs about 1 credit per lane before anyone listens, and never more than `KITAAB_BOOK` (8).
- One day never costs more than `KITAAB_DAILY` (30). New books leave `KITAAB_KEEP` (5) of those for live talk.
- Set `KITAAB_CAP` if you also want a limit on the total.

```bash
uv run --env-file .env server.py
```

The mic works on `localhost` or over HTTPS.

**Online:** [HOSTING.md](HOSTING.md) has the steps for Fly.io, the judge link and how to switch everything off.

**The art library:** open `library.html` to see every drawing and persona, or `stage.html` to watch the first scene staged with it. Neither needs a key.

**The director:** `--plan` shows the likely cost and calls nothing. Remove it to make the scenes, which needs a key and spends credits.

```bash
python3 test_director.py    # no key, no credits
python3 test_server.py      # no key, no credits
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

The script adds up what it spends.

To rebuild the first book from its recorded scene, run `python3 build_page.py` and then `python3 first_book.py`. They make no Sarvam calls.

To make another book and put it on the shelf (about 3 credits):

```bash
uv run --env-file .env director.py books/emi-ka-sach/source.txt --title "EMI ka sach" --slug emi-ka-sach --kind skill
uv run --env-file .env add_book.py emi-ka-sach --by "Kitaab Society"
```

## Credits

- *EMI ka sach* is a short chapter written for this project with AI help. It teaches general money sense and is not financial advice.
- *Nirmala* is by Premchand. The text comes from [Hindi Wikisource](https://hi.wikisource.org/wiki/निर्मला), which marks it as public domain in India.
- The art is drawn in code and inspired by Kaavad (Rajasthan), Madhubani (Bihar), Kalighat (Kolkata), Gond (Madhya Pradesh), Cheriyal (Telangana), and Mughal and Awadh court painting. Thank you to the artist communities who keep these traditions alive.

## From a PDF to a neighbourhood

Choose a PDF and pick up to 30 pages. The phone reads the file itself, and only the text of those pages is sent. Many Hindi PDFs lose letters when their text is copied, and old books are scans, so such pages are read as pictures instead (OCR). When live talk is on, a picture of each chosen page goes to Sarvam's Document AI (0.5 credits a page; it always leaves enough credits for the book itself). Otherwise, or if Document AI fails, the phone reads them with Tesseract (free, a few minutes). Then a crew takes over:

| Who | What they do |
| --- | --- |
| Producer | Splits the pages into mohallas and up to 4 lanes, gives each mohalla its own art style, and picks two neighbours who will clash. One of them talks in slang. Also works out the full names of people the book cuts short (भाल०) or a scan misread (मुवन) |
| Director | Reads each lane's pages, writes the gossip and stages the pictures |
| Fact checker | Proves every fact on its page. Later checks the finished gossip: the lies must sound true, and events nobody planted are taken out |
| Witness | Asks of each neighbour: would you say it like that, and how do you know? Rewrites up to 4 weak lines, never the ones with news |

Five of the 34 neighbours have slang: Riya and Bunty (Gen Z), Kartik (office Gen Z), Priya (reels) and Nandu (Bombay tapori). An elder next to them gets it wrong. A lane that fails its checks is left out, and the rest of the book still opens.

PDF reading uses [PDF.js](https://mozilla.github.io/pdf.js/) and [Tesseract.js](https://tesseract.projectnaptha.com/), loaded from jsDelivr only when someone opens a PDF.

## Languages

The whole site works in 11 languages: Hindi, English, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi and Odia. These are all the languages Sarvam's Bulbul can speak.

- `lang/ui.json` lists every sentence on the page. `lang/xx.json` has the same sentences in each language, Hindi included, and the neighbours' names.
- `books/*/story_xx.json` is a whole book in another language. The real page is never translated, so readers always see the book's own words.
- `tongue.py` picks a voice for each language, refuses answers in the wrong script, and translates new books.
- Live talk listens, answers and speaks in the language you picked. The saved books have recorded voices in Hindi only; in other languages the voices are made when the first person listens. To record them ahead of time:

```bash
python3 add_book.py nirmala --lang ta --opening --cost
```

Leave out `--cost` (and add the key with `uv run --env-file .env`) to record them.
