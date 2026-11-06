---
id: D-0391
title: Offer several chosen ways to earn gold on one weekly assignment board
status: proposed
date: 2026-11-06
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0027, E-0028, E-0044]
sources: []
---

## Context

Designer (D-0390), verbatim: "there should be several ways the player can pursue for money, instead of being shoe-horned to requests. So right now, the key ways are: (1) requests, (2) quests, and (3) thrall training. ideally we have more so that player can get golds via several ways and can CHOOSE how theyd like to play out first. this is like in rimworld where you can trade, you can do quests, etc."

Designer, later the same day, verbatim: "several possible ways i can thihnk of is: (1) expand the "material" one into a full system (so becoming a smith-for-hire) (option includes a "shop", etc), (2) relic is also kinda thin, so might be something we can do there?. any others"

The playtest problem is little gameplay between weeks. Today (design/loop.md, base.md): **gold comes from quests and from selling relics, captives, unforged materials and Unknowns; home work makes goods, and goods never sell** (D-0301). So the only way to pursue gold is the weekly quest; a player cannot choose to be a trader, an artisan or a contractor. Requests as drafted (D-0389) would be a second weekly gold route but still one board, not a way of playing.

Findings cross-check: **E-0027** (quest-only gold with nothing to buy piles up), **E-0028** (bulk buying kept gold useful; captive labour can idle mercs), **E-0013 C2 / E-0014** (a premium shop nobody needs and higher prices do not make a sink), **E-0044** (an always-open Market makes gold the one currency that buys everything). So new income needs matching wanted spending, and no path may loop gold through buy-and-sell.

## Proposal

**A way to earn is a standing "living" the base opens with a building and the people it needs.** All of them are assignments on the one weekly board (D-0369): each person does one thing a week, home job, quest, contract, craft or training. Paths differ in who they use, how reliable they are, what they pay besides gold, and what scales them.

| Path | Opens with | People it uses | Pays | Character |
|---|---|---|---|---|
| **Adventure** (exists) | War Room, quests | fighters, check skills | gold, XP, Unknown tickets, relics | high variance, injuries, the only source of new recruits/relics |
| **Contracting** | Contracts Office | any qualified merc/thrall for a week (Performance, Leadership, Smithing, Doctor, …) | fixed fee; skill XP | steady, safe, capped by your roster's skills; competition variants later |
| **Trading** | Contracts Office + Market/Trader | workshop workers (production), Trader (Negotiation) | gold at a premium for finite demand | turns home production into gold; scales with building tiers and goods tier; competes with needs/building for the same goods |
| **Smithing** (designer idea: smith-for-hire, a shop) | Smithy + shop shelf | Smithing workers; materials | gold from the shop and forge commissions | turns quest loot and bought materials into sellable gear; skill and talent matter |
| **Relic dealing** (designer idea: relics are thin) | Museum / Restorer's workshop + Contracts Office | Lore/Crafting workers; relics | gold from relic buyers, restored relics, collections | gives relic star/quality value beyond a slot; lumpy, loot-dependent |
| **Captive trade** | Captives' Yard, Training | handlers (Intimidation), trainers, captives | gold from prisoner orders; or new thralls | slow multi-week investment, big payoff, acquisition luck (D-0389) |

Further candidates: **Arena & bounties** (fighters or thralls take combat competitions or named bounties through the existing autobattle, paid by result against a benchmark; a safer, smaller alternative to the big quest) and **Ventures** (invest gold and goods in a trade caravan or enterprise that pays back in a few weeks with variance and a Negotiation edge; doubles as a sink for piled gold, which E-0027/E-0044 warn about). Tutoring, healing and guard work are Contracting variants, not paths.

Rejected stay rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans (D-0372, D-0377, D-0385).

### Rules that make them choices

