---
id: E-0707
title: combat thralls by fighting style, two looks each
date: 2026-12-27
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the E-0564 chain fill the missing combat thralls (2 looks for each race, gender and fighting style, D-1103 pt 3142) at the quality of the rows that exist?
verdict: "Yes: 663 new combat thralls written at the length, mix and plainness of the old rows; with the 321 existing places and E-0705's 24 every style has its 2 looks. Waits for the designer's word."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3142 splits the combat thralls by fighting style, 2 looks for each race and gender. The 362 of E-0564 were written for four classes, 5 each, so many styles have nobody. The designer: "for combat thralls, go ahead and spawn a subagent to do the table for these. pls ensure they use the same quality / instructions to write into the table, we want the same level of quality for them." Can the same chain (unit-art.md quoted whole, Opus at medium writing, Opus at low reading) write the missing ones, so that a reader cannot tell them from the old? Text only: no pictures, poses or places. Beast form (humans, elves, orcs; 24 rows) is left out: the main session does those with the designer.

## Setup

Everything ran on the Claude subscription (local `claude` CLI, Opus; medium effort writes, low reads), at most three calls at a time. The instructions are E-0564's own: `combat.py` imports its `unit_table.py` (unit-art.md quoted whole), its `final_check.py`, `final_read.py` and `final_fix.py`. No picture was drawn or looked at.

1. `sort.py read`, `apply`: the 362 existing combat thralls sorted by style, two independent readings; the 56 doubtful looked at, 17 settled by hand (`sort-fix.json`) -> `styles.json`.
2. `./chain.sh man|woman RACE..`: a table's missing lines drafted together against everyone who stays (`draft`), counted by code, read side by side and tuned (`review`), written out (`write`), outfits compared over the table (`outfits`), long lines shortened (`trim`).
3. `cross.py man|woman read`, `./fix.sh man|woman RACE..`: the repeat read over the nine races, by style and by archetype; only new looks change. Then once more with `read 2`, for pairs that touch a changed look.
4. `last.py check`, `read TABLE`, `fix TABLE`: the last checks of E-0564, old and new rows together.
5. `show.py TABLE`, `show.py random 40 707`: rows to read. `combat.py check`: the shares.

