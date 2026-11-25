---
id: E-0403
title: Enemy art table, 704 rows (22 faction types x 16 archetypes x normal and boss)
date: 2026-11-24
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the enemy table be written the way the mercs' was (counts, writers, a code and colour check, fresh critics comparing pairs), with each type a faction of mixed members, the enemy expression rules and a faction palette, so every row is ready for poses?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 286): "create the full (enemy type x archetype x [normal, boss]) table, mirroring how we do it for mercs. we want pallete color, expression, and variations." Then point 287: types are factions ("in a dragon, a dragonkin servant. for slaver, can have a warrior thrall"), with clear notes from the merc table and the expression differences between mercs and monsters; points 288-289 trimmed the factions (no dogs or hounds outside the Beasts, no riders, members by fit with no shares, minor members about a tenth), made enemy personas few and evil, the mercs' body spread an inspiration only, no bulge, and a colour scheme shared by at most 3 units of a faction. The run works if all 22 tables pass `check.mjs` and a fresh reader's pairwise audit, and the designer approves them on the roster page. No images are drawn here: the art run waits for the designer's permission (point 289).

## Setup

- `notes.md`: the merc table's method, variation rules, palette and the expression table (mercs, enemy people, monsters), and what is new for enemies.
- `quotas.json`: per type its members (main, minor), the faction palette (five swatches; the three sample types' from the Enemy Concepts page, the other 19 Claude's), the cast colour (never the Weakness's), the body leanings; the mercs' body spread for information.
- `concepts-sample.json`: the Enemy Concepts page's 96 concepts (Greenskins, Inquisitors, Slimes), exported.
- `brief.md`: the writers' brief. `check.mjs`: the code check (fields, the pair, faction mix, people and monster rules, youth, modern, goofy, slave, rider and hound words, smiles, families, twists, colours).
- The plan: Opus writers by groups of related types, then fresh critics comparing each archetype's 22 rows across types and each type's 32, then an Enemies tab on the Unit Art Roster page.

## Result

(running) The faction members went through four rounds with the designer (points 288-291) and are approved (point 292). Five writers wrote the 704 rows (W1-W5, each type group passing `check.mjs`); `check.mjs` gained the cross-type cap (one archetype-and-rank persona family in at most 4 types). Two critics made a quick pass (point 297: "dont spend too much time ... we're going to redo them when we get the male/female later"), 56 rows changed (`critic-1.json`, `critic-2.json`), all checks ok; critics 3-4 dropped. First statistics (`stats.md`): 492 people (272 men, 220 women), 212 monsters (fearsome 124, cool 84, attractive 2, cute 2); the designer (point 298): too few attractive and cute monsters, women athletic too high.

**Poses (D-1103 points 299-300).** `poses-brief.md` (E-0206 `pose-writer-rules.md` for enemies: the third foe layout's nine written boxes, a boss's splash expression and pose, no painted effects, the enemy faces), `pose-check.mjs` (row order, slots, 15-30 words, held things in every box, feet or base named, narrow-box reach, wind-ups inside the figure, effect words, faces, tongue-out, splash sameness). Five Opus writers by type group wrote `poses/<slug>.json` for all 704 rows; three light critics (`critic-poses-brief.md`; logs `critic-poses-1..3.json`: 346 edits) fixed what would draw wrong: oversize companions, mounts, bodies and gear brought down to fit one cell (in the table), hip-high slits to mid-thigh or an undergarment, carried helms off, repeated moves rewritten. `pose-check.mjs` and `check.mjs` ok on all 22 types.

**Samples (point 300: "get 4 enemies sampled ... two bosses and two non bosses"; "for this sampling youc an use synchronous").** `sample.mjs` draws table rows with E-0401's builders on the direct API, gpt-image-2.5-sunburst medium, transparent: the Rapier Duchess (Vampires boss, person) and the Lashing Dark (Eldritch boss, attractive monster), each splash then sheet from it; the Brute hammerer (Demons) and the Thorn sprite (Spirits, cute) sheets. A cold reader of the six prompts found faults fixed by class in E-0401's builders: the corpse line (now a narrow heap), the no-glow line against eyes the subject names, torn clothes against "every layer opaque", the splash naming wingtips, tail and jaws a figure lacks, the squad drawn in the splash, the rim light as a halo, a monster's hurt mark in its own material; and per row in the table and poses (a body line read as a second person, the rapier out of its narrow box, a roar facing away). Also found: a line comment in `demo-splash.mjs` had dropped the boss splash's face, expression and personality since 5a4a3b9ba (fixed). Per-sample wording in `sample-names.json` (personality as traits; a natural weapon "its own"): the table needs the same in its redo. All four sheets cut to ten boxes on real transparency (50-68% clear); both splashes clear of the edge. Cost $0.17 direct (`cost.json`). Page: https://claude.ai/artifact/EFtfhAMAePq393wuTtThgX (built by hand into `sample/samples.html`, gitignored). Claude looked at one contact sheet: the Duchess's corpse lies flat, the hammerer drops his hammer when damaged, the sprite's thorns are drawn flying.

**The normal foes drawn and wired (D-1103 points 307, 314).** `run.mjs` (Batch, one batch a type, run n1): 350 of 352 sheets for $5.30; the image API refused two (the Elf leash-mistress, the Black-rose vampire), reworded and drawn direct by `fix-refused.mjs` ($0.06; the Elf brute-charmer). `wire.sh`: each sheet named by its type and archetype, cut by v5/scripts/cut-foe-sheets.py (352 of 352, ten boxes each), read by tools/fx-read.py on Haiku (352 reads, $2.60 at list price on the subscription), the frames and reads in `/home/irvan/airaider-assets/foes/arch` behind the gitignored link `v5/public/img/units/foes/arch` (216 MB, like the location art), the index `v5/src/web/foe-arch.json` (cm, scale). The game draws each foe from its type and archetype's sheet (`foeArchSheet`), a boss from its archetype's normal sheet with that sheet's idle frame as its intro picture; a GUI run (seed 7, medium) played through with the new sheets, no console errors.

## Next

The table stands (point 299: "ok sounds good"). Retune done (76 rows, `retune.json`; monsters attractive 32, cute 21; women athletic 10%); `stats.md` current.

0. **Now:** the designer's read of the four samples.
1. **Poses (done above)** (point 299: "next is posing right? again, pls check merc posing rules. again, this will later be redone so just do a light pass on critics"): read E-0206 `pose-writer-rules.md` in full first (one cell per pose, only the attack spans two; 15-30 words, feet named, the weapon in every box, narrow boxes upright, raised things at head height or below, wind-ups inside the figure's width) and E-0401's README and `specs.json` (its poses for 18 foes, the enemy face line, the third foe layout's ten boxes, the designer's rulings 274-286). Writers by the same five type groups (Opus, two at a time), `poses/<slug>.json`, plus a small code check (every row's boxes, word counts, banned words); then ONE light critic pass (point 299).
2. Then the designer's statistics and a few samples; no image run until the designer allows it (point 289; about $20 a version on Batch).
3. Optional: the Enemies tab on the Unit Art Roster (E-0359 `roster.py`).
