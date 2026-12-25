---
id: E-0657
title: 'The relic page for v6: a playable mock with ninety sample subtypes, several layouts'
date: 2026-12-25
status: done
type: lab
question: How should v6's page for wearing, swapping, selling and rerolling relics look, when every relic is a different thing?
verdict: "Accepted (D-1103 point 2351): relics, the picked relic and the people side by side; each person shows only the net effect of the swap, gains and losses; relics as parchment cards; no Hunt, no Best fit."
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 2335): relics are next, before loot; relic subtypes grow massively, for variety; mock the relic page. The page must work for v5's late game (more than 60 people, about 90 relics) and for the first weeks.

## Setup

- **What v5's page does** (`screens/Relics.tsx`, [relics.md](../../docs/design/relics.md)), all kept: give, swap, take off, sell; who gains, ranked, with the net change; pick a person to sort the relics for them; reroll orbs, exalt orbs, the hunt; Best fit with people left out; drag a relic onto a person. A relic shows its picture, name, line, half stars, Value, three slots and rarity as colour (point 994: no rarity word).
- **People and relics are v5's own rolls:** `dump1.mts` (run with folder 1's tsx on E-0650's `mock/met.json`) grows the 64 rolled people and rolls 90 relics with the engine's `newRelic`; who can use which mod is the engine's `modFits`. Mod sizes are v5's, the Reliquary at 1.2. The reroll and the hunt in the mock are only stand-ins, not the engine's odds.
- **The ninety sample subtypes** (`sheets.py`, 15 a Type; *Claude's* list): one drawn sheet a Type on the Codex subscription (`jobs1.txt`, about 95 s each), cut by `art.py`. Names and lines: `lines.py`, *Claude's*, in the form v5's relic call asks for.
- **The page:** `mock/`, packed by `pack.py` into `raw/page/`. Three layouts: **A** relics, the picked relic, the people; **B** a cabinet of big pictures, the people along the bottom; **C** the people, what the picked one wears, the relics that suit them.
- **Checks:** `node shots.cjs raw/shots <A|B|C|acts>`: every relic's card fits, nothing cut off, every action played, no page errors.

## Result

Round 1: all ninety cut out whole, each one piece a cell (one sheet gives 15 subtypes, so 300 are 20 sheets).

The page: https://claude.ai/artifact/F5X9HyMfoxHbC2zyoRnpYF (slug `72017e1a-4e83-404c-b5f5-44a069e77178`). Haiku found no wrong or cut-off picture among the ninety, and no overlap after the people rows were widened. *Claude's* pick is B. **Asked, waiting for the designer:** which layout; whether a subtype is one concrete thing; how many (about 300 suggested, 50 a Type).

**Round 2 (point 2338):** A chosen, B and C taken out of the mock (they are in git, commit "round 1"). A person's row now shows level, every skill, the five attributes and the relic's change on the stat itself; the game's unit selector stands over the people (`sel`, `people`); relics are cards in the approved rarity look. `node shots.cjs raw/shots A` and `acts` pass, including every person's row for every relic (23,040 lines).

**The finished pictures:** `node refs2.cjs` takes the layouts from the mock at double size with their contents as JSON; `compose2.py` writes the prompts from that JSON, so every number in a prompt is the mock's; `jobs2.txt`. References: the layout, the game's finished look, the approved rarity cards, then the relic list, the people and the big card enlarged.

**Pictures shown (`pics.json`):** `c2-relic-e` (c, mended by `mend2.py`: Edrik's d, Survival's half star), `c2-person-c`, `c2-best-b`. Haiku compared every row with the mock: names, numbers, faces, relics and gain colours match. Known differences: the tiny building icons on the chips are the painter's own (a mug for the Tavern, a tub for the Bathhouse); in `c2-person-c` Athletics' fourth star reads darker than half. The image tool takes at most five references; six gave no picture. `ONLY=best node refs2.cjs` takes one layout alone.

**Round 3 (point 2346):** Hunt and Best fit out; a person's row shows only what the relic is about (`about` in `mock/app.js`; `DATA.job`, each building's skill, asked of v5's `modFits`). Round 2's scripts and prompts are in git. `node shots.cjs raw/shots3 A`, `rows` and `acts` pass: 23,040 rows (every person, every relic, two sortings), none too wide. `ONLY=relic node refs2.cjs`, `ONLY=person node refs2.cjs`, then `compose3.py`, `jobs3.txt`: round 2's paintings are the look reference, so only the contents change.

**Round 3's pictures (`pics.json`):** `c3-relic-c`, `c3-person-c` (tries a, mended by `mend3.py`: Magic's and Spirit's filter icons in the relic picture, my prompt's flame and orb were wrong; three half stars on the big card drawn full). Haiku read every row beside the mock: names, numbers, faces, relics and buttons match; the tiny building icons on the chips are still the painter's own.

**Round 4 (point 2349):** a person's row shows the net effect of the swap in one or two lines (`person`, `delta`), no score. Checked against a separate calculation from the relic data for eight people and two relics; `rows` passes (30,977 lines, none too wide). `refs2.cjs` writes `raw/refs/r4`; `compose4.py`, `jobs4.txt`; round 3's pictures are the look reference. `compose3.py` and `jobs3.txt` are round 3's (git).

**Round 4's pictures (`pics.json`):** `c4-relic-a`, and `c4-person-c` (try a, its two half stars mended by `mend4.py`). Haiku read every person's row beside the mock (`look.py`): names, levels, numbers, colours, relics and buttons match. Known differences: the chips' building icons are the painter's own; the two orb buttons look usable though the mock greys them out there.

**Accepted (point 2351):** both pictures of round 4, in `docs/img/concept-art/relics/`. Open: whether a subtype is one concrete thing, and how many.
