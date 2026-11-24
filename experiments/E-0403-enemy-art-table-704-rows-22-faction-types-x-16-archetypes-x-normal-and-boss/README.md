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

(running) The faction members went through four rounds with the designer (points 288-291) and are approved (point 292); `quotas.json`, `brief.md` and `check.mjs` carry every ruling.

## Next

After the /compact (point 292), in order (Opus agents, at most two at a time):
1. **Writers**, one per group of related types (so near types are written apart by one hand), each from `brief.md`, each passing `node experiments/E-0403-*/check.mjs <slugs>`: W1 bandits, soldiers, slavers, inquisitors; W2 tribesmen, cultists, ensorcelled-thralls, vampires; W3 skeletons, ghosts, demons, eldritch, spirits; W4 beasts, insects, plants, slimes, mermen; W5 greenskins, dragons, constructs, gargoyles. Then `check.mjs` with no arguments (the cross-type rules).
2. **Fresh critics** (a critic brief modelled on E-0354 `critic-brief.md`): four, each over four archetypes, reading that archetype's 44 rows (22 types x normal and boss) side by side for one idea in new colours, recoloured outfits, the same hook in new words, faction fit, the expression rules (notes.md section 4: evil, smiles rare), never goofy; and each type's 32 rows. They fix in place and log `critic-<n>.json`; `check.mjs` stays ok.
3. **The page:** an Enemies tab on the Unit Art Roster (E-0359 `roster.py`, https://claude.ai/artifact/5QZxedoXwV5zCT3rWi5xei): a type picker, rows by archetype with normal and boss side by side, the faction members and palette on top; republish to the same URL; the designer reviews.
4. Then poses (E-0206 rules) only when the designer asks; no image run until the designer allows it (point 289).
