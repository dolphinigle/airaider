---
id: D-0549
title: Production buildings get paid tiles that workers' WP fills; boosts become a Prestige end-game sink; Auto is a later unlock
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-12
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0453 (the output boosts) and D-0461 (the WP split among ticked goods)
amends: [D-0453]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, verbatim (2026-11-12):

> ok next work: fixing production buildings to make them more visual. So my vision is the following. Take FARM for example. Then in the FARM menu it should small TILES / grid each. each grid is 1 WP worth. On MANUAL mode (default), you should assign each grid what it should be, e.g., a "vegetable field", or a "flax field". the TOTAL WP of the farm = number of tiles worked on. That way say you have two WP and want 1 veg 1 flax, then put 1 veg field 1 flax field. Unclear: is changing free? probably true: adding a new "tile slot" should be a paid slot (gold sink \o/, maybe goods sink too). same for most production buildings. what do you think

> (1) WP is wp. (2) tile is tile. (3) wp = number of TILES worked on, including partial work on final tile. (4) yield = each tile multiplei by its effectiveness.

> (2) there should be an "auto" mode for picking fields unlockable that works as the system is now (work on the least amount of goods until reach threshold or smth) but unlocked later on

> tile unlock cost and worker unlock cost should both have their price going up increasingly right as gold sinks?

> economy part should be balancer job. boost should be there but it should be an end game thing instead, e.g., a +5% effectiveness at increasingly astronomical prices. same concept with songs of syx.

> OR, the effectivness one should cost prstegies

> prestige*

> the effectivness boos should be per goods

> the exact numbers (eg the +5%) is up to balancer.

> effectivenss shoudl ALSO cost stupid gold as end game gold sink

Fable (tile-design, 2026-11-12): fields/tiles as capacity, Base WP = min(workers' work, tiles), free reassignment, Auto as one global Research node at tier 2, Prestige and Morale buildings left alone (a tile there has no product choice and would move tuned rules). The coordinator kept the paid worker slots (D-0455) because the designer's rules never removed them (decided-by: claude).

## Decision

1. **Tiles (gatherers and workshops, all 15).** A building has tiles; the player buys more with gold (no Prestige, no goods). Each tile is assigned a product (a workshop tile is a station running one recipe). Reassigning is free and instant in the plan phase.
2. **WP.** WP stays what the workers produce (D-0492). The workers' Base WP fills the assigned tiles in grid order, one WP a tile, the last tile part-worked; Base WP used = min(workers' WP, tiles). Each worked tile yields its good × the building's Effectiveness. A tile that cannot work this week (at its make-until target, inputs short) is skipped and the WP moves on. Order is priority.
3. **Paid worker slots stay** (D-0455); tiles are added on top. Hands cap WP made, tiles cap WP usable.
4. **Prices rise with each copy, compounding,** for tile slots and worker slots both ("tile unlock cost and worker unlock cost should both have their price going up increasingly"). The exact numbers (starting tiles, prices, growth factors, the +5%) are the balancer's, set in `params.ts`; the builder implements the shape and placeholder values only.
5. **Output boosts** (D-0453) stay per good per production building but become an end-game sink: +x% Effectiveness for that good's tiles (placeholder 5%), costing Prestige AND gold, both at compounding prices (the gold "stupid", an end-game gold sink), bought only with Prestige to spare (so it cannot dim the base, D-0292).
6. **Auto mode** is an unlock: one global Research node, available once a production building reaches tier 2 (placeholder cost). Before it, Manual is the only mode. After it each building has a Manual/Auto switch; Auto is today's lowest-stock-first until the make-until target.
7. **Auto-player.** Paints tiles itself until Auto unlocks (each tile gets the wanted good lowest in stock against its target), buys a tile when 0.5 WP or more went unused, buys the Auto node when offered.
8. **UI.** The tick checklist becomes a grid on the building card (good icon, fill bar, dashed buy-a-tile slot); text UI `tile <building> <n> <good>`, `auto <building> on`.
   **UI direction, designer 2026-11-13 (verbatim):** after the mock round: "farm map and hands on the field are the two best ones.", "crop cards also pretty good tbh", "i think crop card can put as a \"summary\" at the bottom i.e., whats the productions for each are, instead of the sliders", then "use hands on the field, but use grid like the farm map for showing instead of \"spaces\" between the tiles." And "you probably want two images in the production ver: a \"top view of the farm\" and \"icons\"" (the top-view tiles were "very unclear from first glance", "especially the \"not done\" ones because you grey it out"). So: the card is **Hands on the Field** drawn as a gapless fenced grid (worker faces on the tiles their work fills, away worker as a ghost on idle tiles, greyed unbought land, the dashed next tile to buy), tiles use a top-view image plus a crop icon corner chip, not-done tiles keep their colour (border, badge, caption bar, never grey-out), and **Crop Cards become a read-only production summary at the bottom** (tile count, tile states, weekly yield, stock against target; tap a card for its make-until target) in place of the stock sliders. Two image sets: top view and icons (E-0196, runs 1 and 2). Mock: artifact https://claude.ai/artifact/2JxpbR4Q73Nw9JqQbgn56Y. The text command is `tile auto <building> on|off` (`auto` is taken by the auto-player).
   **Auto is a PAID Research unlock (designer, 2026-11-13, verbatim):** "auto: this is unlockable via a PAID research option btw. looks good." It is the one global Research node, bought with gold (placeholder 150 g, no Prestige so a shortfall can never turn it off); the mock shows it as the locked "Auto" tab with a tooltip naming the unlock and price.
9. Prestige, Morale, Quest, Captives and housing buildings keep their rules.

## Consequences

- Economy change: full suite, WP golden (regenerate after reading the first differing week), bench seeds 1-8 against a main baseline. Watch gold-wall depth, rung pacing at week 120, the first rung and the Mess Hall week.
- Supersedes D-0461's tick split in Manual mode; amends D-0453's boost currency.
- Status stays `proposed` until the designer says go.

## Designer go (2026-11-13)

After the mock round the designer said: "ok looks good. ready for /compact then impl". That is the go to implement (accepted). The three calls left open on the proposal page were not answered; the coordinator takes the recommended defaults (`decided-by: claude`, the designer may overrule): a boost's Prestige is HELD like every other Prestige cost (so a shortfall dims the newest boost); the dashed "+ Tile" plot buys in place on the card (the one exception to buy-in-Research; slots and boosts stay in Research); winter stays as specified (food tiles rest, repainting is free). Placeholder numbers belong to the balancer (`params.ts`). The mock source and assets are in `docs/mocks/production-tiles/`.
