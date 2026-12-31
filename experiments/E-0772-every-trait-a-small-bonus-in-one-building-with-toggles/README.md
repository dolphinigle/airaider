---
id: E-0772
title: every trait a small bonus in one building with toggles
date: 2026-12-31
status: done
type: sim
question: If every trait gives +10% work in one building with toggles, are all buildings covered and how much does it change?
verdict: All 32 buildings are covered, +1.2% work on average; accepted. The efficiency table counts the traits as 1 / 2 / 3 / 4 / 5%, paid by the gold levels
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-31: "i think we should give each trait a minor bonus effect, eg +10% effecieincey on <buliding with toggles>. can you create the list of all TRAITS (not just personality) and all buildings with toggles? then give your intiial suggestions with statisic (eg how many buildings have traits that work on them). for immersion". A first suggestion, not a ruling yet: nothing in the rules changes before the designer says yes.

## Setup

- `traits.py`: the one source. The 32 buildings with toggles (points 2562, 2564: the Thrall Exercise Yard is left out, as for relics) and 62 traits (115 at first; race and fighting style are out by point 4090, body traits by 4097, moods and marks by 4102), each with its building, why, and what it does today.
- The bonus is on the holder's own work (`UnitWork`, as a relic's building effect and Diligent), bonuses add up, mercs and thralls alike. *Claude's.*
- Without one: race, fighting style (4090), body traits (4097), moods and marks (4102), orientation, the avatar trait. Body type is no trait (3938).
- A personality trait that raises an attribute stands in a building whose job uses it (point 4092), and the 24 stand in 24 different buildings of the 32 (4098, not only production as 4097 said); `traits.py` checks both.
- `python3 -B sim.py 200000` (about 20 s, seed 7): people rolled by [Units.md](../../docs/design/v6-modules/Units.md) part 10, backgrounds from [backgrounds.md](../../docs/design/backgrounds.md) -> `stats.json`. The four fighting skills evenly.
- `python3 -B page.py` -> `page/index.html`; `node look.mjs` through E-0674 `heavy.sh`. Page: https://claude.ai/artifact/63HspHNw9PmhqRKzogqM1b

## Result

- 32 of 32 buildings, by 1 to 3 traits each; every one by a background, 24 by a personality trait.
- 58% of people have a bonus in a building they have the skill for. Of those with the skill for a building 12% have one there: from 2% (Training Hall, Weapon Room) to 28% (Alchemy Lab), most 13 to 16%.
- Average +1.2% work (production buildings +1.5%); the best fitting of three people +3.6% (+3.8%); +20% or more: 0.4%.
- The first round, with race and style: 81%, 23%, +2.5%, +5.9%.

## Verdict

**ACCEPTED: the matches** (point 4102: "the rest good"). They stand in Units.md part 9. The efficiency table and the gold levels' prices are ruled too (points 4105, 4109).

## Next

Nothing open; the trait's popup is v6-todo A10.

**Ruled (point 4105):** traits 1 / 2 / 3 / 4 / 5% in the split, gold levels 40 and relics 40 at Lv 21. **The gold levels' prices are ruled too (point 4109):** 300 / 600 / 900 / 1,200, then 2,000 + 20 Prestige, doubling. All of it is in balance.md and `tools/balance`. `trial.json`: the core table before and with these numbers. The relics' own sizes stay (point 4111). The +10% is a share of the person's own work.

The page's second tab shows the efficiency table, the proposal and the core balancing table, read from balance.md.
