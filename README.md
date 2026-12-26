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
| Website (`index.html`, `app.js`, `app.css`) | Playable, with 23 books on the shelf: 11 stories by 11 authors and 12 skill books, each in 11 languages. *Nirmala*, *EMI ka sach* and *UPI ka sach* are fully recorded in Hindi. The other 20 get their voices when somebody first listens, and show captions until then |
| Server (`server.py`, `talk.py`): spoken and typed talk, your own book, skill practice | Built. The recorded gossip opens each lane; once you speak, both neighbours answer you live and carry on from what you said. Go quiet and the recorded gossip continues. One exchange costs about 0.45 credits |
| Director (`director.py`): turns a short book into gossip scenes | Gemma 4 wrote the gossip of every book on the shelf. In a skill book a lie is only ever about something silly that somebody did, never about a rule |
| Your own PDF (`pdf.js`) and the crew that plans its lanes | Built. It shows which pages were read, and proof on a picture of the real page |
| Everyday skill: a photo of a bill, a rent agreement or a notice becomes a lane | Built, and tried with the real AI on a sample electricity bill |
| Art library (`library/`, `library.html`): 34 people, 20 actions, 30 places, 60 things, 30 held items and 20 moods in 6 styles | Drawn. Each person has a persona and a Sarvam voice picked by name, not listened to yet |
| Spending (`purse.py`) | No limit on the total. Every call reserves its worst cost first, and one day or one book cannot pass its own safety limit. Past the day's limit, live talk rests until tomorrow and saved books keep playing |

The first scene covers pages 10–15 of *Nirmala*. We corrected two facts and chose the pauses by hand. The director is meant to make that automatic for any book.

## Sarvam products used so far

- **Token Factory:** Gemma 4 writes the gossip and the live replies. Sarvam 105B Conversations, Sarvam's own model, translates new books; Gemma 4 takes over a lane it cannot do.
- **Bulbul v4 Flash:** gives each aunty a voice.
- **Saaras v4:** turns what you say into text for the mic, and was used to check that the recorded speech is clear.
- **Document AI (Parse):** reads scanned PDF pages and photos of papers, in all 11 languages. Its boxes show where on the page each proof is.

## Try it

**The website:** this needs only Python, no key. The three recorded books play in full, the others play as captions; live talk and new books stay off.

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
- One day never costs more than `KITAAB_DAILY` (30 by default, 300 on the live site; `inf` means no limit). New books leave `KITAAB_KEEP` (5) of those for live talk.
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

To rebuild the first book from its recorded scene, run `python3 build_page.py` and then `python3 first_book.py`. They make no Sarvam calls. This gives the first version: the one on the shelf has since got its Mithila names, a few new lines and their voices, and `first_book.py` would undo that.

To make another book and put it on the shelf (about 3 credits):

```bash
uv run --env-file .env director.py books/emi-ka-sach/source.txt --title "EMI ka sach" --slug emi-ka-sach --kind skill
uv run --env-file .env add_book.py emi-ka-sach --by "Kitaab Society"
```

## Credits

