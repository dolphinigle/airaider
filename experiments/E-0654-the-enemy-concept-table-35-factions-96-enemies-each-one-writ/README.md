---
id: E-0654
title: The enemy concept table: 35 factions, 96 enemies each, one writer a faction
date: 2026-12-24
status: done
type: lab
question: Can one writer a faction make a whole faction of enemies that makes sense, 35 times over?
verdict: Yes. 3,360 enemies; one writer a faction makes sense and seldom repeats, but only a reading across factions finds the 10% that two factions share.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2276): write the enemy concepts faction by faction, "while ensuring that they MAKE SENSE. variety is less important here but still good to have. like mercs do them with one writer so they can vary among the rows"; then "do checks after first 50, 200, etc. once done pilot 20 then show me".

## Setup

`faction.py` (its docstring has the commands), briefs `concept.md`, `fields.md`, `reader.md`; rules: `docs/design/unit-art.md` section 13. For each faction:

1. **Draft** (Opus medium, one call): the writer sees the whole faction and leaves out one role a class with a reason, then plans all 96 (16 roles × 3 ranks × 2 versions) in a line each -> `draft/`.
2. **Read** (Opus low): what makes no sense, what comes twice, an elite that is the normal one better equipped. The writer mends those lines.
3. **Fill** (Opus medium, two calls of 48, each seeing the whole draft) -> `table/`.
4. **Read and mend** the full rows the same way.

Then once over all: `across` (20 calls, one a role) finds the same enemy under two flags, `mendacross` has the faction's writer replace the weaker, and every faction is read and mended once more. Code rolls nothing; it checks fields, words and standing rules.

