---
id: D-1103
title: "After playtest 2: enemy design is next (images, fewer and visible attack mods, faster battles; offline and online); the ladder pays a generic raise of each star 2★ to 5★ once; the Inn follow-up and the icon re-rolls dropped"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: []
amends: [D-1100, D-1102]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, after the compact that followed D-1102, verbatim: "compacted. realign yourself. then (1) inn followup ignore. (2) icon reroll ignore. (3) enemy design should be the next one. pls think and propose. in particular key feedbacks right now: (1) enemy images are basically placeholders right now. (2) this ties to abilities, need to be rebalanced and have less mods (eg -1), and in particular the mods have be to rebalanced and made more visible (with icons hoverable etc so players know what they are). battles are still a bit too slow atm. (3) make sur eprestige ladder gives one each of the genreric +1/2 star of each star level from 2* to 5* (all are only once so its fine) -- this is a btw work. (4) pls think and propose enemy design / battle design concepts. in particular, we want offline and online version. pls design for both (the online one that generate enemy images on the fly won't be coded yet but it'll eventually be). (5) put in TODO: for the offline version we probably want multiple different work sprites so that the sprites are more useful on more mercs."

## Decision

1. **The Inn follow-up is dropped for now** (D-1100 point 31: the Inn as the main early hiring source, the recruit weight refit). The designer: "inn followup ignore."
2. **No trait icon re-rolls** (E-0384's candidates stay as drawn). The designer: "icon reroll ignore."
3. **Enemy design is the next work,** with battle design, for an offline version (fixed art) and an online version (enemy images made on the fly; designed now, not coded yet). The designer's feedback:
   - "enemy images are basically placeholders right now";
   - "this ties to abilities, need to be rebalanced and have less mods (eg -1), and in particular the mods have be to rebalanced and made more visible (with icons hoverable etc so players know what they are)": an attack's mod count one lower (the example), the mods rebalanced, each with a hoverable icon;
   - "battles are still a bit too slow atm".
   Claude's proposal follows in the conversation; the designer rules on it (a later record).
4. **The Prestige ladder pays one generic raise (Raise any skill, +½★ up to its star) of each star 2★ to 5★, once each,** in place of a consumable rung's drawn consumable. Built: `P.prestige.ladder.raises`, written by the paper (balance.md R87): each on the first consumable rung paid at or after the reach of the raise's own level (`P.loot.itemLevel` 'raise:generic'), the two Lv 21 raises on the game's last two consumable rungs: rungs 39 (2★), 62 (2½★), 91 (3★), 119 (3½★), 185 (4★), 278 (4½★), 279 (5★). Claude's: "each star level from 2* to 5*" read as the half stars too (seven raises); the 2★ generic raise exists only on the ladder (loot deals 2½★ up), its level the specific 2★'s cap level (9) + 2 as the other generic stars, its rarity a tier under the 2½★'s (Epic). A test (`ladder-raises.test.ts`).
5. **TODO: several work sprites a unit sheet for the offline version** (future-todo.md FT-022).

## Consequences

- `docs/NOW.md`: the Inn follow-up leaves; enemy design is in flight.
- `--check` clean with R87; 1026 tests pass.
