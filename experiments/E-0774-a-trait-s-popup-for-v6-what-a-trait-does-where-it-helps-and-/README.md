---
id: E-0774
title: A trait's popup for v6: what a trait does, where it helps and who has it
date: 2026-12-31
status: done              # planned | running | done | abandoned
type: playtest                 # sim | playtest | lab | judge | research
question: What should the popup look like that a trait opens, so that a player sees at once what the trait does and who has it?
verdict: One look for everything that opens a popup (the good's), a person's and an enemy's nearly full screen; all accepted, with eleven carvings and 36 enemy type icons.
decisions: [D-1103]             # points 4104, 4121
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4104: every trait can be clicked and opens a popup, as a good's does (E-0731, E-0742). To-do A10 asks for a mock first.

Point 4121 widened it: attributes, skills and people too, and a core document of all popups, [popups.md](../../docs/design/popups.md).

## Setup

From this folder:

- `mock/data.py`: all 124 traits with everything they do, from the settled rules only: Units.md part 9 (attributes, wage, Morale, fights, the building of E-0772), Relations.md part 10 (clashing, love, breaking up). The flavor lines are *Claude's*. `python3 -B mock/data.py` counts and checks them.
- `python3 -B mock/build.py`: the page into `raw/page` (11 files, pictures packed in four scripts); it also turns popups.md into the page's list.
- `NICE=5 timeout 110 ../E-0674-*/heavy.sh node mock/look.mjs t-brave u-silvan all`: opens and measures all 198, then takes the named pictures into `raw/look`; `python3 -B mock/ask.py t-brave`: Haiku looks for faults in them.
- The example company is the Roster's 48 people (E-0715). *In the mock only:* five workplaces moved, orientations, who the avatar is, which buildings stand.

## Result

Page: https://claude.ai/artifact/4hsse3ustefb9sGWib29af (slug `1e0084b7-e6dc-42fb-973a-b8d3cac7fa68`).

Round 1:

- **It is the good's popup:** same paper, head, cards and Back. The carving at its sides is that of the building the trait helps in; leaves for a trait with none.
- **Left, what it does, by kind:** attributes, work, Morale and gold, in a fight, with others, won over or made a thrall. Good is green, bad is red, whatever the sign. A building that does not stand yet is the grey dashed card.
- **The opposite** is "Clashes with", since that is what it does; a press opens it.
- **Right, who has it:** first those who work in its building now, with their +10%, then everybody else with their workplace. Up to twelve have their names, more are faces only. A press on a face opens the unit's page.
- **All kinds open:** personality, background, body, marks, mood, people, fighting style, orientation, the avatar. Not man or woman, and not the body type (no trait, 3938).

Measured: every popup fits (898 of 1,080 at most, Straight with 43 people), nothing cut. Haiku: no sign hides a face or a name; the "not built" card's words were pale (darkened) and one label wrapped (shortened).

Round 2 (point 4121), waiting for the designer: no headings over the two columns, no "Gets on with", nothing about converted captives, no split by workplace, "Morale" alone; one carving for all traits (the dialog's leaves stand in until it is drawn). New: an attribute (what a point gives, the skills, the best twelve), a skill (attribute, buildings, who has it), a person (the whole splash and the facts of the Roster's right card). Everything in a popup opens the next, with Back. The core document is the page's first button.

Round 3 (points 4124, 4128), waiting for the designer:

- **Accepted:** the list of popups and the mock's trait and attribute popups; no popup for envoys, faction leaders, lands, places, weather, seasons.
- **A person's popup is the unit page itself** (E-0732's code, packed for all 48 people by `mock/unitpage.py`), 1800 px wide over the darkened paper, without the list of what makes the Morale, the round buttons and the row of faces; one button "Open page". A press on an attribute, a skill or a trait opens it in its place, with Back. The lists now use that page's facts, so both agree. With the Morale list gone, 250 to 519 px of the right column stay empty.
- **A skill shows every building that works with it;** `build.py` checks all jobs of `ledger.json`. Nine were missing: the needs' buildings, the Inn, the Captive Market.
- **The eleven carvings are drawn** (`carvings/`, two sheets on Codex, 53 and 75 s, the merc's laurel attached): all recognised by Haiku at 50 px, no join seen. Two pairs shared a colour and looked alike: Faction is teal now, Decoration rose. Haiku can't guess "Attribute" from an ox and a fox. The page shows them side by side under "The carvings".
- Checked: `look.mjs` (150 popups) and `lookunit.mjs` (48 people, every click): nothing cut, nothing missing, no errors.

Round 4 (point 4130), waiting for the designer:

- **Accepted:** the trait, attribute, skill and person popups (the person's look is that of the painted unit pages, not of the older working page in the mock); the carvings Skill, Omen, Decoration, Item, Enemy (`docs/img/concept-art/popup-strips/`).
- **27 more popups, one to three of each of the other kinds** (`mock/more.py`: enemy, injury, mood, epithet, ability, attack change, damage, enemy change, battle item, item, decoration, building, toggle, need, faction, quest condition). Rules and their numbers are v6's; HP, stock, weeks left, favour, price and output are examples.
- **Trait, Attribute, Injury, Mood, Fighting, Faction again, two tries each** (sheets 3 and 4, 90 and 92 s on Codex, the merc's laurel attached), now with a winder that belongs to the subject. The popups use trait B, attribute B, injury A, mood B, fighting A, faction B until the designer picks (`PICK` in `build.py`).
- Checked: 177 popups and 48 people measured, every click, no errors; Haiku on seven of them: numbers without a unit mended.

Round 5 (point 4132), waiting for the designer:

- **An enemy is made like a person:** splash (all 4,608 have one), carved strip, figure and facts on the paper; three examples: normal, elite, boss. HP, damage and level are examples; weak and resisted kinds, abilities and mods are the game's.
- **Who deals Frost:** sorted by the level of the skill they fight with, that skill's icon at the face, "improvised" under 40 of the 48.
- **Cookhouse and Farm tell their week,** worked out by the game's own sums (Work.md part 10, `balance.json`): Cookhouse 16.6 work at 160%: 70 gruel, 75 soup, 73 meals.
- `build.py` now refuses a person at work without the building's skill; six of the mock's people were, and moved.

Round 6 (point 4135), waiting for the designer:

- **36 enemy types, each with a popup** (`#y-zombies`), apart from the factions: weak, resists, the classes most of them fight as (`types/classes.txt`: a player's line for each of the 20), who of ours deals the damage they are weak to. The six that raid (Bandits, Beasts, Greenskins, Slavers, Soldiers, Tribesmen) have neither weak nor resist.
- **36 icons in words,** the page's view "36 icons to draw" (`types/table.txt`): each a head from the front, as on the quest pictures' route. A fresh Opus reader found 15 faults (look-alikes among them and with E-0670's icons, two that would offend); mended. Until they are drawn, a face cut from an enemy's sprite stands in. Next, on the designer's yes: `types/art-table.json`, four to a sheet on Codex with E-0670's `icons4`, one sheet first.

Round 7 (point 4137): **every popup and Claude's picks for the six carvings accepted;** the picks are in `docs/img/concept-art/popup-strips/`.

- **The 36 enemy type icons are drawn** (`types/`): nine sheets of four on Codex, text only, no reference picture, 51 to 74 s each, no money. `prompts.py` is E-0670's `icons4` with one line changed ("one bold head seen from the front"); type n is sheet n % 9, place n // 9, so the four on a sheet are unlike each other. `draw.sh y-K`, then `cut.py` (E-0670's cutter: `raw/cut/y-K-C.webp`, 384 px, `-r` with a paper rim for dark panels), `ask.py K` (Haiku). First draw of all nine kept: nothing cut off, nothing missing. The fae lord got a laurel wreath nobody asked for. At 32 px a few lose their smaller sign (the slaver's shackle, the tribesman's stripes). Accepted (point 4140); copies by name in `docs/img/concept-art/enemy-type-icons/`.
- **Popup or page:** the test and the table are in popups.md "Popup or page".
- The page shows the icons ("The 36 icons") and the two quest screens.
- **The end (point 4140):** the type's icon under an enemy's name opens its popup, as the row on the paper does (`mock/lookfoe.mjs`: both presses and Back, three enemies). Pictures of seven popups: `docs/img/concept-art/popup-guide/`.
