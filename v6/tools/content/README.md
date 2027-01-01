# From v5 and the design pages to the rows of the game

A converter for each group of tables. It reads what is settled, writes `content/` anew, the same bytes each time, and ends itself where it meets something it doesn't know: it never guesses.

| Converter | Makes | From |
|---|---|---|
| `stock.py` | goods, seasons | v5's lists, `docs/design/goods.txt` |
| `units.py` | attributes, skills, wounds, peoples, traits, backgrounds, body types, archetypes, dispositions | v5's lists, `docs/design/` (archetypes-data.json, backgrounds.md, body-types.md), E-0710, E-0772 |
| `making.py` | how new people turn out: odds of attributes, stars, traits, mods; how sure a promise is; how common an orientation | v5's lists, Units.md part 10 |
| `growth.py` | XP and weeks for each level, what stars allow, what attributes and wounds change | v5's lists, Units.md part 10 |
| `describing.py` | what can be written about somebody, by the player or the AI; the parts of attacks' names (after `units.py` and `attacks.py`) | Units.md part 3; v5's lists |
| `attacks.py` | moves, mods, passives, kinds of damage, styles | v5's lists |
| `fort.py` | buildings, upgrades, decorations, the fort's numbers | v5's lists, Fort.md part 9, names from E-0648, the assets' `decorations.json`, E-0758 |
| `work.py` (after `fort.py`) | recipes, the numbers of work | v5's lists, which hold the paper's numbers |
| `fight.py` (after `attacks.py`) | the numbers of every fight and of the making of foes, what an ordinary squad has by then, the four difficulties, the 20 classes of foes, the 21 mods of foes, the 36 kinds, the 4,608 drawn enemies, what foes and bosses are called | enemy-classes.json, enemy-types.md, v5's lists, E-0654, E-0758, E-0774 |
| `items.py` | items, battle items with what each does | v5's lists, Items.md, names of upgrades from E-0648 |
| `finds.py` | loot: its 19 rows, what comes from quests of each difficulty, the ladder's further promises, the numbers | v5's lists |
| `relics.py` (after `fort.py`, `units.py`) | effects, relics, their tags | Relics.md part 9, E-0660 `table.json` |
| `captives.py` | how long a captive needs, what traits change of it, prices, who teaches what | Captives.md part 10 |
| `relations.py` | what traits do to feelings | v5's lists, family.md |
| `quests.py` (after `fight.py`) | the map: countries, lands, kinds of land and of place, weathers; the 360 places with rooms and curios; the mixes, what may lie on the quests; voices of people at curios; all words of the places, the notices, what envoys say, who asks (`big/en/`) | world-map.json, Quests.md rule 7, E-0676, E-0683, E-0700, E-0725, E-0758, E-0770, v5's `quest-givers.json` |
| `factions.py` (after `fort.py`, `quests.py`, `looks.py`, `finds.py`) | the nine factions, what each step of favour is and brings, wars and pacts, their own loot, the numbers; their 72 envoys, the envoys' voices and greetings (`big/en/`); who they are, for the AI (`big/about/`) | Factions.md part 9, factions.artifact.html, v5's lists, E-0725, E-0753, E-0758, the assets' `envoys/`. *Again as the envoys' voices are recorded* |
| `looks.py` | looks, how well each suits whom, heights; a look's own line; what the AI must know of it (`big/about/`) | E-0564, E-0707, E-0710, E-0737, E-0758, `docs/design/look-likes/`. *Again when the last 325 have their sheets* |
| `voices.py` | voices, the sounds a figure can have, the stand-ins | the assets' `voices/index.json`, E-0758. *Again as voices are recorded* |
| `lines.py` (after `voices.py`) | moments, noises; every line and what a captive says (`big/en/`) | E-0684, E-0754, E-0756 |
| `stories.py` | life stories, names of two archetypes (`big/en/`) | E-0761, E-0743 |
| `people_names.py` | lists of names, heritages | E-0418 `lists/` |
| `retirement.py` (after `units.py`, `factions.py`) | the homes and jobs of the retired, who may lead which life, what a letter tells; every text of the letters (`big/en/`) | E-0778 |
| `trade.py` (after `fort.py`) | the numbers of the Market and the Contracts Office | v5's lists, Trade.md |
| `epithets.py` (after `units.py`, `attacks.py`, `fight.py`, `lines.py`) | the 107 epithets with their deeds as conditions; half a million names (`big/en/`) | epithets.md, E-0714 |
| `prestige.py` (after `fort.py`, `items.py`, `finds.py`) | the ladder: 110 rungs with what each asks and gives (`balance.json`), the 21 tiers, the numbers | `v5/ladder.json` |
| `records.py` (after `fort.py`, `items.py`) | the 56 goals: when each opens and appears, the conditions of their 184 steps, where each button leads, which decoration each wins; the eight awards of a year | goals.md, E-0696 `paths.py`, E-0701 `go.js`, events.md |
| `memories.py` (after `units.py`, `retirement.py`) | the 55 kinds of memory: who tells it, how rare, with which picture, what a letter calls it; what the close are called | `docs/design/memories.json` |
| `needs.py` (after `fort.py`) | needs, what meets them, comforts, moods | v5's lists, Relations.md, Captives.md, Retirement.md |
| `event_numbers.py` (after `needs.py`, `prestige.py`) | what one to five stars of an event are, how often what comes, raids, debt collectors, escapes | v5's lists, Events.md rules 4, 5, 11, 12, 15 to 23 |
| `week_news.py` (after all others; `events.py` holds the list's words) | the 8,723 events and the small news: what each asks, does, and who plays in it; their stories (`big/en/`) | E-0553 `table/final/`, `weights.py`; E-0767 `roles.json` |

- `rows.py` is what they share; `big_words.py` writes the words that are never held open. `names/` holds the few words and keys no source gives.
- **Written by hand from the start,** without a converter: `vacation/numbers.json`, `training/numbers.json`.
- `v5/lists.json` is all of v5 they need: see [v5/README.md](v5/README.md).
- **Run one again after its source changed, then look at `git diff content`.** Once the rows are changed by hand (a new building, a scenario's idea made real), the converter of that table has done its work and is deleted: from then on the rows are the truth.
- `Check` is the check of all content; `check.sh` runs it.
