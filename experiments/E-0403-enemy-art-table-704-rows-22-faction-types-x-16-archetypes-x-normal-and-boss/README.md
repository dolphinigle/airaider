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

## Next

The table stands (point 299: "ok sounds good"). Retune done (76 rows, `retune.json`; monsters attractive 32, cute 21; women athletic 10%); `stats.md` current.

1. **Poses** (point 299: "next is posing right? again, pls check merc posing rules. again, this will later be redone so just do a light pass on critics"): read E-0206 `pose-writer-rules.md` in full first (one cell per pose, only the attack spans two; 15-30 words, feet named, the weapon in every box, narrow boxes upright, raised things at head height or below, wind-ups inside the figure's width) and E-0401's README and `specs.json` (its poses for 18 foes, the enemy face line, the third foe layout's ten boxes, the designer's rulings 274-286). Writers by the same five type groups (Opus, two at a time), `poses/<slug>.json`, plus a small code check (every row's boxes, word counts, banned words); then ONE light critic pass (point 299).
2. Then the designer's statistics and a few samples; no image run until the designer allows it (point 289; about $20 a version on Batch).
3. Optional: the Enemies tab on the Unit Art Roster (E-0359 `roster.py`).
