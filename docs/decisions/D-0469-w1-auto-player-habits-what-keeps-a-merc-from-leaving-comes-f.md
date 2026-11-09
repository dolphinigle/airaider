---
id: D-0469
title: W1 auto-player habits: what keeps a merc from leaving comes first (the water yield's wood keeps its Laborer, the leave makers' gold is kept, a buyable maker beats a stall bundle)
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0470     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0126, E-0128]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0126 found an auto-player stall (older than D-0457's tenths, which only moved it onto other seeds): in the opening the Work Yard was left with no Laborer, the early builds spent the wood to 0, and the water yield (D-0449, its first Drink maker, which costs 1 WP of wood) could not be paid, so Water ran out and mercs left on the Thirsty ladder. On seeds 1 to 50 at 40 weeks (E-0128, HEAD 1363718b's policy): 7 seeds bought the yield after week 6, 5 seeds lost 18 mercs over Drink, 2 seeds lost 21 over Food. A sensible player never loses a merc this way, and players hate replacing units (D-0468, designer). This is a policy fix only (`v5/src/cli/policy.ts`, D-0321 principle 9); no game rule or `params.ts` number changes.

## Decision

Three auto-player habits, all reading "what keeps a merc from leaving (the Food and Drink rations, D-0449) comes first":

1. **The goods a leave need's first ration maker still costs keep their maker's hand** (`rationCostGoods`, `HABITS.rationCostSlot` 97.5). While no built building makes the Drink ration, the materials of its first maker (the water yield's wood) rank their maker's first hand at 97.5 until that maker is bought: above the Mess Hall's Server (97, Morale only since D-0456 item 1), below a Prestige hold (98) and the ration makers. Slot copies are not first makers.
2. **The leave makers' gold is kept from Morale-only buys and other needs' makers** (`buyAct`). The Food ration's maker (the Farm) and a leave need's first ration maker spend freely; the Mess Hall's build and another need's first ration maker (the Hunter's Lodge for herbs, the Market or the Farm as linen's or flax's maker) keep the leave makers' gold (`foodMakerGold` + `drinkBaseGold`); every other buy keeps the whole food and drink base's gold, as before. Before, any candidate carrying a ration skipped the saving, so seed 3's Mess Hall and Market and seed 5's Hunter's Lodge spent the yield's gold.
3. **A buyable first maker beats a stall bundle** (`rationAct`). A ration need whose first maker can be bought now (a candidate not short; a research only with its build's gold in hand) is not bought at the Market that pass: the maker is (seed 13 paid 100 gold for 5 vegetables in week 3 with the Farm's research free and its build 25 gold, then could not afford the 60-gold water yield until week 8).

## Consequences

- Seeds 1 to 50, 40 weeks (E-0128): water yield after week 6 on 7 seeds → 0; Drink leaves 18 on 5 seeds → 0; Food leaves 21 on 2 seeds → 0; wood under the yield's 1 unit before the yield on 9 seeds → 0. Wood still reaches 0 before week 8 on 11 seeds (17 before), always after the yield is bought (no merc lost).
- Bench seeds 1 to 4, 40 weeks: quests won 91% (144/159), as E-0126's 91%.
- `test/policy-winter.test.ts` is back to its original bound (every seed 1 to 6 buys the yield by week 6, at most 4 Drink leaves), with a regression test on seeds 3 and 5 that fails on the old policy.
- ARCHITECTURE.md's "The rations" bullet carries the habits.
