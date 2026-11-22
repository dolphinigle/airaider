---
id: D-1107
title: "The checks build: engine choices for the reward check, the hazards and the treasure node"
status: accepted
date: 2026-11-23
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0387]
sources: []
---

## Context

E-0387's build spec section 7 (Build 2) puts D-1103 points 153-158 and balance.md R101 into the engine: one reward check guarding the
quest's most valuable loot piece, deterrent hazards, fights paying gold only and a treasure node after the last fight. The spec and
Quest Play's "Skill checks" tables leave a few engine details open; these are the choices made in the build (branch `code/checks`).

## Decision

- **Data:** the reward nodes and hazards are `v5/src/engine/data/checks.ts` (Quest Play's tables as given). A node is a
  `check` with `place` (its name), `prize` (a loot piece or gold; null on a hazard) and `ends` (a hazard whose fail ends the quest);
  the treasure is a node kind `treasure` with its gold and pieces. The old pass/fail gold (`checkReward`, `checkStake`, `checksNet`)
  and the old deal tunables (`checkSkillDeal`, `checkSquadDeal`, `checkSquadSkill`) are gone.
- **Order:** the count is rolled when the line is built (`P.quest.checkCount`); the reward check's prize, node and skill, then the
  hazards' skills and nodes, are dealt once the reward is pulled (board.ts `dealChecks`), the reward check first so the hazards
  avoid its skill.
- **The lean** (as built, `checkSquadMin` 0.5): a skill the board's squad answers, else one the roster answers, else any; within a
  step a skill the quest's other checks took goes last (no repeats while another fits). A prize kind with several nodes: one at
  random among the nodes holding a skill at the lean's best step (the coordinator's audit, from E-0043 r8b's "never a skill nobody
  holds"). A hazard: the skill first among every hazard's, then a hazard that holds it, one the quest has not used first.
- **Most valuable piece:** the pull's drop with the highest `value` (the first drawn on a tie); none: `P.quest.prizeGold` (0.3) × the
  budget in gold, taken off the gold.
- **The gold:** the gold half plus the pull's gold, split evenly over the fights as before; the intermediate fights pay their share
  as they are won, the last fight's share goes to the treasure with every other piece. The paid total for a full win is unchanged.
- **A quest-ending hazard** is decided when the card is dealt (as built: `checkFailChance` 15%, only on a skill the board's squad
  passes at least `gateMinChance`), now on hard and nightmare only, and shown on the card ("a fail ends the quest").
- **A hurting hazard:** each living merc loses round(`P.quest.hazardHp` × its quest max HP), never below 1 HP (no fall, no injury:
  Claude's, flagged). `hazardHp` 0.15 stands in for R100's s (`P.foes.fightShare`, Build 1) until the two builds merge.
- **The Map:** its carrier's effective level × (1 + `P.items.map`), 0.1 (the T1 / T2 +10% rule; was +30% on the odds).
- **The card call** asks no check skills (`checks.n` 0): the engine picks, the AI narrates; a missing line shows the node's name.
  The run call's check lines name the node and say what a fail costs (the prize, the squad's HP or the quest).
- **The treasure never speaks:** the speaking nodes are the line before it (`speakingLength`).
- **The auto-player** prices a check's fail as its stake over the budget: the prize's value, or the whole quest on a quest-ending
  hazard; a hurting hazard 0 (its HP is not priced in gold: Claude's, flagged).

## Consequences

The shown odds (playOut, fight/) still play the fights only: a failed hazard's HP loss is not in them, so the odds read slightly
high on quests with hazards. A failed reward check now loses the quest's best piece (often its only one on easy): the auto-player's
seed 3 runs out of Drink by week 20 (its water and other goods prizes lost), where on the build's base it stood; seed 2 stands.
The expected reward is the budget less (1 − the check's odds) × the prize: a balance question for R101, not settled here. `P.quest.length[d].checks` is unused now (the count is `checkCount`); drop it when Build 1's line change
merges.
