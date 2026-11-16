---
id: D-0795
title: The Market rarely sells a ticket, rarer still with no Trader
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0788]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0788 read the designer's "i think you want recruit tickets in market to be rarer in general or the more expensive variants so putting merchant there becomes worth it." as: no Unknown at all without a Trader, and with a Trader the stall as it was (about five Unknowns among the week's seven wares, plus one premium a Market tier, every week). Asked afterwards whether "scale the recruit level by threat level" (D-0787) meant recruits arriving above Lv 1, the designer answered, 2026-11-16, verbatim:

> (6) no wrong the fix was to make market RARELY sell tickets, especially when unstaffed.

So recruits still join at Lv 1 (D-0468 stands), and D-0788's fitting was wrong on both sides: a staffed stall still sold tickets every week, and an unstaffed one never.

## Decision

**The Market rarely sells a ticket, and more rarely still with no Trader.** That is the designer's. The fitting is Claude's; the balancer keeps the final say on every number (D-0645).

1. **The week's wares are goods.** The seven wares (`P.start.marketWares`) are goods bundles as dealt today; `P.roster.marketGoodsShare` goes.
2. **At most one plain ticket a week, by chance.** When the stall is stocked, one of the wares is an Unknown (recruit, captive, Material by the usual kind draw; star and level as today) with chance `P.roster.marketTicket.none` when no Trader worked the stall, `P.roster.marketTicket.trader` when one did. Starting numbers: **0.10 and 0.35** (one in ten weeks; about one in three).
3. **A premium is rare too, and the Trader's.** Each Market tier's premium shows with chance `P.roster.marketTicket.premium` a week, only when a Trader worked the stall. Starting number: **0.15 a tier** (tier 4: about one in two weeks). `P.roster.premiumPerTier` goes.
4. **A ticket on the stall can be bought by whoever looks**: the Trader's part is that one turns up. "Worked the stall" is read when the stall is stocked (the Trader's work that week, as the star row already reads it), so staffing the Trader only for the click does nothing. Goods keep D-0329's small stock without a Trader.
5. **Both UIs say it**: the Market screen states that Strangers turn up rarely and more often with a Trader (text UI and web), in place of D-0788's "need a Trader" wording.

## Consequences

- D-0788 is superseded; its removal of the always-stocked plain 1★ recruit stays.
- Recruits come from the Inn's weekly ticket, quest drops, events and Prestige prizes; the Market is the occasional find. The auto-player buys a ticket it wants when one shows and no longer staffs the Trader only to open tickets; whether a Trader is worth a body is the balancer's read (goods bundles, the star row, the better odds).
- Less gold leaves through the stall (plain tickets and premiums were a weekly sink): one quick bench after the build rules on gold at 120, roster size by week and the premium odds.
- The dice order changes: the reference run is re-based, a new game is needed (no save compatibility, D-0498).
- Touches `v5/src/engine/roster/index.ts` (restockMarket, wareOffer), `params.ts`, both Market screens, `v5/src/cli/policy.ts`, `docs/design/quests.md` "Market wares", `docs/design/balance.md`, `docs/design/preload.md` (Market tickets line).

## Options considered

- Keep "none without a Trader" and only thin the Trader's: the designer's words allow an unstaffed ticket ("especially when unstaffed"), and a rare find with nobody at the stall is a nice week.
- A chance per ware instead of per week: several tickets could land in one week; "at most one" is simpler to say on the screen.
