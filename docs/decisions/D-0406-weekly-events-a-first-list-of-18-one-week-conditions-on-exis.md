---
id: D-0406
title: Weekly events: a first list of 18 one-week conditions on existing systems, dealt by a small director with a none weight, spacing and calm after hard weeks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0099]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Next item in the redesign queue after D-0405. D-0372 (accepted by the designer, since superseded in part by D-0389 but its event ruling stands) says: "event is like in darkest dungeon, at start of week, starting from week 3-5? not from start definitely." D-0370: events are orthogonal to requests, "for making it more rewarding to do certain stuffs". D-0368: bad events should create a plan adjustment or a use for reserves, not only subtract money. No Darkest Dungeon research existed. E-0099 researched it (71 DD town events, about 65 DD2 Kingdoms events, 55 or so other games, directors and telegraphing): see experiment notes A, B, C, findings, and docs/reference/weekly-events-games.md.

## Designer feedback on the first list (2026-11-06), verbatim

> the per resource events are too narrow. the effect should be WORKSHOP wide i think. drink need drains x2 is good idea, should have one for each need. i think the halve rseource should have one for each workshop, same with the 50% more resource events. the "xxx needs free" are good too, just make sure it automatically toggles every of those needs ON for those week only. shortage of xxx bad. events shouldnt interact with requests or craft that way i think. some event should just give free stuff, eg free (random)star recruit. program pace bad. quest affecting is good but should be scarier.

> should have milder (10%) versions of the more/less workshop too

> the events should be weighted, scarier events should be rarer.

Claude's reading: "X bad" means rejected, as in the designer's earlier "hosting bad" (D-0372). So Shortage of X (an event that changed order pay) and program pace are dropped, along with Garrison Levy, Collector in Town and Wedding Season. One consequence to check: workshop output is also the bench's labour (D-0405), so a Smithy Slump halves that week's Smithing crafts; it is workshop-wide, not a change to any request.

## Decision (accepted 2026-11-06)

1. **What an event is:** a one-week condition shown at the start of the week before planning, bending one existing system. It re-prices a choice the player already makes and never adds a task. It never touches order pay or craft requests (designer). Engine picks type, target, effect and tier; the AI writes only the title and one flavour line.
2. **Rules that never bend:** no permanent loss, nothing taken before the player can act, selling always works (D-0301), a bad event always carries an engine-written answer line naming the player's own stock and matching people or buildings, no raids, disease or betrayal.
3. **Families (placeholders, about 85 events from 8 shapes; each event has its own name, listed in design/events.md; workshop events are called Output down/up, never "slump"):**
   - **Workshop Slump** (bad): the whole building's output mild -10% or strong -50%, one per production building (Farm, Pasture, Hunter's Lodge, Work Yard, Mine, Workshop, Tailor, Smithy, Alchemy Lab, Kitchen, Icehouse, Shrine, Ritual Site, Pyre, Laboratory). **Workshop Boom** (good): mild +10% or strong +50%, same 15 buildings.
   - **Need Drain** (bad): one need drains x2, one per need (Hygiene, Food, Drink, Clothing, Entertainment, Medicine). **Need Met Free** (good): one need is met free; every item of that need switches ON automatically for that week only, uses no stock, and the player's own toggles return next week.
   - **Free Stuff** (good): a free recruit of a random star (needs a free room; Inn star odds), a free goods bundle, a free Unknown.
   - **Quest Danger** (bad, scarier): Foul Weather foes +25% power; Blood Moon foes +40% and one extra foe a fight; Dread Fog squad starts at half HP. All end with the week. **Quest Boon** (good): Favourable Omens quest gold +25%; Hero's Welcome foes -15%.
   - **Market and Inn:** Washed-Out Road (Market stock halves, no premium tickets), Travelling Merchant (one-week stall), Mercenary Caravan (+1 recruit ticket), Quiet Road (none), Visiting Surgeon (Infirmary healing x2).
4. **Weights (designer: scarier is rarer; placeholders):** bad pool: mild slump 8, need drain 6, Market/Inn bad 4, strong slump 3, Foul Weather 3, Blood Moon 1.5, Dread Fog 1. Good pool: mild boom 8, need free 6, Market/Inn/Surgeon 4, strong boom 3, Quest Boon 3, free goods 3, free recruit 2, free Unknown 1.5. Heavier events also unlock later (strong slump from week 10, Blood Moon from 15, Dread Fog from 20). Each weight is multiplied by fit and cut by cooldown.
5. **Director (placeholders):** nothing in weeks 1 and 2; scripted good week 3, scripted bad week 5; then two independent rolls a week (bad about 30%, good about 45%) each with a none weight; at least 2 weeks between bad events; at least one event every 3 weeks; skip the bad slot the week after a lost quest, an injury or debt; cooldown about 8 weeks per event and no repeat on one target within 4 weeks.
6. **Presentation:** fixed order, tag, title, flavour line, effect lines, answer line; optional one-line forecast marked "likely". Plain text and a GUI banner that highlights the matching building or stock.
7. **Balance later.**

Page and director simulator: https://claude.ai/artifact/XKFY1WeTxBxUQRn9jMqxgi

## Designer rulings on revision 2 (2026-11-06), verbatim

> rename the events so they are not just xxx slumps. other than that the rest should be balancer thing. craft exempt until we test it

Claude's reading: this accepts D-0406 with the rename, leaves density, forecast, scariness, weights, magnitudes, cooldowns and director spacing to the balancer, and **exempts crafts**: output events change a building's goods output only and do not change the Crafting desk's labour until tested. The 60 workshop names and 12 need names are in design/events.md.

## Consequences

If accepted: a new design page (events), loop.md's weekly path gains the event banner, balancer gets an events item and links Quest Danger to BT-003 (quests near 98%). Seasons, chains and recurring town characters are later layers. Density at one a week is the riskiest point (DD shows about one in 8 to 10 weeks, mostly good) and needs a playtest.

## Open questions for the designer

None for the designer: density, the optional forecast line and scariness are the balancer's; crafts are exempt (see above).
