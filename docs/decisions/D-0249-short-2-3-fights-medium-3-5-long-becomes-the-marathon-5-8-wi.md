---
id: D-0249
title: "Short 2-3 fights, Medium 3-5, Long becomes the Marathon (5-8) with a healing point midway"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0245]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0020]
sources: []
---

## Context

D-0245 grew every line with quest level, up to 7 fights plus a boss. E-0020 showed that with no HP back between fights, every line with a boss after 3+ fights wins near 0%. Darkest Dungeon camps every 5–7 fights, but its heals reach further (stall healing, food). Our heals are capped at 15% of max HP (D-0115), a cap tuned when there was still a heal between fights (removed by D-0172). The designer, 2026-10-25: "LONG quests in darkest dungeon is way too long. i think do this then: short quest keep to 2-3 battles. Medium 3-5. Long becomes Marathon quests, 5-8, with a "healing point" midway that heals them if they pass a check." Then: "or just healing point is good enough i think. later we can make AI write some texts there for fun."

## Decision

Everything in D-0245 stands (three Shorts while squads are 3; one of each length with squads of 4; lines grow with quest level; pay and XP grow with length and risk) except the fight counts and the Long.

- **Short: 2–3 fights. Medium: 3–5 fights.**
- **Long is renamed the Marathon: 5–8 fights**, with a **healing point midway that heals the squad.** No check.
- The healing point's text is the engine's for now; an AI line can come later.

Claude's working numbers (fights including the boss, which counts as one fight here):

| quest Lv | Short | Medium | Marathon |
|---|---|---|---|
| 1–3 | 2 | 3 | 5 (4 + B) |
| 4–6 | 3 | 4 (3 + B) | 6 (5 + B) |
| 7–9 | 3 (2 + B) | 5 (4 + B) | 7 (6 + B) |
| 10+ | 3 (2 + B) | 5 (4 + B) | 8 (7 + B) |

- The healing point heals every living goer to full HP. It sits after half the Marathon's fights. Stress and injuries stay.
- Pay keeps D-0245's rule: 0.25 a fight, a boss counts 2, × risk (Short 1, Medium 1.25, Marathon 1.5).

## Consequences

- E-0020 is re-run on these lines.
- The heal cap (15%, D-0115) and the removed between-fight heal (D-0172) remain levers if Medium's 4–5 fights prove too long.
- The Marathon's end-of-quest +10 stress (the Long's) carries over.
