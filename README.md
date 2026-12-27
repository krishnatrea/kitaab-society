# Kitaab Society

**Your book becomes a neighbourhood that gossips about it. Some of the gossip is false. Can you catch it?**

### [▶ Try it live](https://kitaab-society.fly.dev) · [🎬 Watch the demo (2:31)](https://github.com/krishnatrea/kitaab-society/releases/download/checkpoint-2/kitaab-society-demo.mp4) · [🎙 Hear a live reply (0:16)](https://github.com/krishnatrea/kitaab-society/releases/download/checkpoint-2/checkpoint2-live-reply.mp4)

No account and nothing to install. Works on a phone or a computer, in 11 languages. Best with sound.

[![The front gate of Kitaab Society: a painted door with a moustached sun, beside a street of small houses](docs/front.jpg)](https://kitaab-society.fly.dev)

Starting a book feels hard, and most of what we read is soon forgotten. But everybody leans in for gossip. So each part of a book becomes a lane where two neighbours talk about what happened. To know who is lying, you have to open the real page.

Built for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon), track **Read More Books**, by Prashant & Harshit.

## How it works

| 1. Listen, and doubt | 2. Open the diary | 3. See the proof |
| --- | --- | --- |
| ![Two neighbours gossip on either side of a Madhubani painting, with a button to doubt the line](docs/gossip.jpg) | ![The secret diary marks each line as a lie or true](docs/diary.jpg) | ![The real page of Nirmala with the proof highlighted](docs/proof.jpg) |
| Two neighbours gossip aloud. Press **I doubt it**, or **Jump in** and they answer you live. | The secret diary shows what was true and what was a lie. Catch every lie and the door turns to gold. | Every fact opens the book's own page, with the words that prove it marked. |

**Now you are the gossip.** You heard so much that you cannot keep it in: your stomach becomes a painted pot that rattles and cracks. A neighbour who missed it all comes by and asks what happened. Tell them aloud or in writing, and each thing you tell flies out as a bird. They ask about something you left out. Then the diary shows how much you told, and whether **you passed on a lie**.

![A painted clay pot: rattling and cracked while full of gossip, then half empty with birds out, then calm and empty](docs/pot.jpg)

**The next day they ask you.** A neighbour comes back with "Remember what Baba said?" What you remember returns after 3 days and then 7. What you forgot returns tomorrow.

**Bring your own.** Paste text or choose a PDF, scanned ones too. A photo of a bill, a rent agreement or a notice also becomes a lane.

### Try it in two minutes

