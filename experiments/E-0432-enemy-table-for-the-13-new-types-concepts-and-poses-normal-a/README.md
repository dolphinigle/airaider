---
id: E-0432
title: Enemy table for the 13 new types: concepts and poses, normal and boss
date: 2026-12-02
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the 13 new enemy types of D-1218 get their table rows and poses (16 archetypes x normal and boss) by E-0403's process, passing its checks across all 35 drawn types?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1218, D-1219]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 879): "while waiting pls find artifact that poses / generate the image concepts for the enemies x archetypes and fill in the new ones". The enemy concepts and poses live in E-0403's table (704 rows, 22 types); the Enemy Concepts page (https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK) showed only its first three sample types. The new types need the same rows before any art (E-0431 demos the art). Works if all 13 tables and pose files pass the checks over the 35 types and a side-by-side read finds no repeated ideas.

## Setup

- `writer-brief.md`: E-0403's brief, notes and pose brief apply; faction types are all their faction's race (point 875); Spirit's weak colour `#ffe7a0` (v5 `stage/fx.ts` EL.Spirit, Claude's pick).
- `check.mjs`, `pose-check.mjs`: E-0403's checkers over the union of E-0403's 22 tables and this folder's; quotas merged from E-0403 `quotas.json` and `quotas-g*.json`, every type's Weak/Resist from `d1218-pairs.json`.
- Three Opus writers: g1 Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes; g2 Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde; g3 Zombies, Devils, Celestials, Golems; each self-critiques as E-0403's light critics.
- The moved types' casts (Ghosts, Skeletons, Ensorcelled thralls now weak to Spirit; Constructs to Storm; Spirits to Fire) checked by hand: none casts in its new Weakness's colour.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
