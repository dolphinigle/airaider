---
id: D-0133
title: "Economy price sheet for v4"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0270          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer:
- "make sure the sinks are real. pls consult darkest dungeon";
- "merchant should sell stuffs at a premium";
- "you need to come up with a way to "value" tickets/materials";
- the base building numbers were left to Claude (D-0129).

E-0013 C2 priced the whole system: 80 weeks × 1000 runs, with sensible, greedy and cautious players, calibrated to Darkest Dungeon (`research/dd-economy.md`). A self-check on fresh seeds held.

## Decision

The unit is **P(L) = 100 × (1 + 0.25(L−1)) gold**, the value of an on-level 3★ Medium quest.

**Items**
- **Ticket value:** 20 gold × 1.3 per half star above 1★.
  - Recruit tickets: 1★ 20, 3★ 57, 5★ 163.
  - Material ticket: 0.15 P(L) on the same curve.
- **After a pull:**
  - hiring costs 0.25 P(median roster level), on the star curve;
  - a material costs 1 × its value.

**Merchant**
- Sells at 2 × value.
- Stocks 4 items, +2 per building level.
- Always holds one plain 1★ recruit ticket, so a wipe never locks the player out.

**Recovery and growth**
- **Infirmary:** treating an injury costs 0.10 P(merc level). Darkest Dungeon's 0.15 sent greedy players into a spiral 14% of the time.
- **Tavern:** −50 stress costs 0.25 P(merc level), Darkest Dungeon's ratio. Calming a full party costs about one quest's pay.
- **Infirmary and Tavern slots:** 2 a week, +1 per level.
- **Training Hall:** a level-up costs 0.10 P(the new level).
- **Forge:** 0.2 P(gear level) on Darkest Dungeon's 1 : 2.3 : 4 : 8 ladder. This is a stand-in until equipment design.
- **Building levels:** 0.4 P(company level) × 1.8^(level−1). No building goes above the Prestige tier.
- **Mine:** 1 material ticket (≤ 1★) every 2 weeks; each level adds +0.25 tickets a week and +½★.
- **Barracks:** 6 beds, +2 per level.

**Start:** 3 mercs at Lv 1 and 100 gold.

**Results for a sensible player**
- Fixing a 4-merc Long wipe costs 2.5 weeks of income, plus 3.6 weeks of lost pay.
- Spirals: 0.5% (greedy 4.2%).
- Recovery takes 35% of spend. The bank stays at 1.7–2.1 weeks of income through week 60.
- 5★ is the best-EV pick only 39% of the time.

## Consequences

- **Known gaps for v4:**
  - **The merchant isn't a real sink** (1% of spend; the premium makes no difference). The Mine and Merchant buildings never get upgraded. Equipment design can fix this by making the forge hungry for materials.
  - **Hiring is never the main early sink,** because there are only about 3 early hires.
- **Prestige prices are in D-0134** (proposed).
- Equipment design replaces the forge stand-in, then this sheet is re-run.