1. Open [*Nirmala*](https://kitaab-society.fly.dev/#/books/nirmala) and open the door. Change the language at the top right if you like.
2. When a line sounds wrong, press **I doubt it**. Two of the lines are lies.
3. Press **Jump in** and argue with them.
4. When the pot starts to rattle, tell the visitor what you heard.
5. In the diary, see if you passed on a lie, then press **Want the truth?** to see the real page.

## Where Sarvam does the work

| Sarvam product | What it does here | Code |
| --- | --- | --- |
| **Bulbul v4 Flash** | Speaks every neighbour's lines, in 11 languages | [`talk.py`](talk.py), [`tongue.py`](tongue.py) |
| **Saaras v4** | Hears you when you speak up | [`talk.py`](talk.py) |
| **Prism** (Decisions API) | Listens to you retell the story and says how sure it is that you told each fact and each lie. Works together with Gemma 4 | [`talk.py`](talk.py) |
| **Token Factory** (Gemma 4) | Writes the gossip and its lies, checks them, and writes the live replies | [`director.py`](director.py), [`talk.py`](talk.py) |
| **Sarvam 105B Conversations** | Translates books. Gemma 4 takes over a lane it cannot do | [`tongue.py`](tongue.py) |
| **Document AI** (Parse) | Reads scanned pages and photos of papers. Its boxes show where on the page each proof is | [`talk.py`](talk.py) |

```mermaid
flowchart LR
    A["Text, PDF or photo"] -->|Document AI| B["Page text"]
    B -->|Gemma 4| C["Facts, each proved on its page"]
    C -->|Gemma 4| D["Gossip, with a few lies"]
    D -->|Sarvam 105B| E["Other languages"]
    D -->|Bulbul| F["Voices"]
    E -->|Bulbul| F
    G["You speak"] -->|Saaras| H["Your words"]
    H -->|Gemma 4| I["A live reply"]
    H -->|Prism + Gemma 4| J["What you told, and which lies you passed on"]
    I -->|Bulbul| F
```

**Lies stay safe.** In a skill book, a lie is only ever about something silly that somebody did, never about a rule. Leave a lane early and a note still tells you which lines were lies. The demo video was recorded on December 26, before this change, so its UPI scene shows an older lie that is no longer on the site, and the pot is not in it yet.

## Run it yourself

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

## What is built

| Part | State |
| --- | --- |
| Website (`index.html`, `app.js`, `app.css`) | Playable, with 23 books on the shelf: 11 stories by 11 authors and 12 skill books, each in 11 languages. *Nirmala*, *EMI ka sach* and *UPI ka sach* are fully recorded in Hindi. The other 20 get their voices when somebody first listens, and show captions until then |
| Server (`server.py`, `talk.py`): spoken and typed talk, telling a visitor what you heard, your own book, skill practice | Built. The recorded gossip opens each lane; once you speak, both neighbours answer you live and carry on from what you said. Go quiet and the recorded gossip continues. When all the news is out they say goodbye, and after seven turns they take the gossip back, so a talk always ends. One exchange costs about 0.45 credits |
| Director (`director.py`): turns a short book into gossip scenes | Gemma 4 wrote the gossip of every book on the shelf. In a skill book a lie is only ever about something silly that somebody did, never about a rule |
| Your own PDF (`pdf.js`) and the crew that plans its lanes | Built. It shows which pages were read, and proof on a picture of the real page |
| Everyday skill: a photo of a bill, a rent agreement or a notice becomes a lane | Built, and tried with the real AI on a sample electricity bill |
| Art library (`library/`, `library.html`): 34 people, 20 actions, 30 places, 60 things, 30 held items and 20 moods in 6 styles | Drawn. Each person has a persona and a Sarvam voice picked by name, not listened to yet |
| Spending (`purse.py`) | No limit on the total. Every call reserves its worst cost first, and one day or one book cannot pass its own safety limit. Past the day's limit, live talk rests until tomorrow and saved books keep playing |

The first scene covers pages 10–15 of *Nirmala*. We corrected two facts and chose the pauses by hand. The director is meant to make that automatic for any book.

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

## You become the gossip

A common Hindi saying is that gossip does not digest: it sits in your stomach until you tell somebody. So when a story lane ends, your stomach swells into a clay pot, painted in that lane's own art, with each piece of news you heard as a small scene on it. The longer you wait, the more it cracks.

Somebody who missed it all comes by, never one of the two who gossiped, and asks what happened. You tell them aloud or in writing. Saaras hears you. Then two listeners check each fact and each lie at the same time: Prism, which is exact, and Gemma 4, which understands loose talk like "husband and wife fought and she stormed off". If one fails, the other is enough. Whoever corrects a lie has not passed it on. The visitor asks one question about something you left out, the riskiest first, and never says what is false. The diary does.

We tested this with made-up retellings, some written by Gemma and some by hand, in up to six languages:

| | True things found | Lies found | Counted but not told |
| --- | --- | --- | --- |
| Full retellings (17), Prism alone | 46 of 46 | 10 of 11 | 0 |
| Full retellings (17), both | 46 of 46 | 11 of 11 | 0 |
| Short, loose ones (36), Prism alone | 1 of 75 | 1 of 14 | 0 |
| Short, loose ones (36), both | 70 of 75 | 12 of 14 | 4 |

Nobody was accused of a lie they had not told. If you would rather not tell, the diary offers it once more. Skill books end with practice instead.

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
