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

(running)