The prompt was corrected after the pilot of ten (the old life opens with A or An, work verbs, nobody called young, the heavy looks' signature pieces shared out) and after the first two full tables (word counts for each field: they came out a third longer than the old rows; the sentences too often "who fights with").

## Result

**Places.** 321 of the 362 existing thralls fill a place, 41 are a third or later look of their style and stay. 663 new rows: melee 213, ranged 93, magic 170, spirit 187.

| | Northerner | Westerner | Easterner | Southerner | Elf | Orc | Wolfkin | Catkin | Dragonkin | All |
|---|---|---|---|---|---|---|---|---|---|---|
| Men | 36 | 37 | 37 | 38 | 36 | 37 | 38 | 40 | 38 | 337 |
| Women | 36 | 34 | 34 | 37 | 34 | 36 | 40 | 36 | 39 | 326 |

**Where:** `tables/<race-gender>/rows/thrall-<style>.json`, ids `thrall-<style>-1`, `-2`, the fields of E-0564's rows. A style with one existing look has only one new id. `draft.txt` is the short form of each table.

**What the checks found and what changed**

- Side by side in the table: 203 lines tuned before they were written (the pilot rows excepted).
- Repeats over the nine races: 160 people and 33 outfits made new in the first round, 36 and 10 in the second. The changes of the second round had no third repeat read; code finds no name, sentence, face, outfit or old life twice among the new rows.
- Last read: 7 small contradictions in 663 rows (a charm "at the belt" with no belt, "winged" with no wings), all fixed.
- By hand: three old lives that stood twice, one name, two "younger" opponents in the work lines, one "leather".
- 40 rows read at random by the writer of this record: nothing to fix.
- Shares of all thralls together sit within about 1 point of section 9's guide (rags 50 / worn-out 50; restraints none 19 to 21, heavy men 19, women 12.5; bodies within 1 point).
- Length in words, new against old: clothes 51 / 49, face 42 / 43, kit 16 / 15, body 23 / 23, restraint 21 / 23.

**Choices of Claude's:** `work` follows unit-art section 4 (Mage, Priest, Gladiator, Marksman), not the older trades of the 362. E-0359's "no animals on a thrall" gives way for the Animal companion style only (real grown animals).

**The splash pilot (2026-12-28, D-1103 point 3192: "ok pilot 10 from this then.").** Ten at random over the nine races, both genders and the four classes (`pilot.json`). `splash.py write` (E-0620's accepted thrall brief, all ten side by side, one Opus low call) -> the art concepts `splash/pilot.json`; `read` (a fresh reader: seven notes, two slips and a chain mended, the others are allowed by unit-art section 6); `prompts` (E-0564 `lean`); `draw.sh` on the Codex subscription, about 90 to 200 s each, none refused; `look.py` (Haiku): no broken limb, every restraint there, no text. Small differences: the cheese maker got a beard, the highwayman's coat is open. Pictures in `raw/pics`, on the page's first tab. *Claude's:* no bulge words for the large-bulge men, as in E-0705. The designer: "they look ok" (point 3195). **Mended after:** the reader was not shown the keepsakes, so it called the wolfkin shooting teacher's green ribbon bracelet a slip and it was taken out; it is her keepsake, back in her line, missing in her pilot picture. The reader sees keepsakes now.

**Five wolfkin men (point 3195: "draw 5 male wolfkins").** `SET=pilot-wolfkin python3 -B splash.py write | read | prompts`: at random, five dispositions, all four classes; the writer is told the 306 pictures the wolfkin men already have; each is named by his own animal (one fox, four wolves). On the page's first tab. Haiku: limbs, restraints and faces right in all five. Two drawn twice (the first ones in `raw/pics-was`): tiny fairies come out with childlike faces, and "chapel" in a name drew a gold cross. **For the full table: fairies in a splash are floating lights or plainly grown figures, and a name with a religious word gets another one for the picture (`called`).**

**All 663 art concepts (2026-12-28, point 3201: "yup write them. they seem ok. the usual quality pls").** `all.py`, one process a table (`raw/tables.txt` lists the 18): `write` (all thralls of a race and gender side by side, told every picture that race already has) -> `splash/tables/`; `count` (code); `read` (a fresh reader: true to the person, alike in the race, faces); `cross man|woman` (all races side by side); `pick_cross.py` (one of each pair, never a pilot) and `redo`; `recheck.py` (only what changed). `prompts TABLE` and `join` build all 663 prompts and `art-concepts.json`.
- First read: 33 faults of fact (19 of them the wolfkin men's chest fur), 71 lookalikes in a race; the first look over all races named 90 people. Three more rounds of rewriting, about 260 pictures in all, each read once more; the last faults mended by hand.
- Left on purpose: about ten loose pairs of different races (two who lie on their dragon, two who draw a bow at the viewer). No plan, place or pose stands twice.
- The mix: movement 42%, attitude 37%, quiet 21%; at the viewer 67%, low 25%; no shape over a sixth of a table.
- Building every prompt before asking caught what reading did not: tails the prompt missed or told twice, two horns on a tyrannosaurus who has none, holy words in 30 names that could draw a cross (now cut from the painter's name only), fairies (now told to be grown).
- The gate has the full table and refuses to draw until the designer's yes stands in D-1103. Page, second tab: https://claude.ai/artifact/JDXvFhiEU7bAuv5CrVMqy1.

**All 38 wolfkin men (2026-12-28, point 3218).** The 33 not yet drawn, five at once, about 95 seconds each, no failures. Haiku on all 38: no broken limbs, no text, no crosses, nobody childlike; restraints there. Small differences, all left: some shirts and coats hang open that were ordered closed, the dark tunnel is lit by lanterns, one lion fighter has a second wrist cuff. On the page's first tab. Some wolfkin women were already started when the designer said "no just the men pls": the new ones lie in `raw/pics` (blood-1, dark-1, dual-wield-2, fae-2, fire-2, natural-weapons-2), not looked at and not shown. The shooting teacher (`wolfkin-woman~thrall-crossbow-2`) was drawn again; her bracelet still does not show clearly, and she stays as she is.

**The sprite lines of all 663 (2026-12-28, point 3223: "looks fine. okgo ahead and create tehs prites for everyoen").** `sprites.py` runs E-0646's own briefs, pools and readers from the play folder over these rows: `concept` (eleven ideas each, ten people of a table side by side), `read` and `fix` twice (against each other and everybody already in the table), `again` (the painter's lines), then `sprites_sheets.py final` (rules by code) and `ready` (prompts and inputs for whoever has a splash and no sheet). Two additions of Claude's to the briefs: the restraints stay on in every picture and limit what the hands can do; the sense reader sees the restraints.
- Named by the readers: 2,863 of 7,293 ideas in round 1 (39%), 1,444 in round 2 (20%), all written again; no third read. Higher than E-0646's 33% and 12%, because here a new idea is held against about 340 people instead of its own group.
- **What the readers let through and a word search found:** 18 people who rode their animal or dragon (nobody rides), 24 with a kitten, piglet, lamb or other animal's young, 13 "like a baby" or "like a boy". Mended in `sprites/mend.json`. Search for these words after every writing run.
- **A crash that did not show:** `import check` took another experiment's `check.py`, both reading rounds died at once and the chain went on to the lines. It loads the file by its path now, and `sprites2.sh` stops when a round fails.
- **Sheets:** `xargs -P 6 ./draw.sh sheet-ID raw/in/template.png raw/in/ID.png` on Codex, about 75 seconds each; `sheetlook.py` (Haiku), figures counted by E-0646 `page/count.py`. A sheet needs its splash: 53 of the 663 now, the rest after the reset. **The first 53 are drawn (2026-12-28), none refused, shown on the page, waiting for the designer's word:** fourteen figures on all 53 by code; Haiku saw no extra or missing limb in the ten poses, no childlike figure and no cross. Left as they are: small props that differ from the line, thin ankle and wrist cords too small to confirm on a few, the same leg forward in both walking pictures on about ten (Haiku's reading, not measured), a crook that crosses into the next cell on `wolfkin-man~thrall-dark-2`.

## Verdict

The chain fills the missing thralls at the level of the rows that exist. The designer said yes to the pilot pictures (points 3195, 3201); the full art concept table is accepted (point 3223).

## Next

- **After the reset (3 January 2027, 10:34):** `draw.sh ID` for every id of `art-concepts.json` not in `raw/pics` (609 splashes, about 7% of a week), `look.py`; `wolfkin-woman~thrall-fae-2`'s fairies may look childlike: draw her again first. Then `python3 -B sprites_sheets.py ready` and the sheets of `raw/sp/todo.txt` (about 7% more), `sheetlook.py`.
- When the game reads them: join these rows with E-0564's by `styles.json`. The disposition mapping of D-1253 was made for groups of five and is not redone for groups of two.
- Old rows only, seen on the way and left: gentle giant (Spirit of nature), wild barbarian and berserker (two-handed heavy, men) and berserker (dual wield, women) each stand in four or five races.
