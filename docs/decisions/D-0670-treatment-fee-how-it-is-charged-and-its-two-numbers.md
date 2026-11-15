---
id: D-0670
title: Treatment fee: how it is charged and its two numbers
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0250]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0662 (the designer, accepted: "healing injury should cost gold like in darkest dungeon, yea?") left the shape's details and the numbers to Claude (D-0645: the balancer has the final say on numbers).

## Decision

- **Charged at the heal**, inside the week's home work (step 3, after the quest's pay is banked, before wages): when a Patient's Infirmary work would finish an injury, `healFee = round(P.roster.healFee.base + perLevel × level)` gold is paid and the injury goes. Short of the fee, the injury's WP fills, it stays, the merc keeps the bed, and the event and report say "X's Y is ready to heal: N gold short (treatment F gold)"; it heals the first week the gold covers it. Several injuries in one week each pay. Gold never goes below zero for a fee (wages still may, D-0298).
- **The numbers: 15 + 8 × level** (Lv 3 39 gold, Lv 12 111, Lv 15 135; E-0250 round 2). 20 + 10 cost the ladder (35 rungs at 120) and hard's odds (49.9%); 15 + 8 brought gold at 120 from 2,641 to 1,560 with every E-0220 / E-0241 line held.
- **Shown in the open** (D-0637): each Patient's fee under its face on the Infirmary ("can't pay" in red when gold is short), the fee beside the merc card's injuries, the End week popup's "treatment −N" chip with the expected gold already net of it (previewWeek runs the heal on its copy) and each unpaid heal on its own line, the report's line per heal; the text UI the same (the building's Patient line, the merc card's Injuries line, `do end`, the report).
- **The auto-player** keeps the fees of the mercs in an Infirmary bed in its gold reserve before any purchase; it beds the injured as before. Keeping every injured merc's fee held gold idle (E-0250 round 1).

## Consequences

- Late gold has a steady sink (about 100 gold a week, 9-12% of quest pay); the opening is untouched (no heal in weeks 3-10 on the bench's seeds; the first fees about 40-60 gold against 500-750 held).
- The WP golden re-based (gold and the injured mercs' weeks move). Design pages: quests.md, base.md, mercs.md, balance.md.
