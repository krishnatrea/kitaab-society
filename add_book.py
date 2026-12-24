"""Records the voices for a book the director made, and puts it on the website's shelf.

  uv run --env-file .env add_book.py emi-ka-sach --by "Kitaab Society"

  uv run --env-file .env add_book.py nirmala --lang ta --opening     Tamil voices for a translated book, only up to where you are called in

Clips that already exist are kept, so running again only pays for what is missing. Delete a clip to record it again.
"""
import argparse, json, sys

import talk, tongue
from director import HERE


def shelve(book, slug):
    """Adds or updates one book on the shelf, and leaves the others alone."""
    path = HERE / "books/shelf.json"
    shelf = json.loads(path.read_text()) if path.exists() else []
    card = dict(book=f"books/{slug}", title=book["title"], title_en=book.get("title_en", ""), by=book.get("by", ""), kind=book["kind"])
    at = next((i for i, b in enumerate(shelf) if b["book"] == card["book"]), len(shelf))
    shelf[at:at + 1] = [card]
    path.write_text(json.dumps(shelf, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    a = argparse.ArgumentParser(description="Give a book its voices and put it on the shelf.")
    a.add_argument("slug"); a.add_argument("--by", default="")
    a.add_argument("--lang", choices=[k for k in tongue.LANGS if k != "hi"]); a.add_argument("--opening", action="store_true"); a.add_argument("--cost", action="store_true", help="only show the cost")
    a = a.parse_args()
    folder = HERE / "books" / a.slug
    if a.lang:
        path = folder / f"story_{a.lang}.json"; book = json.loads(path.read_text())
        print(f"Voices will cost about {talk.voice_cost(book, folder, a.lang, a.opening):.2f} credits, {talk.purse.left():.2f} are left.")
        if not a.cost:
            talk.record(talk.Sarvam(), book, folder, lang=a.lang, opening=a.opening)
            path.write_text(json.dumps(book, ensure_ascii=False, indent=1))
        sys.exit()
    book = json.loads((folder / "story.js").read_text().split("window.STORY =", 1)[1].strip().rstrip(";"))
    book["by"] = a.by
    print(f"Voices will cost about {talk.voice_cost(book) + 0.2:.1f} credits, {talk.purse.left():.2f} are left.")
    talk.record(talk.Sarvam(), book, folder)
    silent = [l["text"] for s in book["scenes"] for l in s["lines"] if not l["clip"]]
    if silent:
        sys.exit(f"{len(silent)} lines have no voice yet. Not shelved. Run it again.")
    (folder / "story.json").write_text(json.dumps(book, ensure_ascii=False, indent=1))
    shelve(book, a.slug)
    print(f"On the shelf. {talk.purse.spent():.2f} of {talk.purse.CAP:g} credits used.")
