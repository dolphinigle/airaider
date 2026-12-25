---
id: E-0660
title: 'Relic subtypes for v6: the table of concrete things, and four a sheet'
date: 2026-12-25
status: running
type: lab
question: Which 300 concrete things are v6's relic subtypes, and does a square picture hold four of them well enough for the game?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 2353): the relic subtypes are designed next, before loot; can one call draw four relics on a square picture?

## Setup

- **The table:** `table.txt`, a draft, *Claude's*: 300 subtypes, 50 in each of v5's six Types, each a name and how it looks. The headings under a Type only keep the spread even. 89 are E-0657's samples (Iron Ingots left out, it is nearly a good). `count.py` counts it and finds doubles and names shared with a good: none.
- **Four a sheet:** `sheets4.py` writes the prompt of a 2x2 sheet, `draw.sh` draws it on the Codex subscription with real transparency, `cut4.py` cuts it on its own alpha. Two sheets, p1 and p2, chosen for hard shapes (long, tall, stringed, looped).
- **The page:** `effects.mts` first, then `page.py` builds `raw/page/` from `page.html`; `check.cjs` opens every tab at two widths.

## Result

- A square picture is 1254 px, so a relic gets about 590 px on its longer side. The relic page's big card shows it at 256 px (512 at 4K). Nine a sheet would leave about 410 px a cell.
- Both sheets came out right the first time: real alpha, each relic one piece, nothing at the edge. Haiku found all eight as asked, whole and in one style; at list size the orc mask's tusks are hard to see.
- The page: https://claude.ai/artifact/ANrUnFmrj5a6UTJdu9sHTN (slug `4bef5c0f-4db3-43f0-bc08-46337d4f0889`).

**Postponed by D-1103 point 2355, resumed by point 2558:** the buildings list is done; a subtype should correspond to its effect, so the effects are made final first.

**All of today's effects (point 2558):** `effects.mts` reads them from v5's engine, with v6's building names from E-0648's `tiers.txt`, into `raw/page/effects.json`; the page's first tab, All effects, shows them. 72: 21 skills, 42 buildings, 5 attributes, Morale, Thrifty, Damage, HP. What it shows:
- **The 42 buildings are the 21 skills again:** each building's Job uses one skill, and every skill has one to four buildings. A building effect a star (+6% on the holder's own work) is worth about what the skill effect a star is (+0.5 level; point 988: a level is 12 to 14.5 Effectiveness points), but only in that one building.
- A bonus is a building's 43 / 38 / 37% of the time at Value 2 / 3 / 4★.
- **The four that need Value 4★ hardly ever come:** on a 3★ relic Morale 2.3%, Thrifty 1.4%, Damage 0.3%, HP 0.3% of its bonuses.

**Next:** the designer settles the building effects and the four at Value 4★; then every effect gets its things, `table.txt` as the stock. *Claude's proposals, not answered:* a building effect uses its skill's things, so 21 skills cover 63 effects; a relic with several bonuses takes the thing of its rarest one when it is made; a rerolled relic turns into a new thing; any star for any subtype.
