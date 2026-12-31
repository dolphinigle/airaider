# From v5 and the design pages to the rows of the game

A converter for each group of tables. It reads what is settled, writes `content/` anew, the same bytes each time, and ends itself where it meets something it doesn't know: it never guesses.

| Converter | Makes | From |
|---|---|---|
| `stock.py` | goods, seasons | v5's lists, `docs/design/goods.txt` |
| `units.py` | attributes, skills, wounds, peoples, traits, backgrounds, body types, archetypes, dispositions | v5's lists, `docs/design/` (archetypes-data.json, backgrounds.md, body-types.md), E-0710, E-0772 |
| `attacks.py` | moves, mods, passives, kinds of damage, styles | v5's lists |
| `fort.py` | buildings, upgrades | v5's lists, Fort.md part 9, names from E-0648 |
| `work.py` (after `fort.py`) | recipes | v5's lists, which hold the paper's numbers |
| `items.py` | items, battle items | v5's lists, Items.md, names of upgrades from E-0648 |
| `relics.py` (after `fort.py`, `units.py`) | effects, relics, their tags | Relics.md part 9, E-0660 `table.json` |
| `captives.py` | how long a captive needs, what traits change of it | Captives.md part 10 |
| `relations.py` | what traits do to feelings | v5's lists, family.md |
| `needs.py` (after `fort.py`) | needs, what meets them, comforts, moods | v5's lists, Relations.md, Captives.md, Retirement.md |

- `rows.py` is what they share. `names/` holds the few words and keys no source gives.
- `v5/lists.json` is all of v5 they need: see [v5/README.md](v5/README.md).
- **Run one again after its source changed, then look at `git diff content`.** Once the rows are changed by hand (a new building, a scenario's idea made real), the converter of that table has done its work and is deleted: from then on the rows are the truth.
- `Check` is the check of all content; `check.sh` runs it.
