---
id: D-1185
title: Enemy Resist has no star: a flat x0.5 on the resisted element's damage, as Weakness is a flat x2
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1000, D-1006]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1000 gave the quest mods stars and the enemy type's Resist a steep per-star cut (x0.7 / 0.5 / 0.3 / 0.1 / 0.01 at 1★ to 5★, Immune folded into the top stars); D-1006 (with Claude's reading of "half a star of spread") dealt the Resist's star by difficulty: easy 1★, medium 1-1½★, hard 2½-3½★, nightmare 3½-4½★ (`P.quest.modStar`, `Quest.stars`, `P.fight.modStars.Resist`). R99 had already taken the stars off the counter mods, so the Resist was the one star left on a card. The designer, 2026-11-30, verbatim (D-1103 point 746):

> enemey reisstances having star is not good. pls remove and just make resistance = halve damage.

## Decision

1. **Resist is a flat x0.5** on the resisted element's damage, as Weakness is a flat x2: `P.fight.typeResist: 0.5` beside `P.fight.typeWeak: 2`. The fight, the estimate and the matchup words read it.
2. **No Resist star anywhere:** the board deals none (`P.quest.modStar` and `P.fight.modStars` are gone; `Quest.stars` and `FightInput.stars` dropped, Resist was their only use; `STARRED_MODS`, `starValue`, `modStar` and `modValue` deleted). The web card's Resist chip has no star row and its tip reads "x0.5"; the text UI writes "resists Fire (x0.5)"; the AI prompts never named the star (unchanged).
3. **Immune stays gone** (never dealt; `Quest.immune` stays false).

## Consequences

- **The paper (balance-paper only, no bench):** no row priced the Resist. R89-R100 build the foes from the balanced squad's untyped damage, and tools/balance never read `P.fight.modStars` or `P.fight.typeWeak`, so the flat x0.5 moves no derived number. balance.md R99 now carries the Resist's line with the designer's words: was x0.7 on easy, x0.7-0.6 on medium, x0.4-0.2 on hard, x0.2-0.055 on nightmare; now x0.5 on every card. `node tools/balance-table.mjs --check --fresh` flags the same rows as before (R35, R38, R87, apply's start.gold / start.stock).
- Hard and nightmare cards' Resist bites less than before (x0.5 against x0.4-0.055), easy and medium cards' more (x0.5 against x0.7-0.6). Swapping damage types against a Resist still pays; a squad no longer stalls on a nightmare Resist alone.
- Pages: combat.md (Type multipliers, the battle-mod table, No Immune roll), quests.md (Mod stars), balance.md R99. Tests: fight.test.ts (a resisted hit is half), quest-mods.test.ts (no card deals a star), balance-r7.test.ts.
- **The RNG stream moved** (Claude's): the board no longer draws the star, so every later draw shifts. The seeded pins were re-pinned (chronicle, world-map, relations' kin, faction-deals, factions' value lane, events-part2's debt counts and raid camp). relations' 30-week autoplay moved from seed 2 to seed 9: on the new stream seed 2's company died of thirst at weeks 27-29 (one seed, not a balance reading; with the old stream kept by a dummy draw it lived), leaving no card to read. quest.test's value-budget check now compares with the budget as paid (`rewardBudget`, the quest's ±5% roll, D-1103 point 628): the new draws reached a roll the dealt budget's drift missed.
- D-1000 item 2's Resist row and its "Immune folds into Resist's top stars" reading, and D-1006's Resist star by difficulty, are superseded here.
