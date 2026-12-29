# More newspaper pictures: the how-to

Three kinds, all Newspaper Engraving ([woodcuts.md](../../docs/design/woodcuts.md) section 4). Everything runs from this folder; drawing is on the Codex subscription, $0, 60 to 95 seconds a sheet, four sheets at once.

| Kind | What it is | Sheet | Sample attached | Table |
|---|---|---|---|---|
| **Advert** | one simple thing, free on the paper, a joke line under it | nine to 1536 × 1024 | `style-small.png` | `tables/adverts.txt` |
| **Small news** | one plain scene that fills its frame, 2:1, nobody in it, a line under it | nine to 1536 × 768 | `style-news.png` | `tables/news.txt` |
| **Large picture** | a calm scene of the wide land for a week with no events, no words | four to 1536 × 1024 | `style-large-sheet.png` | `tables/large.txt` |

**The number to a sheet sets how fine the drawing is.** One alone on a sheet comes out "too detailed". Never change it.

## Steps

1. **Write rows** at the end of the table: `line | what is drawn`. Read [tables.md](../../docs/design/tables.md) first and the whole table, so no joke or thing comes twice. A line makes sense at once, 30 characters at most (one line on the page). No children, no young animals ("grown"); no words in the picture; no flags with signs; nothing that looks like the company's own news or a job to take. Write about a tenth more than needed. **The accepted lines are the bar:** "Lost: One Goat. Bites.", "Chairs That Hold an Orc", "Cow Found on Roof".
2. **A fresh reader** (one Opus agent) reads the whole table beside the accepted lines: what does not make sense, what cannot be drawn, what is too alike. Lines that go stand in `tables/drop.txt`.
3. **`python3 build.py`** puts the new rows on new sheets, mixed, in `adverts.txt` and `large.txt`. Rows that do not fill a sheet stay in the table.
4. **`python3 make.py table; python3 make.py prompts; python3 large.py prompts`**: the tables for the art gate, and the prompts. A prompt that exists stays as it was drawn.
5. **The art gate:** `art-table.json` and `large/art-table.json` name the point of D-1103 with the designer's words for this batch.
6. **Draw** one or two sheets of each kind, look, then the rest: `bash bulk.sh sheet5 news2 large-sheet4 ...` (four at a time, skips what is drawn).
7. **Cut:** `python3 make.py cut` → `raw/ink/<id>.webp`; `python3 large.py finish [id ...]` → `raw/large/<id>.webp`, with the thin frame. FAULT = a drawing touches its cell's edge.
8. **Measure:** `python3 large_measure.py raw/large/*.webp`: strong 14 to 18, bare 35 to 56 (the mill: 15 and 44). `python3 small_measure.py`: adverts and news against the accepted ones; it names those far outside.
9. **Look, blind:** `python3 blind.py OUT` makes sheets with numbers only; move `blind.json` out of the folder; Haiku agents write "number | what is drawn | anything wrong" for about 100 pictures each; `python3 compare.py blind.json see-*.txt` puts what they saw beside what was asked, and you read it all. Never show them what was asked for: then they see it. (`contact.py` has the ids and words, for the designer or yourself.)
   A picture that does not read: write the row in plainer words on a new sheet, its old row renamed `old-<id> | | words | unused`. After two tries it goes out: `tables/bad.txt`, id and reason.
10. **The page:** `python3 page.py OUT`, then `node look.mjs OUT`; link in the README.
11. **When accepted:** `python3 export.py` puts them all in the assets `v6/newspaper/` with `newspaper.json`; commit and push there.

The mill, the first large picture, is cut from the accepted page `raw/large/accepted-page.png` (E-0615 `FPEn2.png`; in Google Drive, `docs/archive.md`).

## Lessons

- Ask for what is there, never for what is missing: "a dry river", "a pie dish without its pie", "half shorn" come out as a river, a pie, a sheep.
- A thing that needs its colour or its size to be known does not read (a bale of furs, a dragon's scale): put a thing beside it that tells.

- A sample's subject and colour are copied too: black on white, and the prompt says to take only the hand.
- Adverts want "strong dark outlines"; small news and large pictures "thin clean outlines" and parallel lines.
- The painter ignores a shape asked for inside a sheet: the sheet itself has the shape.
- "Ducks in a long row" became ducklings: "five big grown ducks".
