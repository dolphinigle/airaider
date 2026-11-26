---
id: D-1122
title: "Factions part 1 built: favour as a good, the Embassy, the ladder and its two lanes, each faction's derived loot table, race and T5 blueprints, the Market without a Trader"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-26
decided-by: claude        # the design is the designer's (D-1103 points 342-431, 488-490; docs/design/factions.artifact.html); how the engine does it, and the readings below, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is factions, part 1: the favour economy as designed on the Factions page (docs/design/factions.artifact.html, "The system", "The math", "Each faction's loot table", the accepted roster) and ruled in D-1103 points 342-431 and 488-490. Part 2 (faction quests and requests on the board and the Contracts Office, the free favour bonus, weird mods, relation events between factions) is a later build on top of this one; it is not built here.

## Decision

**What is built** (v5/src/engine/factions/, data/factions.ts, P.factions):

1. **The roster.** The nine factions copied from the page's ROSTER block into `data/factions.ts` (name, race, home, leader, envoy, story, how its work arrives, voice, sample line, banner colours and mark, loot lean, skills, traits, backgrounds, style, favoured goods by tier, its one T5 building), plus "No faction" (`NO_FACTION`, flavour only).
2. **A unit's origin faction** (point 425), flavour on the merc card in both UIs ("Origin: Elven Woods"): its race's faction, or the factionless `P.factions.factionless` (20%) of the time. It is read from a hash of the seed and the unit's id (`originOf`), never drawn from `s.rng`, so every seed plays exactly as before and no state field is added.
3. **Favour is a good** (points 351, 356, 358): each faction's favour sits in `s.stock` under its key "<name> favour" (`favourKey`), worth `P.factions.favourWp` 0.5 WP a point (`goodValue`); a point of debt is shown at 0.25 WP (`favourWp`). It can go below 0. It never shows as a goods line: the Stock screens, the goods groups, the report's stock net and the goods' share decay all leave the favour keys out (`isFavourKey`). No cap. Before the Embassy stands nothing moves it (`addFavour` returns null; point 349).
4. **The Embassy** (points 351-355, 364, 379): a production building (ledger card in docs/production-chains.html, ported; research under the Market in docs/research-mock.html), Job Envoy (Negotiation), unlimited-style slot copies capped at half the factions (4 of 9). Its tiles start empty and are painted with a faction's favour key, so workers, tiles, Effectiveness, tier steps, gold levels (one per faction), bought tiles, make-until targets and Auto are the workshops' own code. One WP makes 2 favour (unit work 0.5 WP), no penalty. Building it opens factions (D-0799): the Factions screen (`factions` from the base) and the weekly step. It builds and researches at the T2 price (`P.base.buildTier.Embassy: 2`, the existing price and research formulas).
5. **The ladder** (points 375-382, 425): 10, 20, 40, 80, 160, 320, 640, 1000; each week (`factionWeek`, the week's step 7f, after the goods' decay) favour at 10 or more drops by its reached step's fixed decay (1, 0.8, 18.8, 19.8, 39.2, 41.1, 80.7, 84.7), never below 10; under 10 none; a debt never recovers. `questsOpen` is true from 10 (part 2 reads it).
6. **The two lanes** (points 375, 381-384, 399, 428-430), state `s.factions.lanes`:
   - value lane (40 / 160 / 640): a meter that fills by the reached step's WP a week (9 / 18.7 / 38.5) toward one pull worth 8 weeks of its step (72 / 149.6 / 308 WP, x10 gold), at medium / hard / nightmare odds and gold chance, from the faction's own table;
   - free lane (20 / 80 / 320 / 1000): counts weeks; the race search blueprint at 90% of the draw while not owned; at 1000 the T5 blueprint at 90% while not owned; else a unit of the faction's race at 2½ / 3 / 3½ / 4★ in 10½ weeks, or half a star above one time in 4 in 16½ weeks; recruit : captive 2 : 1 (a Recruit lean 5 : 1, a Captive lean 2 : 5), always a recruit with no pens; the existing ticket with a Guaranteed race lean and the free lane's star;
   - a reward whose step favour fell below is saved and resumed when favour is back at its step; a climb finishes the reward in progress first (at the new step's rate); leftover fill carries into the next reward;
   - every reward lands in one function, `deliverReward(s, faction, reward, ev)`, as a line in the week's report and an `info` event, so the events system can make it an event card later.
7. **Each faction's loot table** (points 397-399, 426-430), derived, never hand-made (`factionLootRows`): the general table with the loot lean's row weighing 5 (Items: every item row; XP items: the Skill XP row; Gold: the Gold chance as a weight of 5 against the rest, `factionGoldChance`, medium 40% → 77%; none: nothing) and the faction's own two rows (`P.factions.lootRows`): the specific Raise a skill and the specific Skill XP, weighing 5, the skill one of the faction's. Its favoured goods weigh 5 in a goods draw; its recruit and captive tickets are of its race. Legendary and Mythic come by the odds' own caps. `factionLoot(s, id, budget, { difficulty, level })` is part 2's door. This mirrors `tools/faction-lane-odds.ts`.
8. **The general table loses the specific forms** (points 397, 399): `P.loot.rows` no longer deals `item:skillXp:specific` (was at tiers 3 and 4) or `item:raise:specific:*` (tiers 5 to 10); only a faction's rows deal them. `itemTierOf` reads the faction rows too, so a specific raise or Skill XP keeps its rarity. The Prestige ladder's fixed specific Skill XP rungs are not loot and stay.
9. **Race search blueprints** (points 385, 399): ticking a race on the Inn's and the Captive Market's Kin notice now needs that race's search, a free upgrade (`fs<n>`, command `raceSearch`) listed once the race's blueprint is owned (the Factions screen and both buildings' cards). The Kin notice node itself, genders, scope and the Sharp and Exact notices are unchanged.
10. **T5 upgrades** (point 368): every non-housing building's tree gets one last node, "T5 upgrade" (`T5_NODE`), bought at tier 4 for the tier-4 price (the existing node price), blocked until its blueprint is owned; it adds `P.factions.t5Mod` +10% Effectiveness flat (a part of `buildingModParts`). Each faction's 1000 step gives its one building's blueprint (`t5`); the other buildings' blueprints have no source yet.
11. **The Market rework** (point 356): no Trader slot, no toggles, no Effectiveness, no premium Unknowns. Every ware sells to whoever looks. Its tier sets the top tier of the goods it sells (its tier + 1, the stall still a tier ahead as it was of the base's top tier), the depth of its standing bundles, the chance a plain Unknown turns up (`P.roster.marketTicket`: 10% at tier 1, the old staffed 50 / 75 / 100% at tiers 2 / 3 / 4), and that Unknown's star row (tier 1 the old stall row `P.quest.marketNoTrader`, tier 2 up the Inn's rows from the first). The Embassy's research sits under the Market's, so it is "built together" by needing it (the leaner reading: one parent link, no new rule), and Negotiation keeps a Job (the Envoy, mercs only, as the Trader was, D-0845). The retired params: `P.roster.marketTicket.premium`, `marketSmallWares`, `marketSmallGoodTier`, `premiumRows`, `premiumStarUp`, `P.quest.premiumMarkup`.
12. **The auto-player** (`cli/policy.ts`), a simple habit, not balanced: research the Embassy once the Market is at tier 2 (`HABITS.embassyWant` 60), staff one Envoy (`embassySlot` 36, just above a production building's plain first hand), paint and target only the Western Kingdom (the Gold lean, `embassyFaction`) up to its value step 40 plus its decay (`embassyHold`). The Trader's habits (its slot ranking, `traderTicketSlot`, `traderWeeks`) are gone with the Job; its Market-tier buy also counts the goods the next tier opens. In three 100-120-week runs (seeds 1, 3, 5) the auto-player never researched the Embassy: its research waits on its backlog of researched, unbuilt buildings and on spare hands (the general rules); on a base given an Embassy it set the 59 target and moved its Envoy to busier Jobs. The bot runs without error; it rarely lobbies.
13. **Screens**: the text UI's Factions screen (`show factions`, `factions` from the base: each faction's banner colours and mark, race, favour and its worth, DEBT, step and next, the week's decay, quests open, its Embassy tiles and target, both lane meters with saved rewards, leader, envoy, home, story, leans, skills, its blueprints) and the Embassy's building card (the workshop card); the web's plain Factions panel (`src/web/screens/Factions.tsx`) with a code-drawn banner stand-in, and the origin line on the merc card.

**Claude's readings and choices** (engine, not design):
- Favour lives in `s.stock` so the Embassy is a workshop in all but its goods; the Embassy is listed last in the ledger and research (every building's and node's choice id keeps its place) and is a production building by name.
- The value lane's prize is drawn when its meter fills (hidden either way); its meter's size is rolled at its start, 8 weeks of its step ±`P.loot.variance` (point 384: rewards fluctuate). The free lane's reward (blueprint, unit, star, weeks) is rolled at its start; the recruit-or-captive pick at delivery (the pens can change). A blueprint already owned on delivery comes as a unit instead.
- The race search and T5 blueprint draws: the race blueprint first (90%), then at 1000 the T5 blueprint (90% of the rest).
- The free lane's captives are made at the step's tier row (Lv 6 / 11 / 16 / 21); recruits are Lv 1 as always. The value lane's goods and Unknowns read the step's level (Lv 11 / 16 / 21), as the page's odds tool does.
- The faction's specific raise and Skill XP rows sit at the cells they held in the general table (the page's accepted proposal and `tools/faction-lane-odds.ts`), not point 399's half a tier lower (see Open questions).
- T5 node: kind `special` at tier 4 under the tier-4 step, priced as a tier-4 "other" node (Prestige held), on every tree but housing's. The Forge's T5 node is not one of its forge upgrades.
- The Embassy's starting tiles are empty (the player picks whom to lobby); a bought tile copies the last faction painted.

**Placeholders** (no formula; for the final paper balance pass): `P.factions.factionless` 0.2 (point 425's split, flavour only). The auto-player's `HABITS.embassyWant`, `embassySlot`, `embassyFaction`, `embassyHold` are habits, not game numbers. Every other number is the page's or a D-1103 point's, or an existing param reused (`P.loot.variance`, `P.roster.marketTicket`, `P.quest.innRows`, `P.quest.marketNoTrader`, the T2 / T4 prices).

**Not built** (part 2 and later): faction quests and requests, the free favour bonus on quests, favour converted from a budget, weird mods, relation events, the faction-or-not roll, favour tilting the board, debt's hostile events and the −10 headline, envoys' AI voice, the gpt-image banners and card decorations, the event cards for lane rewards, the T5 blueprints of buildings no faction gives.

## Consequences

- Every seed's economy moves a little even without an Embassy: the Market's stall (every ware sells; goods tiers by the Market's tier; no premiums) and the general loot table (no specific raise or Skill XP) changed, so the WP golden was regenerated after checking each seed's first differing week: seeds 1, 4, 5, 6 at week 2, the jobless Market's output 0 → 1 (it has no Job now); seeds 2 and 3 at week 2, the auto-player builds the Market (a stall that sells every ware is worth more to it). A first cut with goods capped at the Market's own tier (no + 1) slowed the auto-player's seed 1 from tier 2-3 to tier 1-2 by week 100 (base Market buys stopped reaching tier-2 goods), so the stall keeps its one tier ahead.
- A race can no longer be ticked on a Kin notice until its faction's free lane sends the blueprint: before factions, the Kin notice leans genders only.
- Tests that read the Trader, premium Unknowns or the small stock were rewritten for the rework, saying why.
- design/ pages that still describe the Market's Trader (quests.md, base.md) lag point 356; the decision wins.

## Open questions

1. Point 399 said the faction-only specific raise sits half a rarity tier lower (2½★ Rare) and the specific Skill XP half a tier lower (Uncommon); the accepted loot-table proposal (points 426-431) and its odds tool keep them at the general table's cells. Built at the cells; move them down a tier if point 399 is meant.
2. The Market's Unknown chance and star by tier reuse the old staffed numbers (50 / 75 / 100%) and its goods sit a tier ahead of it; point 356 says only "its upgrades raise the tiers of the items it offers". A tier-2+ Market now deals an Unknown more often than an unstaffed one did.
3. The auto-player rarely builds the Embassy (see 12); a stronger habit would mean special-casing its research backlog and Job ranking.

## Sample for the designer

A seed-7 game with the Embassy built, one Envoy lobbying the Elven Woods and favour held near the value step 40 (the sample script adds the rest of the step's 18.8 decay each week, standing in for more Envoys), the Orc Horde set to −12 to show a debt (`show factions`, then `do fs7`, then the Embassy's card):

```
week 8: Elven Woods sends a gift (favour 40): 90 wood (Common) + 8 gold.
week 12: Elven Woods sends the Elf search blueprint: the Elf search is a free upgrade on the Factions screen; then the Inn's and the Captive Market's Kin notices can tick Elf.

Favour is made at the Embassy (2 a WP, each tile set to the faction it lobbies) and drops each week by its step's fixed decay, never below 10; below 0 it is a debt that never recovers on its own.
Ladder 10 · 20 · 40 · 80 · 160 · 320 · 640 · 1000: quests open at 10; the value lane pays at 40 / 160 / 640, the free lane at 20 / 80 / 320 / 1000.
7. Elven Woods [banner #e9ece4 / #3f6b3a: a green leaf on white] · Elf · favour 40.8 (worth 20.4 WP) · step 40, next 80 · decay −18.8 a week · quests open · 1 Embassy tile
     Value lane (40): 45.6 / 74.4 WP (+9 a week) · Free lane (20): 1 / 16.5 weeks (+1 a week)
     Elder; an emissary brings its work. The city in the great trees. An elven city built high in the branches of great trees. ...
     Leans: XP items; its skills Nature, Lore, Ranged; T5 blueprint: Library; Elf search blueprint (OWNED: buy the free search)
9. Orc Horde [banner #8f2b22 / #3b3b3b: a red tusk on iron] · Orc · favour -12 (DEBT) (worth -3 WP) · step none, next 10 · decay −0 a week · 0 Embassy tiles
 1. [fs7] Buy the Elf search (free; the Kin notices can then tick Elf)
 2. [emb] Open the Embassy (set each tile to the faction it lobbies)

> [fs7] Buy the Elf search (free; the Kin notices can then tick Elf)
Bought the Elf search: the Inn's and the Captive Market's Kin notices can tick Elf.

Embassy (Quest and other) ●○○○ · work 0.93: base 0.93 × effectiveness 1.00 this week
  Tiles (Manual; Auto is a Research unlock): work 0.9 of 2 tiles (the workers have 0.9)
     1 Elven Woods favour █████████░ 93% +1.9 [Sela Thorne]
     2 (empty)                       (empty)
    Elven Woods favour: 1 tile (+2 a full tile) · +1.9 this week · stock 40.8 (no target)
    Orc Horde favour: 0 tiles (+2 a full tile) · +0 this week · stock -12 (no target)
```

From the golden tests (test/factions.test.ts), the free lane held at 20 on seed 5: the Elf search blueprint in week 12, a 2½★ elf recruit Unknown in week 23 (10½ weeks), the next in week 33 (the half week left over carried).

## Coordinator's fix after the build

- **Point 399 applied:** the faction-only rows now sit half a rarity tier lower than their old general-table cells, as the designer ruled and the loot catalogue shows. The specific raise is 2½★ Rare up to 5★ Legendary+; the specific Skill XP is Uncommon at every star. The build had kept the old cells.
- **Tests updated:** `battle-items` (Nature XP 3★ now reads Uncommon) and `factions` (seed 5's week-16 gift is now the faction's own Ranged XP).
- **Stale page data:** the Factions page's value-lane odds (`tools/faction-lane-odds.ts` output) predate this. They are to be re-run in the final paper balance pass.
- **Kept:** the Market still deals goods one tier above its own (the agent's open question 2), the old offset.
- **Open:** the auto-player's Embassy habit stays weak (open question 3). This is noted for the balance pass; it is not a game rule.