1. **Different people.** Fighters, craftspeople, social specialists and handlers are used by different paths, so which recruits you hunt (the game's core itch) shapes how you earn. A Smith, a Restorer, a Trader and a fighter are four different hunts.
2. **Finite demand per path.** Each path has a weekly board of a few offers, dealt by the engine and written by AI. Doing the same thing every week hits its ceiling; a path deepens by upgrading its building (more or richer offers), so players can specialise or spread.
3. **One value peg.** The WP/gold peg (1 WP = 10 gold) prices every path. At the margin a person-week pays about the same in each, minus their forgone home work; paths differ in variance, side rewards and ceiling. A gold-only path (Trading, Contracting) pays more gold per WP than one with side rewards (Adventure's XP and tickets).
4. **No gold loops.** Trading sells goods only into finite demand, at a premium above value but below the Market's buy price (2 × value), so buy-and-resell never profits. **This relaxes D-0301's "goods never sell" for finite demand orders only**; there is still no free goods-for-gold sale.
5. **Same rules in CLI and GUI;** engine owns every number and result, AI writes client names and purpose (D-0389 §8).

### Smithing: smith-for-hire and a shop (designer idea, Claude's draft)

- **A Smith Job at the Smithy** (Smithing). Forging still needs gold and a material, but the Smith's output shifts the one-roll table toward "+1 mod / +½★" and away from "−½★" and sets how many pieces the Smithy turns out a week; with no Smith the base table applies. Smithing talent therefore matters.
- **Shelf gear:** a piece can be forged for the shop instead of a merc. It is unbound and sells; once bound to a merc it never sells (D-0304 stays for bound gear). Shop customers each week ask for wanted skill mods and stars (engine-dealt, finite, a few a week) and pay by match; the shop shelf grows with a building upgrade.
- **Commissions** (D-0376/0381): clients bring or order specified gear for a quoted fee, normal forge cost and one roll, unmatched pieces go to the shelf or your roster.
- **No gold loop:** the shelf price of a piece stays below material bought at the Market plus fee at equal quality, so profit comes from quest loot, skill and luck, not resale. This also makes material drops (D-0304) worth chasing.

### Relic dealing (designer idea, Claude's draft)

Relics today only fill a slot (a little Morale, Terror, a building trinket and Prestige) or sell as emergency gold. Candidate depth, in order of preference:
1. **Relic buyers** with stated wants (type, subtype, quality), fixed or match-scaled price (D-0376/0378).
2. **Restoration:** a Restorer's Job (Lore or Crafting) spends gold and goods to re-roll one quality or raise one star of a relic (the "Hone / reroll" currencies mercs.md lists as not in v5), then you place or sell it. Cost always exceeds the average gain, so only skill and luck pay.
3. **Collections:** a themed set (same Type, Element or Style) across slots adds a small bonus, and collectors pay a premium to complete a set they ask for.
4. **Exhibit:** a Museum with relics on display earns a small weekly gold from the same score as Prestige, at the cost of keeping those relics out of Morale slots. Lowest priority; keep it clearly separate from the rejected hosting.

### Build order

1. **Slice 1 (D-0390):** Contracts Office with Contracting (fixed-pay merc/thrall hire) and Trading (goods demand). Two new ways beside quests, one board, no role split yet. Play it.
2. **Slice 2:** Smithing and relic dealing (the designer's picks): shop shelf, commissions, relic buyers, then restoration and collections.
3. **Slice 3:** Captive trade: Prisoner/Thrall split, Docile, training, leanings (D-0389), with D-0390's XP rule.
4. Throughout: events later (week 3–5 onward), the main assignment UI mock after the paths are agreed, then fast balance (BT-005/006).

### Balance checks (for the later fast pass)

Can the player name an attractive next use for each path's gold? Does a player who specialises in one path still reach the Prestige goals within a reasonable margin of the quest-led baseline? Does any path dominate per person-week, or turn into a checklist? Record concrete boards and net income, not a 240-week sweep.

## Questions for the designer

1. **Goods into gold:** OK to let goods sell, but only into finite weekly demand at a premium (rule 4)? Recommendation: yes; it is what makes production a way to earn.
2. **The set:** with Smithing and Relic dealing added, are Arena & bounties and Ventures wanted, or is there another (for example Performance venues, hunting/mining parties)? Recommendation: slice 1 as above, then Smithing and Relics; add Arena or Ventures only after playing them.
3. **Open or locked:** may a player run every path at once (recommended, limited by people and week), or should choosing a path cost something (a specialisation)? Recommendation: open, since one person-week per activity already forces the choice.

## Consequences

If accepted: design/requests.md is reframed as the Contracts Office board for Contracting and Trading; design/loop.md and base.md gain the path model and the goods-demand exception; BT-006 is the balance home. No code or tuning until accepted.
