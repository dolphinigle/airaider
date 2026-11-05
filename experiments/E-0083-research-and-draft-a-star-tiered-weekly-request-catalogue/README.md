---
id: E-0083
title: Research and draft a star-tiered weekly request catalogue
date: 2026-11-05
status: done
type: research
question: Which weekly request variants make distinct stock and roster decisions within the three approved families?
verdict: "Draft 24 templates using existing goods and skills; distinguish consumed stock, one specialist-week and permanent captive transfer. Balance and fun remain untested."
decisions: [D-0373]
commit: 7cce46ca
---

## Question

Designer asks: "compacted. now draft (think hard, search hard) for list of requests". D-0372 fixes optional current-week goods orders, mercenary/captive services and captive buyers, difficulty stars and mixed rewards; rejects hosting. Which variants create distinct stock/roster commitments without a second adventure or new simulation?

Findings cross-check: E-0002 roster-dependent choices; E-0027 alternative stock/specialist uses; E-0028 captive labor can idle mercs; E-0013/C2 and E-0014 unwanted purchases/higher fees do not create sinks. E-0082 is reference inspiration, not proof of airaider fun. Research opened and question recorded before browsing.

## Setup

Base 7cce46ca. Read current D-0372/D-0368, E-0082 reference and findings; checked docs/design/mercs.md and quests.md, engine data/content.ts, ledger.json and data/index.ts. Web research used public developer sources; no models/API spend, game sims, tests, servers, executable/data audit or implementation. Events/UI deliberately excluded.

Reproduce relevant searches (accessed 2026-11-05):

- site.rimworldgame.com royalty quests colonists lending building monuments
- site.shirogames.com Wartales professions contracts trade goods
- site.eremitegames.com orders trade goods rewards Against the Storm
- site.battlebrothersgame.com "contracts" "non-combat"
- site.wartales.net "professions" contracts
- site.eremitegames.com "Timed Orders" rewards goods
- "site:battlebrothersgame.com" "Progress Update" "Contracts, Part 1"
- site.battlebrothersgame.com "Contract Changes" "2017"
- site.eremitegames.com "Orders" "obvious choices"
- site.eremitegames.com "Orders" "production" "delivery"
- site.rimworldgame.com "lending" "skills"

Exclude unrelated PDFs, player forums as design authority, mods and unsupported Wartales contract claims. Secondary search results helped locate original developer announcements; proposal source conclusions below rely on developer pages. E-0082 already contains the broad RimWorld catalogue, not repeated here.

## Sources and observations

- [RimWorld Royalty](https://rimworldgame.com/index.php/royalty): colonist lending leaves the colony shorthanded; monuments combine materials/construction, sometimes defense. Adaptation: qualified service consumes the specialist's week; commissions can consume stock too. Hosting explicitly rejected by D-0372 despite being in this source.
- [Against the Storm Time is Money, May 2022](https://eremitegames.com/time-is-money-update/): finite procedural goods offers vary their price/time/cost; developer distinguishes profitable orders from selling unlimited mass production. Timed orders are optional demanding opportunities. Adaptation: bounded deliveries can pay a premium without making every good freely sellable. We do not copy travel time, standing, deadlines or penalties.
- [Rationing Update, 2022](https://eremitegames.com/rationing-update/): developers explicitly adjust rewards for less attractive objectives and reduce payouts of obvious picks to make order choices more interesting. Search result supplied official page text; repeated direct opens timed out. No claim to have fully read inaccessible sections.
- [Against the Storm 1.7 quality-of-life update, February 2025](https://eremitegames.com/quality-of-life-update-1-7/): food/clothing/service reward types and related perks depend on resident species so they have a use. Adaptation: pick useful goods for current/near-term base needs, without promising every reward exactly matches the current shortage.
- [Battle Brothers developer blog 95, January 2017, official Steam announcement](https://store.steampowered.com/news/posts/?appids=365360&enddate=1485521774&feed=steam_community_announcements): contract needs relate to settlement situations; negotiation was revised because asking repeatedly for more pay was automatic. Adaptation: believable client purpose for fixed terms; no haggling minigame, faction/world simulation or event catalogue added here.

These historical posts establish design patterns, not certified current game balance or an exhaustive contract catalogue.

## Result

[D-0373](../../docs/decisions/D-0373-draft-the-weekly-request-catalogue-across-goods-services-and.md) proposes 24 templates: 7 instant goods orders, 13 one-week service templates, 4 instant captive buyers. Variants cover the 17 current work skills and safe battle-skill work. Goods all map to ledger stock, traits to existing binary traits. Services use client premises; no equivalent home building required. Commissions can consume explicit supplies. Buyers surrender permanent labor; services return the person.

Representative stars are examples, not a rule that a profession has a fixed difficulty. Higher volume/advanced stock, greater working skill and rarer useful matches raise difficulty. Overall unit quality, skill talent stars and ticket reward quality stay distinct from request stars. Exact thresholds/quantities/payouts/board mix uncalibrated. Fixed visible mixed reward bundles, progression-appropriate goods, material tickets outside initial pool, no automatic Prestige source proposed.

## Verdict

There is sufficient existing stock/skill coverage to draft varied requests within the three accepted families. Their strategic distinction is the resource surrendered, especially the specialist's competing home/quest value; more colorful titles alone do not add decisions. Whether rewards create real choices remains a playtest/balance question, recorded in findings.

## Next

Present catalogue and stop for designer feedback. Event list only in the following loop; main UI afterward. No runtime/gameplay changes.
