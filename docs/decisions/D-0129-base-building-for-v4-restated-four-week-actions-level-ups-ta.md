---
id: D-0129
title: "Base building for v4, restated: four week actions; level-ups take no week"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0128]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

NOW.md step 6. The designer, 2026-10-24:
- "For v4 i think its enough as just a LIST of buildings. In full game we might want grid etc. Key buildings: Infirmary for healing, <something> for stress healing, a forge, merchant, recruit, a mine to get materials, what else?"
- Then: "since its just for v4 and simple ill leave to you. the key concept is base building should be another gold sink."
- On D-0127's Mine as a merc job: "mine: not a merc job." D-0128 restated D-0127 with that change.
- On the week actions: "should just be quest, rest, infirmary, tavern for now." This record restates D-0128 with that change.

E-0013 C found that gold piles up once the roster is full (bank 1767 at week 40), so building levels are the late sink. Darkest Dungeon is the model (D-0052): building slots limit how many heroes recover each week, and upgrades add slots.

## Decision

**The base is a list of buildings** (a grid is for the full game). Each building has a few levels, bought with gold. **Every building is a gold sink**, through its use, its levels, or both.

| building | use | levels (gold) |
|---|---|---|
| **Notice Board** | the 3 weekly quests and the reserve slot (D-0122) | none in v4 (full game: more quests, better star odds) |
| **Barracks** | roster cap | more beds |
| **Recruiting Hall** | spend a recruit ticket, see the recruit, then pay gold to hire or turn them away (D-0126) | none in v4 |
| **Infirmary** | treat one injury: gold plus the merc's week | more beds a week |
| **Tavern** | a big stress drop: gold plus the merc's week | more seats a week |
| **Merchant** | a weekly restock of low-tier tickets and more (D-0126) | bigger stock |
| **Forge** | forge a material into gear for gold; upgrade gear with the rare item, which can fail | the highest gear level it can forge |
| **Mine** | produces low-tier material tickets on its own every week; no merc works it | faster output, better tickets |
| **Training Hall** | where level-ups happen (D-0102), for gold that grows with level, like Darkest Dungeon's Guild; it takes no week (Claude's reading) | none in v4 |

- **One action per merc per week, four of them:** quest, rest (free, a little stress relief, D-0125), infirmary or tavern.
- **Slots are the limit.** The Infirmary and the Tavern take only so many mercs a week, so after a wipe the player chooses who recovers first. Upgrades add slots.
- Prices, slots and level steps are tuned in E-0013's economy rerun, against Darkest Dungeon's ratios.
- **Later, outside v4:**
  - rooms that cap merc level (D-0052; v4 has no level cap, D-0122);
  - a memorial for permadeath mode;
  - Notice Board and Recruiting Hall upgrades.

## Consequences

- design/base.md holds the list.
- The forge's gear rules come with equipment design (NOW.md step 5).
