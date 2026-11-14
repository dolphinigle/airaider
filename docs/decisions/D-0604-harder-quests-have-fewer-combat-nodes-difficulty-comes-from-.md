---
id: D-0604
title: Harder quests have fewer combat nodes; difficulty comes from the enemy budget
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A quest's length grows with its difficulty: easy 2 fights and 1 check, medium 3 and 2, hard 4 and 2 (`P.quest.length`, quests.md sketch, D-0305), the boss in the last fight. A hard quest's foes are slightly weaker a fight than a medium's (`difficultyThreat` 1 / 0.97 / 0.92): its difficulty is the number of fights the squad's HP has to last. The designer, 2026-11-14, playtest feedback, verbatim:

> in general harder quests should have LESS combat nodes. the increased difficulty shouldnt come from the length but from higher enemy "budget".

## Decision

(designer) **In general a harder quest has FEWER combat nodes. Its difficulty comes from a higher enemy budget, not from its length.**

Claude's build, the designer may overrule; the numbers are placeholders for the bench:

- **Fights by difficulty: easy 3, medium 2, hard 2; checks: easy 1, medium 2, hard 1.** So easy and medium have 4 nodes and hard has 3. Every quest keeps at least two fights, so the choice to retreat between fights stays. (The sharper version, 3 / 2 / 1 with a hard quest being one decisive fight, is one number away if the designer wants it.)
- **The enemy budget** is one number a difficulty: how much foe (HP and damage together) the whole quest holds, relative to an easy quest; it rises steeply with the difficulty and is shared among the quest's fights, the boss fight taking the larger share. It replaces `difficultyThreat`. With fewer fights a hard quest's foes are much stronger in each fight.
- **The odds stay where the game has them** (the pre-playtest pass, E-0207: quests won easy near 100%, medium low 90s, hard high 80s to low 90s for the squad a sensible player sends; the board's shown odds for hard near 55%): the budgets are fitted to those, then the quick bench confirms the economy did not move (a hard quest's reward budget is unchanged).
- The reward and its drops keep their budget by difficulty; with fewer nodes a hard quest's drops sit on fewer nodes.

## Consequences

- A hard quest is shorter to watch and each of its fights matters more; an easy quest is one fight longer against weak foes.
- A balance change: the class-balance tables, the auto-played games and one quick bench, then the golden regenerated.
