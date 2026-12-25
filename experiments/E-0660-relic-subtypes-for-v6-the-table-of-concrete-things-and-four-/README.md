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

**Next:** "START HERE" below.

## The effects for v6 (points 2558 to 2588): START HERE

**Settled by the designer:**
- **Value 1★:** the 21 skills, +0.5 level a star.
- **Value 2★:** 32 buildings, +6% a star on the holder's own work: those with toggles (output toggles; a Morale building's goods are none, point 1082), less the Training Pit. `effects.mts` reads them from the engine.
- **Value 3★:** the 5 attributes (+0.5 point), Damage and HP (+4%, mercs), both down from 4★.
- **Value 4★:** Morale, Thrifty, All skills (+0.3 level a star, 1.5 at 5★), All attributes (+0.3 point, 1.5 at 5★), Squad leader (the rest of the squad +2% damage a star, *Claude's size*), Prodigy fighter (an improvised skill deals +16% damage a star, 80% at 5★; *Claude's reading:* Value 4★, whoever has no combat skill, damage only).
- Every 3★ and 4★ effect is equally likely, with no lowest star of its own; the building effects together stay as common as now (`kindWeight` 16 / 32, *Claude's*). A bonus on a Value 4★ relic: a skill 42%, a building 32%, 3★ 14%, 4★ 12%, about 2% each.

**The designer's rule for picks (point 2569):** an idea they do not mention is dropped.

**Turned down:** a whole kind of building (OP), less manpower (bad), works while away on a quest (OP), less Defiance (too powerful), Morale for others in the building (OP), Good teacher (not mentioned). Before (points 987, 988, 1260): faster XP, faster healing, lighter injuries, better loot, every quest check, relationships, the eleven fight mods, Prestige.

**THE LIST IS FINAL (point 2573): 66 effects, for v6 only; v5's engine is not changed** ("no need to impl these are for v6 only"). The ten ideas of the search through v5 are all turned down ("all terrible"): Bodyguard (squad HP), Soldier (damage and HP both), Best skill, One need (one need's goods), Boss killer, Brawler, Late bloomer (the star's cap), Quest gold, Loner, Heirloom.

For v6's builder: the Reliquary multiplies every effect (up to x1.3), so Prodigy fighter at 5★ under a top Reliquary gives 0.5 x (1 + 1.04) = 1.02 of a real fighter's damage; 0.9 with a bare one.

**NEXT: the things for each effect,** below.

**The art style is colour woodcut (points 2578, 2583, 2584).** Picked over clean cel; both are on the page's first tab, Art styles, twelve relics each. Fine woodcut, watercolour and painted were out before. The prompt to use: `prompts/st-wood-1.txt`, changing only the four objects.
- **How it is made:** `style.py` writes the prompts (one frame, only the style paragraph changes) and `jobs-style.txt`; `python3 api.py jobs-style.txt [id…]` draws (1536 px, $0.077 a sheet, about 45 s); `python3 cutst.py [way…]` cuts by alpha; `mockst.py` sets each style's relics into the accepted relic page and writes `raw/page/style-<way>.json`. The page without its relics is `st-plate`, a redraw used only inside the relics' own boxes; every other pixel is the accepted picture.
- **Clean cel took three rounds** (the designer on the first: "doesnt look like clean cel at all"). Clean Cel B's own words and the sprites' `rendering` both give a soft painted render on lone objects, with an E-0585 picture attached too (Haiku 3 to 5 of 10). What helped: drop "richly detailed", ask for two tones, and say that fur, leaves, folds and wood grain are "a few big simple drawn shapes, each with one crisp shadow" (`st-celq`, 7 on the first sheet; `st-celp` is purer, 8, but plain like a sticker).
- **Seen (Haiku):** no paste faults or broken relics. All twelve cel relics together score 6: it finds the tapestry, the ruby and the folding screen still soft and without outlines.
- Cost of the style rounds: about $2.

**No Types, no subtypes (point 2588, the designer: "we can just ditch both"):** nothing in the game reads them. A relic's picture is one thing made for its effect. What follows about subtypes, and `table.txt`, is history. *Claude's proposal, waiting:* 64 things for each of the 34 looks (21 skills, their buildings sharing; 5 attributes; Damage, HP, Morale, Thrifty, All skills, All attributes, Squad leader, Prodigy fighter) = 2,176 drawings, 544 sheets of four, about $48 with redraws. The 136 gift events in E-0553 `deals-gifts.jsonl` that name the relic's kind need each drawing to carry a hidden plain word for what it is.

**The subtypes are broad (point 2587):** "instead of chair or table for furniture, add wooden or something", "so that the concept writer have more freedom". 34 x 34 looks x 2 = 2,312 drawings is accepted. Claude's list of 34 by material, in that point, waits for the designer; it replaces the 12 below.

**The goal for the pictures (point 2575, the designer's):** two drawings for every pair of (subtype, effect), four relics to a sheet (nine was weighed and dropped: "9 has issues with ai not drawing them nicely").

**Waiting for the designer, Claude's proposal:** 12 subtypes, two a Type (Chair, Chest; Hat, Cloak; Weapon, Tool; Charm, Bottle; Book, Scroll; Statue, Painting), kinds that can carry any effect, x 34 looks (21 skills, a building using its skill's; 5 attributes; Damage, HP; the six of Value 4★) x 2 = 816 drawings, 204 sheets, about $18 at $0.08 a sheet with a tenth redrawn. All 66 effects apart: 1,584, about $35. v5's 34 subtypes: 2,312, about $51. The two drawings of a pair are two different things (Cooking + Weapon: a cleaver, a roasting fork). **Then:** three effects written in full (72 things) for the designer to check, one test sheet, the rest.

**The subtypes:** the things for each effect (`table.txt` as the stock, 300), then the relic share (R72) again on paper. *Claude's proposals, not answered:* a building effect uses its skill's things; a relic with several bonuses takes the thing of its rarest one when it is made; a rerolled relic turns into a new thing; any star for any subtype.

**The page:** https://claude.ai/artifact/ANrUnFmrj5a6UTJdu9sHTN, first tab Effects for v6 (`ideas.json`, `effects.mts`, `page.html`; to update: copy `page.html` to `raw/page/index.html`, run `effects.mts` from v5/, `check.cjs`, then `publish_files` with index.html, effects.json and ideas.json). Folder 1 is behind main: work in `tools/code-checkout.sh` with `sparse-checkout add` of E-0660 and E-0648's `tiers.txt`.
