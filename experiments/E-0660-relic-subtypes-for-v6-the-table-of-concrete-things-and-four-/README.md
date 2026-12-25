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

## The effects for v6: Claude's proposal, waiting for the designer (points 2560, 2561)

Left out, turned down before (points 987, 988): faster XP, faster healing, lighter injuries, better loot, every quest check, relationships, the eleven fight mods. A relic gives no Prestige (point 1260).

- **Buildings, 22 of 42:** only where several people can work at once, so a find suits more than one person: the 5 gatherers, the 11 workshops, Envoy's Office, Torture Room, Whipping Yard, Guard Post, Captive Market, Hostel. It comes to one building a skill, two for Leadership. Out: the 7 Morale and 10 Prestige buildings, the Obedience Classroom, the Training Hall and the Thrall Exercise Yard. The building effects together stay as common as now (`kindWeight` 16 / 22).
- **Value 3★, 5 to 12:** the attributes; a whole kind of building, +6% a star on the holder's work in any of them (gatherers, workshops, Morale, Prestige, captives); Damage and HP moved down from 4★, since a fighter has nothing but a skill and an attribute before it.
- **Value 4★, 9:** Morale, Thrifty and seven new, sizes a star as first sketches: every skill +0.5 level; takes 6% less manpower; does 10% of its home work while away on a quest; Defiance -8% (thralls); and three that reach others (they revive FT-073's shelved workplace effects): the others in its building work 2% more; the others in its building get +0.5 Morale; the rest of its squad does 2% more damage.
- With all of them equally likely, a bonus on a Value 4★ relic is a skill 36%, a building 28%, a 3★ effect 21%, a 4★ effect 16% (about 1.7% each). A skill was 48%, so the relic share (R72) is worked out again on paper once the list stands.
