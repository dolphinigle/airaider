---
id: D-1068
title: "The Inn's Kin notice (races and genders, scope, 80 / 95 / 99%, no Prestige) replaces the Race and Gender notices; the Captive Market, the Inn for captives, replaces the Market's captive leans"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1066, D-0939, D-0946]
superseded-by:
evidence: []
sources: []
---

## Context

D-1066 point 4 asked for a way for a captive-focused company to target captives, first as leans on the Market. The designer then moved
it to a building of its own, and reworked the Inn's Race and Gender notices (D-0939, D-0946: one named race and one named gender, each a
Likely 85% lean on the Inn's recruits, at T2 for Prestige) in the same message.

## Decision

The designer, verbatim (2026-11-19):

"make the following changes too: (1) for inn, CHANGE how the unlock that unlock gender race thing to behave this way: unlockable at T2 for ZERO prestige (its cosmetics). Allows you to tick / untick gender / races / inn only or all. The genders / races you tick will appear as LEANS always on all recruit tickets or just inn ones, and the lean value is 80% (if multiple races are selected, they are equally probable to be the lean). A T3 upgrade (similarly zero prestige) adds another toggle: the probability can be chosen to be either 80 or 95. a T4 upgrade (zero prestige) adds another option: 80, 95, or 99. -- (2) instead of having captive leans / hunters in market, make a new building, Captive Market. It BEHAVES exactly like Inns, with the following features: (1) it UNLOCKS selling captives, and it unlcosk captive requests (is this built yet? i forgot). (2) it can be staffed. its exactly like Inn, but instead of giving it for free (inn gives the recruit for free), this one will instead put the candidate IN THE MARKET TO BUY, but at NO MARKUP (so its not "free money", otherwise if its free you can just staff this for free gold income). (3) the WP * effectiveness is same with inn, increase the quality of the ticket. NO MARKUP for this, the sell price of the captive must equal to ticket uby price (on average). (4)it has upgrades thats exactly the same with inns but for captives: leans that start at 80, whether its thrall market only or for all captives, etc."

As built:

1. **The Kin notice** (the Inn's T2 upgrade, no Prestige; goods and gold at its tier's price) replaces the Race and Gender notices. The
   player ticks any races and genders and picks the scope: the Inn's recruits only, or every recruit Unknown (quest drops, the Market's,
   events' and prizes' too). Every Unknown in scope carries a race lean on a ticked race and a gender lean on a ticked gender (several
   ticked: one of them, each equally likely); nothing ticked on an axis, no lean on it. Strength Likely, now 80% (was 85%). The **Sharp
   notice** (T3, no Prestige) lets the player pick 80% or 95% (Very likely); the **Exact notice** (T4, no Prestige) adds 99% (Near sure).
   The Wanted notice (a skill lean, Probably 75%) stays as it was.
2. **The Captive Market**: a Captives building, research child of the Prison, built at the tier-2 price. Building it opens selling
   captives (in the pens, met captive Strangers and captive Unknowns) and the Contracts Office's Captive buyers; before it neither exists
   (they opened with the pens). Captive quest drops stay gated on the pens.
3. Its Job, **Slaver** (Negotiation, one place with Build, mercs only). Each week the Slaver worked (and the pens stand), it puts one Lv 1
   captive Unknown up for sale, its quality star from the Inn's rows at its output (`innRows`, `innRowPerOutput`), priced at its sale value
   (`ticketValue`, what that Unknown sells for): a buy and a sale net nothing. Buy it (into the Unknowns, revealed as any captive) or let it
   go; the next week's replaces it.
4. Its upgrades mirror the Inn's for captives: the Wanted notice (T1, a skill lean on its captives), the Kin notice (T2; scope its own
   captives or every captive Unknown), the Sharp and Exact notices (T3, T4); the three Kin nodes take no Prestige. Toggles as the Inn's,
   one a tier: Rope Lines (rope), Cage Wagons (cages), Buyers' Feast (feast).

Claude's choices (implementation):
- The candidate is a captive **Unknown** (as the Inn deals a recruit Unknown), Lv 1 as the Inn's recruits, offered on the Captive
  Market's card; its price is the Unknown's sale value, so "the sell price equals the buy price" holds exactly for the Unknown (and on
  average for the revealed captive, whose price reads its rolled skills).
- Selling a captive Unknown is gated with the rest of the captives; thralls, relics and Materials sell as before.
- No Quiet Road for the Captive Market (that event is the Inn's).
- The Captive Market keeps its toggles although D-1026 gives Captive buildings none (the Torture Chamber was the other exception): "exactly like Inns".
- Strength words: Likely 80%, Very likely 95%, Near sure 99%, each given only (never dealt).
- The auto-player researches it once it keeps thralls, staffs the Slaver and buys the candidate only while it wants another captive (no
  captive waiting, a pen free, its masters' Control holding one more thrall) and the gold past its reserve pays; it never touches the
  Kin notices (cosmetic).

## Consequences

- Engine: `roster/index.ts` (the Wanted and Kin notices for both buildings, `kinLeans` in `newTicket`, `captiveSale`, the sale gate),
  `base/actions.ts` (the `kinTick`, `kinScope`, `kinStrength` commands; `innSeek` takes a building), `base/tree.ts` (`CAPTIVE_MARKET`,
  the Kin node ids, no Prestige), `quest/index.ts` (the candidate each week, `cmb` / `cmp`, `passCaptive`), `contracts/index.ts` (the
  Captive buyer gate), `P.tickets.strength` (likely 0.8, veryLikely 0.95, nearSure 0.99); `innRaceStrength` / `innGenderStrength` gone.
- Data: `docs/production-chains.html` (the Inn's card, the Captive Market's card), `docs/research-mock.html` (its research node).
- Design pages: base.md, quests.md, requests.md. The Market's captive leans of D-1066 point 4 are not built. Future: the Contracts
  Office's leans (future-todo).
