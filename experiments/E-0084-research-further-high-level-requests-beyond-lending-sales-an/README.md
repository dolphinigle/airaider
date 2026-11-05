---
id: E-0084
title: Research further high level requests beyond lending sales and forging
date: 2026-11-05
status: done
type: research
question: Which additional high-level request mechanics add a distinct decision without rejected sponsorship burdens or hosting?
verdict: "Six selected families remain coherent; relic loans are the strongest extra proposal, competitions add distinct outcomes but need resolution design. Neither is playtested."
decisions: [D-0377]
commit: 4a661c7e
---

## Question

Designer accepts relic buyers, changes commission to forging from identified gear material, rejects sponsored expeditions and paid burdens, asks for broader research, and defers factions/request ties until after v5. Search other management/crafting/squad games for distinct commitments/outcomes rather than more occupations or reskinned deliveries. A candidate survives if its player decision differs from the accepted core and respects the one-week/no-hosting/no-faction scope. A research result may be that few additional families are justified.

## Setup

Read current requirements D-0372/0374, proposed types D-0375, current material/forge/sale spec and findings. Cross-check E-0027 relic sale/keep tradeoffs, E-0002 roster-sensitive decisions, E-0013/14 unwanted sinks and E-0083 untested request fun. Search official developer/publisher documentation for crafting orders, equipment/fleet procurement, contracts, training and competitions; community sources only where needed for niche facts, with provenance stated. Record sources/queries below. No API/model calls, tests, simulations, server, UI or code work. Opened before browsing.

## Sources and rerunnable searches

Accessed 2026-11-05. Search groups:

- site.worldofwarcraft.blizzard.com crafting orders customer materials commission public personal
- site.egosoft.com X4 missions fleet delivery build station competition
- site.taleworlds.com Bannerlord quests train troops manual laborers
- site.shiningrocksoftware.com Banished trade orders merchants
- site.twopointstudios.com museum "loan"
- site.taleworlds.com Bannerlord tournaments prize bet
- site.potionomics.com competition brewing
- Two Point Museum loan exhibits museum loans
- Potionomics official competitions investment ingredients
- site.taleworlds.com "tournaments" "Dev Blog"
- site.steamcommunity.com/games "Battle Brothers" "Contracts, Part 1"
- site.taleworlds.com/en/Games/Bannerlord/Blog "tournaments"
- site.xseedgames.com "Potionomics" "competition"
- site.bay12games.com "artifacts" "loan"
- site.twopointstudios.com "sponsored" "exhibit"

Also tried Total War tournament search; unrelated results excluded. Read primary developer/publisher material where possible, not random PDFs, mods or current-payout claims from player posts.

| Source | Verified observation / relevance |
|---|---|
| [Blizzard profession overview](https://news.blizzard.com/en-gb/article/23876529/dragonflight-making-it-with-professions) | Customer specifies craft details and commission; crafter supplies missing reagents, makes item and gets paid. Recrafting modifies existing craft. Supports forge commission concept and input ownership variants, not automatic approval for an extra airaider repair/reroll system. |
| [X4 manual on developer-hosted community wiki](https://wiki.egosoft.com/X4%20Foundations%20Wiki/Manual%20and%20Guides/X4%3A%20Foundations%20Manual/Missions%20And%20Collectable%20Loot/?language=en) | Enumerates crew/ship delivery, item supply, construction, repairs, rescue, escort, espionage and recovery. Manual page is marked version5.10 (2023), not a current exhaustive mission audit. Most map to existing airaider hires/deliveries or its big adventure; do not copy them as new high-level families. |
| [Battle Brothers developer blog61](https://battlebrothersgame.com/dev-blog-61-progress-update-contracts-part-1/) | Contract outcomes can vary with action/history/employer relationships. Supports future faction/request connections; not v5 implementation. No new haggling/branching/faction system proposed. |
| [Potionomics official Steam description](https://store.steampowered.com/app/1874490/Potionomics/) and [developer announcements](https://steamcommunity.com/app/1874490/allnews/) | Store frames competition among merchants; developer notes explicitly discuss potion competitions and a submitted potion's traits/value against a competitor. Inspiration for performance-dependent contests, not evidence of airaider odds or one-week contest mechanics. |

Searches for Two Point Museum produced incoming sponsored exhibits and player suggestions for outgoing loans. **Did not verify outgoing paid exhibit loans as an implemented game mechanic.** No such claim in the proposal. Smithsonian/Hirshhorn museum search snippets describe real exhibition lending, but direct pages were403/timeout; this establishes only the ordinary idea of item lending, not a game economy or paid-loan mechanic. Relic loan is our own adaptation of temporary asset commitment, supported by existing airaider relic functions.

Bannerlord developer blog119 and patch notes581 appeared in search but direct opens returned403. Community tournament/training pages were discovery leads; no exact rewards, qualification thresholds, tournament odds or timings adopted. Official Potionomics sources suffice for the competition pattern. A guessed Blizzard patch-note URL was inaccessible and unused. Banished, Dwarf Fortress and unrelated competition results yielded no additional sufficiently grounded candidate; no completeness claim.

## Result

D-0376 records accepted designer corrections independently of this research: relic buyer yes; commission is forging from gear material; sponsored expedition/paid burden no; factions after v5 (FT-006). Material spec confirms identified material already sells or forges, bound personal gear never sells. New commission timing/worker/roll handling remains unresolved detail, not silently implemented.

D-0377 offers **two** additional high-level candidates:

- **Relic loan:** temporarily give up a matching relic and its local effects, get paid, receive it back after one week. Strongest v5 fit: asset/time commitment differs from permanent sale. No damage/theft or hidden paid-disadvantage condition.
- **Competition:** send qualified merc/captive to compete for disclosed prize; qualification alone does not guarantee winning. Distinct from hire only if actual performance changes outcome. Skill/athletic/weapon variants possible; no bracket, resolution, odds, entry fee or combat UI designed here. Might belong later if it expands the prototype.

Did not pad the list with occupations, barter or repair/crafting subvariants. Escort/recovery/bounty/site missions overlap the big adventure and rejected sponsorship direction. Client training/healing tends to be hire or rejected hosting. Building/facility bookings add new capacity/hosting systems. Faction/ransom/conflicting-employer ideas remain after v5. These are design judgments, not measured results.

## Verdict

Keep the six selected types coherent. Relic loans are the strongest extra candidate to show; contests are a distinct optional direction whose resolution needs designer agreement. Additional types are not necessary merely to increase the count. No playtest or balance evidence, paid API/model calls, code, prompts, UI, simulation or test changes.

## Next

Present candidates and stop for request-type feedback. Then expand selected types if needed, event list in a separate loop and main UI afterward. Factions recorded FT-006 for after v5.
