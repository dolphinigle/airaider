# Adding content to v6

For a session that writes or draws something new. What each file means: [v6-content.md](design/v6-content.md). Each part here: the row, its words, its pictures and sounds, the check.

**For all kinds:**
- Rows lie in `v6/content/<module>/`, a line each, sorted by key. The English words lie apart, in `v6/content/text/en/…`, at the same key. A key is small letters, digits and dashes, and never changes again.
- **The check:** `v6/check.sh quick`. It names file, line and what is wrong: a missing word, a key that leads nowhere, a rule of the kind.
- Where a converter still runs again (*made by*), add at its source and run it, or the next run throws the row away. A converter that nobody has to run again is done with: then the file in `content/` is the truth.
- *See it in the game:* each part says how once a screen shows it (step 2.12 on).

## A decoration

*Made by* `v6/tools/content/fort.py` from the assets repo's `v6/decorations/decorations.json` ([decorations.md](design/decorations.md) says what makes a good one) and its sound in E-0758 `sounds/decorations.json`. The number of them stands in the converter.

- The row, `fort/decorations.json`: `{"key": "standing-torch", "tab": "fire-and-warmth", "isUnlimited": true, "fitsWall": true, "heard": "ambience/torch"}`. Left out: one of a kind, only for rooms, silent. `suits`: buildings it was made for. `heard`: a key of `sound/sounds.json`.
- Its words, `text/en/fort/decorations.json`: `name`, `text` (one plain sentence).
- Who gives it: a goal or achievement with the effect `{"Win": {"decoration": "standing-torch"}}`.

## A building's upgrade

The row in `fort/upgrades.json`, its price in `content/balance.json` under `fort/upgrades/<key>` (the paper's, never typed), its name in `text/en/fort/upgrades.json` where it has one of its own (toggles and specials).

- `{"key": "farm/manure-cart", "building": "farm", "tier": 2, "group": "work-toggle", "good": "fertilizer"}`. The key begins with the building.
- What it does is said by its `group`, by `bonuses` (`{"stat": "Keeping", "share": 10000}` = +10%) or by `can`, an ability that a system knows.

## A person (a look)

*Made by* `v6/tools/content/looks.py`; the 325 of 6 January come in by running it again when their sheets are there. A single new one after that: four rows with one key, `<people>-<gender>/<name>`.

| File | What |
|---|---|
| `units/looks.jsonl` | people, gender, for (merc or thrall), skill or style, background, body, height, archetypes or dispositions they suit best, colours, sounds (keys of `units/figure-sounds.json`) |
| `units/look-grades.jsonl` | its group: add it to `looks`, and one digit for it at the end of every archetype's grades (0 = doesn't suit, higher is better) |
| `text/en/units/looks.json` | its own line, which opens the life story |
| `big/about/units/looks/<people>-<gender>.json` | what an AI must know to write of them: name, kit, face, body, clothes |

Pictures: the finished sheet and the figures, [tools/media](../v6/tools/media/README.md).

## Lines, life stories and names

- **What somebody says:** `big/en/units/lines/<archetype>.json`, or `thrall-<disposition>.json`. `"week/healed": {"man": [["All mended, and feeling splendid!", "pleased"]], "woman": […]}`: one to three lines, each with how it is said (a noise of `units/noises.json` that expresses something); none where the moment has a clip of its own. `{B}` is the other person. The moments: `units/moments.json`.
- **A life before the company:** `big/en/units/stories/<background>.json`. `"bard/merc/woman": [["tavern keeper", "Her tavern had …", "The main road was moved, …"], […]]`: two stories, each job, story and last sentence.
- **What two archetypes together are called:** `big/en/units/pair-names/<first>.json`.
- **Names:** a list of `units/names.json`; which faces take it: `units/heritages.json`.
- **A new archetype** needs all of these, in every file; the check names each that is missing.

## A voice

Recorded by E-0751, then `python3 v6/tools/content/voices.py`: it reads what clips there are. The clips: the assets repo's `v6/voices/` ([voices.md](design/voices.md)).
