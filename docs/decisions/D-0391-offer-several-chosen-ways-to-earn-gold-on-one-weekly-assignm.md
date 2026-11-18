---
id: D-0391
title: Offer several chosen ways to earn gold on one weekly assignment board
status: superseded
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by: D-0405      
evidence: [E-0027, E-0028, E-0044]
sources: []
---

## Context

Designer (D-0390), verbatim: "there should be several ways the player can pursue for money, instead of being shoe-horned to requests. So right now, the key ways are: (1) requests, (2) quests, and (3) thrall training. ideally we have more so that player can get golds via several ways and can CHOOSE how theyd like to play out first. this is like in rimworld where you can trade, you can do quests, etc."

Designer, later the same day, verbatim: "several possible ways i can thihnk of is: (1) expand the "material" one into a full system (so becoming a smith-for-hire) (option includes a "shop", etc), (2) relic is also kinda thin, so might be something we can do there?. any others"

Designer, next message, verbatim: "ok keep the following ideas first: the "relic showcase", "material forging" (both ahs lots of ideas, should look around for inspirations. for example, material forging can be material combinations or what? pls looka round for alchemy bgames / forging games and any partiula rinpsieration we can get) (same with museum). arena and bounty are kinda too similar to quests right? ventures is not very fun. variants are kinda bad too. goods sell for gold is already done via requests no? arena and ventures are weird -- pls check rimworld and tell me what are al the money making opitons of rimworld. yes player can run every path at once, but likek in most games youd likely want to START with one, then either invest deper there or diversify."

Research: E-0086, [reference/gold-paths-inspiration.md](../reference/gold-paths-inspiration.md). RimWorld money mostly comes from making goods (quality and category multiply value), trading is a loss by design, demand is finite.

The playtest problem is little gameplay between weeks. Today (design/loop.md, base.md): **gold comes from quests and from selling relics, captives, unforged materials and Unknowns; home work makes goods, and goods never sell** (D-0301). So the only way to pursue gold is the weekly quest; a player cannot choose to be a trader, an artisan or a contractor. Requests as drafted (D-0389) would be a second weekly gold route but still one board, not a way of playing.

Findings cross-check: **E-0027** (quest-only gold with nothing to buy piles up), **E-0028** (bulk buying kept gold useful; captive labour can idle mercs), **E-0013 C2 / E-0014** (a premium shop nobody needs and higher prices do not make a sink), **E-0044** (an always-open Market makes gold the one currency that buys everything). So new income needs matching wanted spending, and no path may loop gold through buy-and-sell.

> **Update (D-0392):** the paths are settled; quests are the starting path and the others branch from it. Forging is being redefined as multi-division crafting (E-0087) and the Showcase is postponed. The Smithing and Showcase sections below are early drafts superseded by that research.

## Proposal

**A way to earn is a standing "living" the base opens with a building and the people it needs.** All of them are assignments on the one weekly board (D-0369): each person does one thing a week, home job, quest, contract, craft or training. Paths differ in who they use, how reliable they are, what they pay besides gold, and what scales them.

| Path | Opens with | People it uses | Pays | Character |
|---|---|---|---|---|
| **Adventure** (exists) | War Room, quests | fighters, check skills | gold, XP, Unknown tickets, relics | high variance, injuries, the only source of new recruits/relics |
| **Contracting** | Contracts Office | any qualified merc/thrall for a week (Performance, Leadership, Smithing, Doctor, …) | fixed fee; skill XP | steady, safe, capped by your roster's skills; competition variants later |
| **Trading** | Contracts Office, Market/Trader | workshop workers (production), Trader (Negotiation) | gold from goods orders on the request board | home production becomes gold through finite demand; no extra rule needed (goods orders already exist in D-0389) |
| **Smithing** (designer: smith-for-hire, shop) | Smithy | Smithing workers; materials | shop sales and commissions | below |
| **Showcase** (designer: relics are thin, museum) | Museum | Lore/Crafting workers; relics | gold, Prestige and rewards from exhibits and collection milestones | below |
| **Captive trade** | Captives' Yard, Training | handlers (Intimidation), trainers, captives | gold from prisoner orders; or new thralls | slow multi-week investment, big payoff, acquisition luck (D-0389) |

Dropped by the designer: Arena & bounties (too like quests), Ventures (not fun), contract variants such as tutoring or guard work. RimWorld's other options (animals, mining, caravans, tribute, selling organs) are already covered by home buildings (Pasture, Zoo, gatherers), quests, or after-v5 factions, or are unwanted.

Rejected stay rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans (D-0372, D-0377, D-0385).

### Rules that make them choices