**One new field, `people`** (Claude's): what a man or woman is (Western human, elf, goblin, vampire ...), so the picture prompt can use the mercs' own race words.

## Result

- **`table/<faction>.json`: 3,360 enemies, 35 × 96.** 1,425 men, 1,449 women, 486 monsters. No rule breaks left. Who, look, clothes and weapon average 14, 21, 17 and 7 words.
- **Checks at 48, 192, 576, 1,344 and 3,264 rows.** What they changed in the briefs, in order: smiles at most four a faction; weapons without the scenery they rest on; Skeletons had 17 living necromancers, so the four "dead or made" factions now hold two to four living masters; nobody lacks a limb; small folk are plainly grown and never the seductive ones, none among the Ensorcelled thralls; blood magic without wounds (such pictures were refused before, E-0206); body words by sex.
- **The same enemy in two factions: 332 of 3,360 (10%)**, replaced (a dead wigged judge in Skeletons and Ghosts, a chained dancing bear in Bandits and Slavers, a castle gate as a shield in four). Written among its own faction, each made sense; only the reading across could see it. The replacements were read once more within their faction, not across again.
- The readers name one or two faults a faction at each reading, so a third reading would still find some.

- **The ghost and the zombie of the pilot looked like living people** (the designer, point 2293). The prompt left out the kind of being, and the looks were a living person's. Fixed in E-0653 `enemy.py` (`person`, `foe`, `small`) and by `undead.py` (looks of the dead written again; the ones before in `notes/looks-before-*.json`). Six drawn (`PILOT=pilot-dead`). Haiku, not told what they are (`kind.py`): "human" for both old ones; for the new splashes ghost, ghost, spirit, zombie, zombie-like, and "troll" for the frozen wrestler.
- **Those zombies still looked like sick people** (point 2296). Rot on a human face and a shapely build reads as illness; a skull-like face, bare bone and a lurching body read as undead. Haiku's mark for "nobody could take it for a living person" (`human.py`): 6, 7, 6 before; 9, 9, 9 now.
- **One sample for each of the 35 types**, picked at random among each type's most common kind (`PILOT=pilot-types`), drawn to be kept: `keep.py` -> `drawn.json` (39 enemies with their four tables) and `/mnt/work/airaider-enemies-v6/`. Three splashes were drawn again on the way: an automaton that looked like a goddess, an orc that looked like an elf, a vampire in a bloody bath sheet.

- **Seven types drawn again** (point 2309). Five were people dressed as the thing: written again by `remake.py` with a kind-of-being line a faction (gargoyles 52 beasts and 43 living statues; golems 90 built bodies; plants 44 dryads, 35 walking plants, 13 alraune; eldritch 40 horrors, 48 deep ones; spirits nearly all spirits), rows before in `notes/before-*.json`. Beasts were right in the table, only the pick was a huntress. `thralls.py`: sorcerers 46 -> 12. Naming "a man", an attractive face or a build draws a person in a costume; the material and a monster's outline draw the creature. Haiku (`what.py`) on the 15 new splashes (`PILOT=pilot-kinds`): none taken for a dressed-up person, words scary, majestic or cool, none silly; the marble goddess was drawn again (her carved gown too thin), the flesh golem's sheet too (shield cut off). Kept now: 50.

- **Eldritch, plants and thralls once more** (point 2313): `again.py`, `mend2.py` (rows before in `notes/before2-*.json`; rows already drawn stay). What frightens in Darkest Dungeon is that the body still shows what it was (a pig with a human skull, the possessed soldiers, the captain's crew); ours had been elegant sea life. Examples in the brief came back as rows (three bishops with flower heads, four stags, three lighthouses): nine rows replaced. Haiku on the 14 new splashes (`PILOT=pilot-again`): eldritch and plants "scary" or "majestic", never human; the four thralls "under a spell", 6 to 9 of 10 not in control of themselves (`spell.py`). Kept now: 63.

- **Slimes, constructs, demons and devils again** (point 2326): `again3.py` (rows before in `notes/before2-*.json`), then `overlap.py` for the six factions rewritten since the first reading across. Counts now: slime people 12 of 96, demon monsters 58, archdevils 18. Haiku on the 15 new splashes and sheets (`PILOT=pilot-four`): none a person in costume, no broken anatomy, all sheets four over three with nothing cut off. Kept now: 78.
- **Table 2 for all 3,360** (point 2326): `splashes.py write`, `read`, `across`, `rules`; brief `splash-brief.md` -> `splash/ID.json`. Opus low, one call a faction (96 rows, 90 to 150 s, four at once), about half an hour in all. Drawn enemies keep their pose. The readers named 110 rows inside factions and 185 across them (fencers with a point at the throat, war cries, the same crouch behind a shield); all but the drawn were written again. 51% big movement. **Older rules slip when a brief leaves them out:** 39 rows with riders, too many smiles or blood from a wound, found by `rules`, now in the brief.

## Verdict

Yes. One writer that plans the whole faction, a reader for sense, then one reading across all factions gives a table that makes sense and rarely repeats. Twenty picked at random were taken through tables 2 to 4 and drawn (`twenty.py`, `pilot/`): [Enemy concepts](https://claude.ai/artifact/NFVMaoMWfQ9SuTRMByR2hh). Haiku (`see.py`): no wrong limbs, no second people, all 20 sheets hold seven pictures with nothing cut off and every attack to the right; one sheet was drawn again (a torn skirt showed too much); on two splashes (the ghost attendant, the lantern-shark dancer) it saw no threat in the pose. After three rounds of their corrections (above) the designer accepted the samples (point 2314).

## Next

The designer accepted table 2 and its 20 samples (`PILOT=pilot-poses`, `pick2.py`; point 2331) and wants the other tables written.

**Table 3 is written** (point 2340): six ideas an enemy, about 7.7 words each, in `sprite/<faction>.json`. Brief `sprite-brief.md` (from E-0653 `sprite.md`), steps `sprites.py write | read | across | check | show`. The readers' notes are `notes/sprite-*.json`; the last read, across the factions, wrote about 3,900 of the 20,160 ideas again because another faction had the same one. The blow is written as one movement straight through, so table 4 can cut it into a wind-up and an attack that connect.

**State 2026-12-25:** ten of `pilot-poses` have their table 3 ideas drawn as sheets (`PILOT=pilot-sheets`: `pick3.py`, then `twenty.py art | sheets | draw sheet`; art prompts by Opus low in one call): [Enemy sprite pilot](https://claude.ai/artifact/7YM5u3D3dZWjmT4BfKAbDo) (current Claude account; built with `ONLY=1 python3 -B page/build.py`). Haiku: ten of ten hold four over three and strike to the right, nothing cut off but the construct's beam, which meets the cell line; the orc's cutlass may change hands between wind-up and attack, and it was unsure of the dragonkin's two swords. The designer: "looks good!" (point 2345).

**Table 4 is written for three whole factions** (Ensorcelled Thralls, Mermen, Eldritch: `art/<faction>.json`, 288 enemies), as they asked before the rest: [Enemy art prompts](https://claude.ai/artifact/8pR1ba5wMNQrHxXxsyvznE) (`page/three.py`), four of each drawn (`PILOT=pilot-three`, `pick4.py`). The mercs' way (E-0646): `arts.py write` (six enemies a call with their whole rows, Opus low, 48 calls in about 2 minutes at ten at once), then `arts.py read` twice (code for the rules, a reader a class; only the named lines are mended). About 16 words and one body part a line. Learned: a third of the hurt lines were "knocked back" because the brief said "thrown back by a blow": now "each takes it the way its idea says", and code sends back all beyond twelve a faction; the reader called every torn side bare, so it is now told that daring is wanted. Haiku on the twelve sheets: all four over three, nothing cut off, attacks to the right; it thinks the striking hand changes on three (desert princess, lanternfish wizard, stone colossus). **Devils too** (point 2347: "mermen is a bad choice for mixed", "devils good"): texts and splashes for all 96 on the same page (`pick5.py devils`, `PILOT=pilot-splash`; pictures in `/mnt/work/airaider-splash/pages/enemy2-splash/out`, with 32 Ensorcelled Thralls drawn before the change). The last five, all Animal Masters, were drawn on the API (`api.py`, GPT Image 2.6 Sunburst High, $0.273, 5.5 cents each): the Codex limit was hit at 14:14 on 2026-12-25, reset 2026-12-30 16:20. Not looked at by Haiku yet. The designer on the Devils: "a-ma-zing". Then, on "now demo the other two factions" and "go": **all 96 splashes of the Ensorcelled Thralls and of the Eldritch too**, the last 137 on the API (`api.py all 8`, $7.47, 20 minutes, no refusals; `pilot-splash/api-cost.json`).

**Table 4 is written for all 35 factions** (`art/`, 3,360 enemies; `arts.py write 8`, about half an hour). Eight batches failed because the writer itself called people "young"; the brief now says "adult". The 31 new factions were read twice: the first reading named 299 faults (2,366 lines written again, most of them for length or wording found by code), the second 105 (389 lines); greenskins and dragons had one batch fail and were read once more. About 50 lines are still a word or two over a soft rule. `keep.py` now also keeps `pilot-sheets`, `pilot-three` and `pilot-splash`: **369 enemies drawn**, with their rows locked in the tables. Haiku has not checked the splashes for drawing mistakes. The designer checked them: "all three are good, eldritch very good" (point 2376). The desert king (heavyweight boss a) was replaced by a crocodile siege-breaker, his picture kept in `enemy2-splash/old`; six musclegut dragonkin men became bara crocodiles in all four tables (7 crocodiles of 96 dragonkin men, five musclegut dragons left). The elf knife thrower (thrower elite b) had three arms and was drawn again: her pose crossed both arms overhead, now one is high and one out to the side. Haiku's whole-picture count missed the third arm; three close-ups of the upper body asked for "SURE or UNSURE" came back unsure, so check arms that way. The whole page artifact/NFVMaoMWfQ9SuTRMByR2hh belongs to the Claude account used until 2026-12-25; `page/build.py` builds it again (77 MB, two sends).

**Now: the drawing waits for the final phase (point 2402). Start at [HOWTO.md](HOWTO.md).**

How it got here: on the API only one enemy of each faction and archetype was drawn (point 2378): 434 splashes, $23.66, 38 minutes at 12 at once (`pick6.py`, `PILOT=pilot-one`; page by `page/all.py`: https://claude.ai/artifact/Dg66vKSav1jjVppFtepuPr, slug 66a2d0b1-338a-4be6-b65c-f8aa8411f405). **Accepted (point 2395)** but for insects, beasts, skeletons and the slavers' captives, which `redo.py` wrote again through the four tables (151 rows, the rows before in `notes/before3-*.json`), 20 drawn again. Thirteen more slavers then became captives, 48 to 48 (point 2398, `redo.py half`; none was drawn). Three sample sheets by `sheet_api.py`, 6.7 cents each (`pilot-one/sheet-cost.json`), accepted: "ok looks fine". Haiku on them: four over three, nothing cut off, two arms, the blow to the right; the mantis-fly has no wings in two pictures, some of the wolfkin's chain links float.
