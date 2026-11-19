---
id: D-1066
title: "Tiles cost a base plus a linear step (a formality price); an unlimited Job's worker slots cost T1 T1 T1 T2 T2 T3 T3 T4 T4 then T4 (T5 to come); the places bought are derived from the producers row; leans on the Market (later the Contracts Office) to target captives"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1031, D-1057, D-1062, D-1065]
superseded-by:
evidence: [E-0378]
sources: []
---

## Context

Asked whether the tile and worker-slot prices were balanced, Claude found the tile price was one table by the tile's index, from tier prices (25 / 25 / 78 / 78 / 592 / 592 / 592 / 3,561), derived for one worker a building. A building's tiles are pooled (each holds 1 base WP of all its workers), so two Lv 8 workers needed 7 bought tiles at 1,982 gold when a T2 purchase was 107. An unlimited Job's slot copies opened a tier each (D-1031, Claude's reading), and the time table counted 3 bought places for each of 13 unlimited Jobs, whatever the rows needed. The thrall walkthrough's captive rate assumed no targeting.

## Decision

The designer, verbatim, in order (2026-11-19):
- "(2) should make captives easier to target / obtain for companies that wants to be captive focus. pls suggest? im suggesting an "inn" but for thralls? or a market upgrade that lets you target thralls when staffed? what do u suggest? (3) tile index: tile should NEVER be blocker, e.g., in your case it doesnt work if you assign two workers is it or does it?"
- "for tile i suggest non exponential / derived price, just a base plus linear increase, basically formality price. othewrise it RESTRICTS playstyle that wants to hyper focus on a certain gods."
- "worker slot is similar, should be formality price."
- "but shouldn't be too cheap either"
- "i suggest say T1 T1 T2 T2 T3 T3 T4 T4 prices for worker slots, then after 8 slots its just T5 prices (which we havent done so just put T4)"
- "yes, i think what you want to do iss ADD LEANS to market, like how war room has leans. eventually we also want to add leans to contract offices."
- "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..."

1. **A tile** (designer): a building's bought tile k (0-based) costs base + step × k gold. Sizes (Claude's, flagged): base 10 gold, a tile's own week of work at Lv 1 (1 base WP × 10 gold a WP); step `TILE_STEP_GOLD` 1 gold. A building that holds the whole company's producers pays 186 / 2,233 / 5,950 / 12,996 gold for its tiles by Lv 6 / 11 / 16 / 21 (7.4 / 20.9 / 6.6 / 2.1 purchases of that tier); a spread company far less.
2. **An unlimited Job's worker slots** (designer): copy k costs the one price of tier T1 T1 T1 T2 T2 T3 T3 T4 T4, every further copy T4 (T5 when it exists), never under the building's build tier (D-1065). `P.base.slotCopyTiers`. So the Torture Chamber's extra Thrall master places cost the T2 price up to the fifth.
3. **The places a company buys** (Claude's derivation, answering "what is it derived from?"): by a tier's peak, the producers there less the production buildings standing at that tier × the tree's share bought (80%), rounded up: 1 / 3 / 3 / 5 by Lv 6 / 11 / 16 / 21. They replace the 39 counted before. The time table re-derives: T1 55 purchases, Lv 7 at week 23.6, Lv 21 at 643.6.
4. **Captives: leans on the Market** (designer), like the War Room's reward targeting leans; later the Contracts Office's (future). The War Room's targeting already lists "captive" (one quest next week carries one, out of its budget).

## Consequences

- Engine: `tiles.ts` tileCost, `P.base.tile.goldBase` / `goldStep`, `P.base.slotCopyTiers` (tree.ts); the paper: derive.mjs section 5 (places) and the tile block; `TILE_SHARE_MAX` and `TILE_PRICE_BAND` deleted, `TILE_STEP_GOLD` added.
- To build: the Market's leans (captives among the stall's Unknowns, the Trader's work as the odds); the Contracts Office's leans later (future-todo).
