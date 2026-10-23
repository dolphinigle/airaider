---
id: D-0122
title: "Quest board: three quests a week with level, stars and expiry; reserve one; losing injures; mercs quest, rest or heal each week"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Step 4 of the plan (NOW.md): quest design. The designer's brief, 2026-10-24, answers D-0054 (deadlines), D-0055 (how quests appear, recruiting) and D-0024 (what an injury is). The numbers and the shapes it leaves open are Claude's to propose (E-0013).

## Decision

The designer's words: "lets keep it simple for now, 3 random quests are offered each week and you choose one? the quests have LEVELs and STARs. they have expiration. you can RESERVE at most one quest, unreserved quests will expire if not picked, reserved quest will only expire once their expiration is due." Then: "if you have a reserved quest and you reserve another, it "replaces" the reserved quest slot. (quest reresvation/expiration is the MAIN "time pressure" mechanic)"

- **The board:** 3 random quests a week; the player takes one.
- **Each quest has a level, stars and an expiry.**
- **Reserve:** at most one quest at a time. Reserving another replaces it.
  - An unreserved quest that isn't picked expires at the end of the week.
  - A reserved quest expires only when its own expiry is due.
- **Reservation and expiry are the main time pressure** (this fills D-0054).
- **Losing a quest injures the goers** ("in darkest dungoen, failure = death. here, lets just put INJURY on the goers"). An injury is a trait, and there are many injury traits. The infirmary heals them.
- **A merc's week, Darkest Dungeon style:** go on the quest, rest (do nothing), or get healed. So losing a quest costs gold: the squad must be healed and stress-healed.
- **The engine holds the numbers, the AI writes the flavor,** as for encounters (D-0120).
- **Light, action-focused writing,** not novel-like ("v3 tried novel like and it didnt work").
- **Images:** AI-generated later; placeholders for now (generation costs tokens).
- **Rewards:** mainly gold, rarely materials (for the forge). Relics and captives are out of the v4 prototype.
- **No merc level cap in v4.** Base buildings that raise the cap are out of v4 but remembered (D-0052).
- **Recruiting in v4:** a gacha for a new recruit that costs gold.
- **v4's job is the core loop.** Base building stays minimal ("v4 base building will be minimal i think, once we get the core loop done … we can refine those").

## Consequences

- design/quests.md gets the board, reserve and expiry rules; design/base.md starts with the week actions, the infirmary and the recruit gacha.
- Open for Claude's proposal (E-0013): what a star means, expiry lengths, node lines by quest size, check-node outcomes, retreat, failure pay, injury traits and their costs, gold numbers, the writer prompt.
