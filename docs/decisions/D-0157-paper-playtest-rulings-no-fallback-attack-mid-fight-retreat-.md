---
id: D-0157
title: "Paper playtest rulings: no fallback attack, mid-fight retreat, squads fill ranks from the front, melee starters, squad-size ramp, tickets for future loot"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0131]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

E-0015 run 1 (Claude's paper playtest) raised four design gaps: dead turns and an unwinnable fight (a lone archer against a rank-1 foe), no mid-fight retreat, an archer with nothing to do in a 2-merc squad, and unwritten deeds. The designer, 2026-10-24: "(1) eh its fine. darkest dungeon also has that. game over is the game. (2) sounds good. (3) … i think allowing empty ranks will cause balancing issues because skills like pull/push may lose its core value. I think just make you start with melee unist until you hit 3 ppl is 'good enough'. (4): eh up to u. (5) put in design docs that relics / captives likely use the ticket system too. … (6) small fights should be balanced that we are using small squad. but in general we want squad of 2 only for the first 2-3 quests, then 3 squad for the next 2-3, then 4 after that always ideally. so no need to fuzz over this too much." Then: "ok actually: first quest only: 2 ppl. starting from second quest always 3 ppl at min".

## Decision

- **No fallback attack.** A merc whose abilities can't reach has nothing to do, and a fight can be lost that way. That is the game (Darkest Dungeon has it).
- **Mid-fight retreat:** the squad may retreat at the start of any merc's turn, with the retreat pay of D-0131 (gold and tickets found so far, +20 stress each, no new injuries).
- **Squads fill ranks from the front, with no gaps.** A squad of n stands in ranks 1 to n, in the player's order. Empty ranks would take the value out of push and pull.
- **The three starting mercs are melee:** each one's starting weapon or magic skill is usable from rank 1 or 2. This covers the first quest; from a squad of 3, a merc in rank 3 can use back-rank skills.
- **The squad-size ramp:** the **first quest takes 2 mercs; every later quest takes at least 3**, and 4 from about the 4th–6th quest on, ideally always. No 1-merc quests. Small-squad fights get light balance attention only.
- **Everything in D-0131 stands except its squad sizes** (1–2 at Tier I, 3 at II, 4 at III, and the one-merc quest's lone foe): squad size now follows the ramp above, with 4 unlocked at Tier III.
- **Relics and captives,** if they come back, likely use the ticket system too (a ticket found on a quest, pulled at the base).
- Deeds are left to Claude (D-0158).

## Consequences

- E-0015's proposed fallback attack is dropped; mid-fight retreat is the way out of a stuck fight.
- Deeds and the board deal squad sizes to match the ramp (D-0158).
- design/quests.md, design/base.md and design/mercs.md follow.
