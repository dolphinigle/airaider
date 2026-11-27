---
id: D-1137
title: "The factions' leftovers built: a relation event's captive sales and relic requests as one-off faction offers; faction reward units lean the faction's traits and backgrounds; the Broker's Hall stays faction-less"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer: "the factions leftovers, you can decide those" (D-1103 point 609); the design is the Factions and Events pages'
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 609, the designer, verbatim: "the factions leftovers, you can decide those". The leftovers are the "Not built" lists of D-1122, D-1124, D-1126, D-1127 and D-1131. Ruled out by the coordinator before the build: faction lands shifting with standing (intentional, D-1125), anything AI-written or tone-related (the envoys' voice, the AI flavour lines: after the designer's playtest), gpt-image art (no tokens), mercs recalling memories (FT-050).

## Decision

**1. A relation event's captive sales and relic requests** (the Factions page: "trade, Supply and relic requests; intelligence, loans and captive sales"; D-1103 points 390-391). They were dealt as office loans and Supplies only (D-1124). Now they are one-off faction offers on the Contracts Office board, through D-1124's machinery (`contracts/index.ts` `dealCaptiveSale`, `dealRelicSale`; `factions/deals.ts relationSlot` lists each event's kinds):
- **Which kind:** a trade event's offer is a Supply or a relic request, an intelligence event's a loan or a captive sale, at even odds among the kinds the office can deal now. A captive sale needs a captive in the pens (not locked by the Warden), a relic request a relic held with a Style quality. These two kinds come at any office tier (they are the event's, not the office ladder's), so an intelligence event at a tier-1 office now deals captive sales once the pens hold one. The plain faction roll (not an event) still deals only the office tier's kinds.
- **The ask, built like a loan's:** a captive sale picks a captive in the pens at random; its skill is drawn among that captive's skills (never Intimidation, as the Broker's) and its trait among its race, traits and background, each weighing the faction's favoured skills, race, traits and backgrounds x`P.factionDeals.lean` (5), the same lean weights as every faction request; the level from Lv 1 to that captive's BASE level, so that captive fills it. A relic request asks one Style, drawn among the Styles of the relics held, the faction's Style x5. Any Type and Value fills it.
- **The pay** (point 398's rule for a request): what it takes in gold (the captive's price, `captivePrice`; the relic's price, `thingPrice`) at the sale, plus the surplus S as a pull from the faction's own table (the Favour row in), stamped when dealt. The free favour is 10% of S, paid on delivery, the relation split applied (D-1124). The thing leaves for good (a captive's card is kept, D-1121; a placed relic leaves its slot). One-off: the offer stands one week like any offer.
- **Screens:** text UI, each offer lists the captives or relics that fill it (`cc<n>u<captive>`, `cr<n>r<relic>` sell); web, the notice shows the skill and trait, or the Style, and the captive portraits or relic tiles that fill it (a tap sells). The office's "taken" stamps count them.
- **Auto-player** (a habit): it sells a captive no Broker's request wants, and a relic lying loose (never a placed one).

**2. The Broker's Hall's standing, player-set captive and relic requests stay faction-less** (Claude's choice, D-1124 open question 1): they are the player's own requests (the slider, the "looking for" menu), not work a faction sends; the factions' captive and relic asks come through their relation events above.

**3. Faction rewards' recruits and captives lean the faction's favours:** a unit ticket a faction gives (a free-lane gift, `deliverReward`; a pull from the faction's table, `factionLoot`) carries the faction (`Ticket.faction`), and its unit (`ticketUnit` -> `newMerc`'s `favour`) draws its background with the faction's backgrounds x`P.factions.leanWeight` (5, the existing lean factor), and its body axes, marks and personality pairs with those holding a favoured trait x5, then that end of each x5. The counts of traits are unchanged. Every other unit draws exactly as before (a plain pick when no faction).

**4. Debt and relation events, checked against the pages:**
- **Built already, nothing missing:** Debt Collectors (D-1127: from -10, about 1 in 18 weeks, half the time the faction's weird mod, the debt stays; paper pass D-1131 `debtChance` 1/15), In debt and Debt settled, New standing and Out of favour (D-1127), the relation events' work and favour split (D-1124), their forecast, paper (Abroad), calendar span and the conflict's winner as flavour (D-1124, D-1126), and Worried for Home (D-1127).
- **Not designed, so not built** (listed, never invented): hostile events from debt beyond the Debt Collectors (the Factions page: "Hostile events from debt come later", points 369, 380); the event quests at a faction's home, such as a war asking you to raid another faction (the World Map page: "What those quests are is for the Events stage"); a place on the world map marked for a while by a war or crisis (one line on the Factions page's "Elsewhere and later", not on the World Map page); taking a faction's people captive costing favour and freeing them gaining it (a Claude draft row on the Factions page, never ruled); conditions on one faction's quests (D-1126: no event uses one).

**5. Browser checks of the overnight build's web panels** (a GUI script, `v5/test/gui/factions.mjs` with `factions-save.ts`, port 5199, every `/ai/` request aborted and the AI off; the Market's own check is `test/gui/market.mjs`, D-1138): the Paper, Conditions, Calendar, Factions, World map, Chronicle, the merc card's origin, relations and memories, and the board's faction band and debt threat card, at 1024, 1366 and 1920 wide: no console or page errors, no empty panel. Fixed: the merc card's Relations rows broke in a narrow column (`Relations.tsx`, `chronicle.css`: the row wraps, the blurb on its own line; commit 6124a4a51). Left, for a later look: at 1024 wide the map's labels scale to about 7 px (10-12 px at 1366); the phone width scrolls sideways from the top bar, the rail and the base's doors (not these panels); the calendar's past weeks look like coming ones; a threat card says "4 weeks left" on the board and "in 3 weeks" in the paper; Factions.tsx and the merc card both use `data-testid="relations"`.

**Placeholders:** none. Every number is an existing one (x5 `P.factionDeals.lean` and `P.factions.leanWeight`, 10% `P.factionDeals.bonus.request`, the office's S). The even odds between an event's two kinds and the ask built from one captive or the held relics' Styles are Claude's readings.

## Consequences

- `OfferKind` gains `captive` and `relic` (`CaptiveOffer`, `RelicOffer`); `ContractsState.taken` gains them; `Ticket.faction`; `NewMercOpts.favour`; the `offer` command takes `relic`. `KIND_DEALS` reads "Supply and relic requests" and "Merc loan requests and captive sales" (the conditions panel, the calendar).
- A seed draws differently only when a relation event deals an offer while a captive or a styled relic is held (the event's kind roll), or when a faction gives a unit (its own hashed dice). The WP golden's diffs are D-1138's (see there).
- design/: the Factions page needs no change (it designed this); the "Not built" lists of D-1124 and D-1127 are answered here.

## Sample for the designer

Seed 5 at week 10, the Embassy, Elven Woods and Orc Horde at favour 12, a running Trade (then Intelligence) alliance between them, one relic with the Elven Style and one captive in the pens, a tier-1 office at threat Lv 1 (the surplus S is 3 gold, so the free favour rounds to 0 at this level), boards dealt on fixed dice:

```
Gale, emissary of Elven Woods, wants a relic with Style: Elven, for good: the relic's worth in gold + 3 gold.
Bryn, slave trader of Orc Horde, wants a relic with Style: Elven, for good: the relic's worth in gold + 3 gold.
Gale, emissary of Elven Woods, wants a captive with Nature 1, one who is Kind, for good: the captive's worth in gold + 3 gold.
Bryn, slave trader of Orc Horde, wants a captive with Ranged 1, a former Witch, for good: the captive's worth in gold + 3 gold.
```

From `test/faction-leftovers.test.ts`: with relics of the Elven, Martial and Rustic Styles held, a side asks its own Style in more than 55% of 200 boards' requests (5 of 7 expected); recruits from Elven Woods' rewards are Scholars, Shamans or Hunters about 38% of the time (plain recruits 11%).
