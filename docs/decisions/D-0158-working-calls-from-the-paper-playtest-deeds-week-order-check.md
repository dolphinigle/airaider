---
id: D-0158
title: "Working calls from the paper playtest: deeds, week order, check threshold, ticket nodes, stress sizes, small rules"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

E-0015 run 1 found rules that design/ doesn't set. The designer left deeds to Claude ("eh up to u", D-0157). The rest are engine and tuning calls, adjusted by playtest.

## Decision

- **Deeds (Prestige, D-0134), paced to D-0157's squad ramp:** II win 2 quests · III (unlocks squads of 4) win 2 quests with 3 mercs · IV win a 2★ Medium quest · V beat a boss quest at Lv 5 · VI–X beat a boss quest at Lv 6–10, with a star from Tier VII. Legendary tiers stay gold only.
- **The board deals squad size at the cap:** 2 for the first quest, 3 after, 4 from Tier III.
- **The week:** at its start the player sets each merc's action (the quest, rest, Infirmary or Tavern) along with the quest; the quest runs; then a free shop phase (Training Hall, Recruiting Hall, Forge, Merchant, Prestige) costs no merc-week. The reserved quest has its own slot; 3 fresh quests come each week.
- **Check threshold:** heads needed T = ceil((9 + L) / 2) + (★ − 1), for quest level L and stars ★. An untrained on-level merc passes about half the time; the skill's level adds coins.
- **Tickets are pinned to nodes** when the quest is made and shown in the preview; a boss holds one. Gold is split evenly over the nodes. This is what a retreat keeps.
- **Stress sizes:** ally downed +15, downed +10, crit taken +5, a failed check +5 (when its fail outcome isn't already stress), a Long quest's end +10; rest −8; foe stress attacks 8 on one merc, 4 on all.
- **Small rules:**
  - every merc starts each quest at full HP; injuries and stress carry;
  - speed ties go to the merc, then to higher DEX;
  - a two-attribute average rounds half up;
  - Greedy and Temperate scale the squad's quest gold, like CHA;
  - a quest at or above the merc's level gives one quest of XP;
  - the quest level from the roster median rounds down; Mine and Merchant materials are at the roster's median level;
  - the starting mercs are rolled like recruits, 1★–2★, free (D-0157 makes them melee).

## Consequences

- design/quests.md, design/base.md, design/mercs.md carry these.