1. **Different people.** Fighters, craftspeople, social specialists and handlers are used by different paths, so which recruits you hunt (the game's core itch) shapes how you earn. A Smith, a Restorer, a Trader and a fighter are four different hunts.
2. **Finite demand per path.** Each path has a weekly board of a few offers, dealt by the engine and written by AI. Doing the same thing every week hits its ceiling; a path deepens by upgrading its building (more or richer offers), so players can specialise or spread.
3. **One value peg.** The WP/gold peg (1 WP = 10 gold) prices every path. At the margin a person-week pays about the same in each, minus their forgone home work; paths differ in variance, side rewards and ceiling. A gold-only path (Trading, Contracting) pays more gold per WP than one with side rewards (Adventure's XP and tickets).
4. **No gold loops.** Goods leave only through goods orders (finite, a premium over value, below the Market's buy price at 2 × value), as RimWorld's 140%/60% split teaches. D-0301 is not changed.
5. **Same rules in CLI and GUI;** engine owns every number and result, AI writes client names and purpose (D-0389 §8).

### Starting with one path, then deepening or diversifying (designer)

Every path can run at once, but a player starts with one and then invests deeper or opens another. Each path has three rungs:

| Rung | What it is | Example (Smithing) | Example (Showcase) |
|---|---|---|---|
| **Open** | cheap first building and job, shallow board | Smithy + a Smith: forge for orders | Museum with two exhibit slots |
| **Deepen** | building tiers and upgrades: more offers, richer returns, new mechanics | shelf slots, Combine, recipes | catalogue, analysis, more slots |
| **Master** | one signature feature, late | inspired masterworks | themed halls |

Diversifying means opening another path's first rung. What you start with should follow your roster and loot: a Smith recruit and material drops point at Smithing; relic drops point at Showcase.

### Smithing: smith-for-hire and a shop (Claude's draft, from E-0086)

- **Smith job** (Smithing) at the Smithy sets how many pieces a week and shifts the one-roll table toward "+1 mod / +½★", as RimWorld's quality multiplier does. No Smith: the base table.
- **Combine** (Atelier): feed 2–3 identified materials into one piece. Its mod slots follow the combined star (the existing mod-count table); you choose which mods carry over, and same-skill mods merge into one stronger mod (Rorona's trait merging). Smithing level sets the extra inherit slots. Consumes the inputs, so which pieces to sacrifice is the puzzle.
- **Shop shelf** (Recettear/Moonlighter): pieces forged for the shop are unbound and sell; bound gear never sells (D-0304 stays). Customers each week come with wants (skill mods, stars) and a budget; a three-step price dial per shelf piece (low sells fast, fair, high sells slowly or not) with the expected result shown. Finite customers, grown with shelf upgrades.
- **Orders and recipes** (Potion Craft, Recettear): clients order a named ware in advance (D-0376/0381 commissions, normal forge cost and one roll). The first time you satisfy a kind of order you record it as a known ware; known wares bring repeat customers and a small premium, and the AI names them.
- **Inspiration** (Dwarf Fortress strange mood; Master rung): a skilled Smith is rarely inspired and asks for specific stock; if it is supplied that week they make a named masterwork heirloom that can sit in a relic slot. If not, the inspiration lapses with no penalty. This links forging to relics.
- **No gold loop:** a shelf piece sells below the Market's material price plus forge fee at equal quality; profit comes from quest loot, skill and the Combine puzzle. RimWorld's category multipliers suggest letting trinket-type pieces sell higher than weapon-type ones if shelf pieces get categories later.

### Showcase: the relic museum (Claude's draft, from E-0086)

Relics today fill a slot or sell as emergency gold. A Museum would give them a third and fourth use:

- **Exhibit hall** (Two Point Museum): relics on display score "buzz" from quality, a matched theme (same Type, Element or Style) and variety (duplicates add little). Buzz pays weekly gold from visitor donations and adds to the Museum's Prestige. Display costs the slot's Morale benefit, so keep, sell, display or donate is a choice. The existing Curator keeps its Job and output rule.
- **Collection catalogue** (Stardew): the catalogue lists relic kinds (Type × subtype). Donating a relic permanently consumes it for one entry (each kind once); milestones at entry counts pay gold, tickets, Prestige or a slot, and completing a Type pays a unique reward. A goal that rewards collecting and a sink for duplicates.
- **Analysis** (Two Point): break duplicates or low relics down into "essence" used for Restoration. **Restoration** (a Restorer Job, Lore or Crafting) spends essence and gold to re-roll one quality or raise one star of a relic; the cost always exceeds the average gain, so only skill and luck pay.
- **Relic buyers** (D-0376/0378) stay as the way to sell a relic for a premium.
- Optional later (Master rung): a survey level, where repeated quests of one family raise the relic star floor they drop (Two Point's expedition levels); themed halls.

### Build order

1. **Slice 1 (D-0390):** Contracts Office with Contracting (fixed-pay merc/thrall hire) and Trading (goods demand). Two new ways beside quests, one board, no role split yet. Play it.
2. **Slice 2:** Smithing and Showcase, each at its Open and Deepen rungs; Master rungs later.
3. **Slice 3:** Captive trade: Prisoner/Thrall split, Docile, training, leanings (D-0389), with D-0390's XP rule.
4. Throughout: events later (week 3–5 onward), the main assignment UI mock after the paths are agreed, then fast balance (BT-005/006).

### Balance checks (for the later fast pass)

Can the player name an attractive next use for each path's gold? Does a player who specialises in one path still reach the Prestige goals within a reasonable margin of the quest-led baseline? Does any path dominate per person-week, or turn into a checklist? Record concrete boards and net income, not a 240-week sweep.

## Questions for the designer

Settled by your message: goods sell through requests, every path may run at once, start with one then deepen or diversify, Arena/Ventures/variants dropped. Open:

1. **Smithing:** Combine, shop shelf with a price dial, orders, inspiration. Which of these do you want first? Recommendation: Smith job, Combine and shelf, then orders, then inspiration.
2. **Showcase:** exhibit hall income, collection catalogue, analysis/restoration. Are visitor donations acceptable given hosting was rejected (they are income from displayed relics, not lodging guests)? Recommendation: yes, and build the catalogue first, since milestone goals are the stronger hook.
3. **Anything else** you want as a path, beyond Adventure, Contracting, Trading, Smithing, Showcase and Captive trade?

## Consequences

If accepted: design/requests.md is reframed as the Contracts Office board for Contracting and Trading; design/loop.md and base.md gain the path model and the goods-demand exception; BT-006 is the balance home. No code or tuning until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0405, which took over the board and kept its goods orders (rule 4); the rest of the gold paths are set by the accepted records after it (requests.md, loop.md).