- The twelve skill books were written for this project by Gemma 4, on Sarvam's API, from a short list of rules that we gave it: *EMI ka sach*, *UPI ka sach*, *The truth about GenZ slang*, *The truth about the electricity bill*, *The truth about fake jobs*, *How to beat a stain*, *Cooking for the first time*, *The truth about medicine labels*, *Getting ready for an interview*, *The truth about bargaining*, *When someone gets hurt*, *Your rights as a buyer*. They teach everyday sense and are not medical, legal or financial advice.
- *Nirmala* is by Premchand. The text comes from [Hindi Wikisource](https://hi.wikisource.org/wiki/निर्मला), which marks it as public domain in India.
- Ten more stories, each by a different author and painted in an art from one region. The pages come from Hindi, Bengali and Telugu Wikisource. All ten authors died more than 60 years ago, which is the usual term in India:

| Story | Author (died) | Art |
|---|---|---|
| [A Basketful of Earth](https://hi.wikisource.org/wiki/माधवराव_सप्रे_की_कहानियाँ) | Madhavrao Sapre (1926) | Gond |
| [Kadamba Flowers](https://hi.wikisource.org/wiki/बिखरे_मोती/कदम्ब_के_फूल) | Subhadra Kumari Chauhan (1948) | Gond |
| [The Dashing Rajputs](https://hi.wikisource.org/wiki/कहानी_खत्म_हो_गई/आंके-बांके_राजपूत) | Acharya Chatursen (1960) | Phad |
| [Billesur, the Goat Keeper](https://hi.wikisource.org/wiki/बिल्लेसुर_बकरिहा/२) | Suryakant Tripathi Nirala (1961) | Court style |
| [The Lawless City](https://hi.wikisource.org/wiki/भारतेंदु-नाटकावली/८–अंधेर_नगरी_(चौथा_अंक)) | Bhartendu Harishchandra (1885) | Court style |
| [The Moustache](https://hi.wikisource.org/wiki/रक्षा_बंधन/२३—मूंछें) | Vishwambharnath Sharma Kaushik (1945) | Court style |
| [The Children of Chandrakanta](https://hi.wikisource.org/wiki/चन्द्रकान्ता_सन्तति_5/20.4) | Devaki Nandan Khatri (1913) | Madhubani |
| [A Ruby in Rags](https://hi.wikisource.org/wiki/जयशंकर_प्रसाद_की_श्रेष्ठ_कहानियां/गुदड़ी_में_लाल) | Jaishankar Prasad (1937) | Madhubani |
| [Kabuliwala](https://bn.wikisource.org/wiki/গল্পগুচ্ছ_(প্রথম_খণ্ড)/কাবুলিওয়ালা) | Rabindranath Tagore (1941) | Kalighat |
| [Diddubatu: The Reform](https://te.wikisource.org/wiki/దిద్దుబాటు) | Gurajada Apparao (1915) | Cheriyal |

- *Kabuliwala* (Bengali) and *Diddubatu* (Telugu) were turned into Hindi by Sarvam, and we then checked them against the original page by page. The original text sits beside each book as `original_bn.txt` and `original_te.txt`, and the site says so on the page.
- The gossip and its lies were written by Gemma 4, and every book was translated by Sarvam 105B Conversations, with Gemma 4 as backup (`story_<language>.json` beside each book). Plain code checked that every quote is really on its page. The code and the prompts were written with the help of Claude.
- The art is drawn in code. It is inspired by living traditions and does not copy any real painting. Thank you to the artist communities who keep them alive. The site credits the style of every lane and links to these sources:

| In the site | Tradition | Read more |
|---|---|---|
| Doors and the secret diary | Kaavad, Bassi, Rajasthan | [Sahapedia](https://www.rajasthanroyals.com/foundation/sahapedia/articles/the-evolving-storyline-of-rajasthans-kaavad), [Dastkari Haat Samiti](https://artsandculture.google.com/story/vQURJaBq1nucIQ) |
| `madhubani` | Madhubani (Mithila), Bihar | [IBEF](https://www.ibef.org/experience-india/products/madhubani-paintings) |
| `kalighat` | Kalighat, Kolkata | [V&A](https://www.vam.ac.uk/articles/kalighat-painting) |
| `gond` | Gond, Madhya Pradesh | [Dastkari Haat Samiti](https://artsandculture.google.com/story/qQXB3W6Bvy1rIQ) |
| `cheriyal` | Cheriyal scrolls, Telangana | [Incredible India](https://incredibleindia.gov.in/en/telangana/cheriyal-paintings) |
| `darbari` | Mughal and Awadh court painting | [V&A](https://www.vam.ac.uk/articles/the-arts-of-the-mughal-empire), [LACMA](https://collections.lacma.org/object/30039) |
| `phad` | Phad, Shahpura and Bhilwara, Rajasthan | [Impart, MAP Academy](https://imp-art.org/articles/phad-painting/) |

## The front gate

A first visit opens on one big painted gate (`#/shuru`, or tap the name on any page). Behind it, two neighbours say two real lines of *Nirmala*. Below it the page tells what we make, how it works, the six art styles and what we hope to build next. Anyone who has been here before goes straight to their books, and a shared link always opens its own book.

## The library

`#/library` keeps everything in one place: a shelf of stories, a shelf of skills, the books you made or opened, the six arts on a gallery wall (each linked to its sources and to the books painted in it), and the grand Kaavad: one carved door at a time, with a wall that keeps each of the 30 surprises you have found, here or in a lane. Books stand in arched wall niches on a carved plank, under a string of marigolds, and a cover is painted in the art of its lane. Books that people bring are never listed for others; they are seen only by somebody who has the link.

Each art has a page of its own (`#/kala/gond`, for example) with where it comes from, its colours and border, and all 194 drawings in that style: 34 characters, 20 actions, 30 places, 60 things, 30 objects to hold and 20 moods.

## Neighbours from where the art comes from

Every art has its own 34 people (`folk` in `library/catalog.js`): Khiroda thakuma in Kalighat, Venkat Rao garu in Cheriyal, Phulwati bai in Gond, Janki maiya in Madhubani, Mirza sahab in the court style, Bhopa baba in Phad. The shelf books and all new lanes use these names and a light touch of how that place talks. In Hindi, Kalighat and Cheriyal also get Bengali and Telugu voices, so the accent is real. Sarvam has no voices for Mithila, the Gond villages or Awadh, so there the words carry it. Books made before this keep their old names, because their voices already say them. Names in the other scripts are spelled from the Hindi by code, except Bengali names in Kalighat and Telugu names in Cheriyal, which are written by hand.

A new book asks one thing first: which language the mohalla should speak. It is made only in that language, and a friend reading in another one gets a button to hear it in its own.

## Nothing false stays with you

Leave a lane before its diary and a small note tells you which lines were lies. A day after a lane, a neighbour asks: "Remember what Baba said?" You say true, lie, or don't remember. What you got right comes back after 3 days and then 7, what you forgot comes back the next day. It is kept on your phone only and makes no AI call.

## Thirty doors, thirty surprises

A Kaavad is a storytelling shrine with doors behind doors, and so is every lane here. Six paintings (elephants, peacocks, a sun with a moustache, trains, a haveli, a tree of birds) in five colour sets make 30 doors, no two alike. Before you go in, a neighbour leans out of a little window and gives you a taste of the gossip. When the outer doors open, a surprise bursts out, a different one for each of the 30. The inner doors are painted with the people of that lane. Catch every lie without doubting the truth, and the door turns to gold. All of it is drawn in code.

## From a PDF to a neighbourhood

Choose a PDF and pick up to 30 pages. The phone reads the file itself, and only the text of those pages is sent. Many Hindi PDFs lose letters when their text is copied, and old books are scans, so such pages are read as pictures instead (OCR). When live talk is on, a picture of each chosen page goes to Sarvam's Document AI (0.5 credits a page; it always leaves enough credits for the book itself). Otherwise, or if Document AI fails, the phone reads them with Tesseract (free, a few minutes).

**You see what was read.** Every page gets a mark: read, read but unclear, blank, no words found, or did not open. Tap a page to compare its picture with the words we got, and read only the missed pages again. A file with a password, a damaged file, an empty file, or a file that is not really a PDF each gets its own message.

**Proof on the real page.** When you check a fact, you see a picture of that page with the words marked. These pictures stay in the browser that made the book. A friend who opens your link sees the same page as text.

**Next pages, when you want them.** A book starts with up to 30 pages. At the end, whoever brought it can read the next pages, and the new lanes join the same book. The crew is told who the people are and what happened before. The PDF waits in that browser and is never uploaded; on another phone you choose the same file again.

**Your shelf.** The browser that makes a book holds a secret key, and the server keeps only its hash. That key is needed to add pages or to delete a book, and the server checks it each time. "Mera shelf" gives two links: one for friends, who can listen but change nothing and never see papers from home, and a private one for your own second phone. Deleting removes the lanes, the page text and the voices from the site, for everybody.

**A paper from home.** "Kaam ki baat" takes photos or a PDF of something from daily life. It needs only 100 words and always ends with practice. Phone, account and card numbers, and names and addresses with a label, are masked before the gossip is written. The photo itself does go to Document AI, so the page asks you to cover private details first.

Then a crew takes over:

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
- `tongue.py` picks a voice for each language and translates new books. It refuses answers in the wrong script, and Hindi that is only spelt in another script.
- Live talk listens, answers and speaks in the language you picked. The saved books have recorded voices in Hindi only; in other languages the voices are made when the first person listens. To record them ahead of time:

```bash
python3 add_book.py nirmala --lang ta --opening --cost
```

Leave out `--cost` (and add the key with `uv run --env-file .env`) to record them.
