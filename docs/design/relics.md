# Relics: value, Craftsmanship and requests (the rework)

> **Designed with the designer on 2026-11-20 (D-1096); built 2026-11-22** (`v5/src/engine/roster/value.ts`: the Value star, the price, Craftsmanship, Value's bonus; `roster/forge.ts`: the Material's roll, forging and re-forging; `contracts/broker.ts`: the relic request; the numbers in `P.relic` and `P.broker.relicMult`; both UIs and the auto-player; the readings the build made are under "Built" below). This page is the spec the build follows. The rulings, verbatim, are in [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md) (points 1 to 55; each rule cites its point as §n). Where today's rules differ ([forge.md](forge.md), [mercs.md](mercs.md) "Relics on the merc", [requests.md](requests.md) "Relic buyer", [base.md](base.md) "Relic slots"), this page wins once it is built. It is the second half of step 1 of [loot-and-values-plan.md](loot-and-values-plan.md); the captive half is [captives.md](captives.md). "Claude's" marks a reading or a number the designer has not changed. Relic levels were proposed and rejected (§1, the designer: "Its just captives with extra steps").

## The idea

A captive gains value by training; a relic does not. A relic carries the value its Material came with, and its profit comes from forging the right Material into what a buyer asks (§5, the designer: "relic gains "profit" by forging them into apporpriate requests"). Rarity (how often), value (how much) and Craftsmanship (how well it works) are three separate things (§4, §34).

## 1. The Material

- **It comes from a ticket, rolled by the same formula that rolls a ticket into a merc or a captive** (§47). The ticket's star is its rarity on the one ladder (a 1★ Common, a 4★ Epic), as a recruit's (§6).
- **Its qualities and traits come from that roll** (§47, §54): Element, Style, Attribute and Skill qualities with their stars, and its traits (Claude's reading of §55). The Material's level goes (§11).
- **Its value comes from the ticket** (§28), set where it drops (the loot budget of its source, D-1092; §13). Nothing about it is luck at the opening.
- **The Value quality shows the value in stars, each star a fixed gold band** (§2, §45). 5★ is extremely, extremely hard to get; most games top out at 4★. The bands are soft-derived from the quest rewards, then adjusted (§51): 1★ about a ticket's value at Lv 1, 2★ from Lv 6's, 3★ from Lv 11's, 4★ from Lv 16's, 5★ about a whole nightmare quest's gold reward at the top (Lv 21, Claude's reading). The edges are set with the loot tables.
- **A lucky player can find an endgame Material early** (§13): its star is a rarity roll, not capped by the level, but its value is likely low.

## 2. Forging

- **One Forger, one Material, one week** (§16; forge.md rules 14 and 15 stand: the relic is made as the week resolves, one a week).
- **Forging gives the shape** (§47, §54): the player picks the Type. Every quality comes from the Material; the Forge adds no Skill quality.
- **Each pick cuts the intrinsic value by 10%, multiplicative** (§26, §46, §52): the Type pick and each lean pick; two picks leave x 0.81. **A Type the Material leans to is free** (D-1172, D-1103 point 684): ordering it cuts nothing. The Value star follows the value. A starting number the designer tests in play.
- **Craftsmanship = the Forger's level in the skill the Type reads, read by the star cap** (§25, §31): Craftsmanship = (the level - 1) / 4 stars, in half stars (Claude's reading): Lv 5 1★, Lv 9 2★, Lv 13 3★, Lv 17 4★, Lv 21 5★. It is not the Material's. (The skills each Type reads stay forge.md rule 2's.)
- **The only randomness: about a 5% chance of one more rolled quality** (§55). Nothing else rolls; the unaimed trait roll goes.
- **No gold cost** (Claude's): the Forger's week is the price, as a lesson's.

## 3. Re-forging

- A relic goes back on the Forge's place and a Forger works it a week: its Craftsmanship rises to that Forger's (§27). No other cost.
- It never lowers Craftsmanship (§34). So a relic grows with the company's best smith, tailor or scholar.

## 4. What a relic does in a slot

- **A quality works at its effective stars = the lower of its base stars and the Craftsmanship** (§25): a 4★ Doctoring at Craftsmanship 2 works as 2★.
- **The slot score = the average of the effective stars of every quality the slot wants, plus its traits** (§32). A wanted quality the relic lacks counts 0 (Claude's). Craftsmanship does not add itself.
- **The score's Effectiveness** reads the existing star table (D-1046: 1★ 5% ... 5★ 23%), re-derived on the new score.
- **Value adds a small bonus to the effect** (§12, §14): x (1 + 3% a Value star), x 1.15 at 5★ (+15% Doctoring becomes +17.25%). Linear below 5★ (Claude's). A player can ignore it.
- **A slot may ask for the Value quality** (§7); then its stars count as any wanted quality's.
- The room relic's skill and attribute bonus, its Morale and the cell relic's Terror read the same effective stars. A placed relic's Prestige still reads its star; the Colosseum's and the Armory's bonus read Craftsmanship (Claude's).

## 5. Price

- **A relic's price = its star's base price on the captive line (10 + 22.5 x (star - 1) gold, D-1094) + its value** (§10). The value is most of it.
- **Sold outside a request it takes the captive's cut: 1/2** (§29), so requests are where relics sell.

## 6. Relic requests (the Broker's Hall)

- **On the Broker's Hall board, beside the captive requests** (§8). The Contracts Office's Relic buyer goes (Claude's reading, as its Captive buyer).
- **One relic request at a time** (§17, the designer: checking a board every week is "too annoying").
- **A "looking for" menu sets it** (§18): the Type, and the difficulty (easy, medium, hard, nightmare; the higher ones unlocked by the Hall's upgrades, as the War Room's).
- **A rarity slider picks a row of the key table; the request asks and pays at that row** (§49, §53), as a captive request's level slider.
- **Difficulties stack** (§36): easy a relic of the Type; medium + one quality; hard + one trait (Claude's: drawn from a relic held); nightmare + a second quality (Claude's: drawn freely, so a Material with it is hunted).
- **It pays the relic's whole value x 1.25 / 1.5 / 2 / 2.5** (§15) x (1 + the Hall's Effectiveness, Claude's): half in gold, the other half through the loot engine (D-1097 point 14).
- It stands until filled; a change in the menu brings a new request next week, with no reroll fee (Claude's).

## 7. One requests screen, two buildings

- **Captive, relic and goods requests show in one screen** (§19, the designer: "otherwise player will be annoyed having to cycle between 3 menu wevery week").
- **The Broker's Hall and the Contracts Office stay two buildings** (§37, "DIFFERENT enough").
- **The Contracts Office loses its Job** (§38, §50): no Broker; it mirrors the War Room and the Broker's Hall, "all "gold buildings"". It keeps Supply and Merc loans.

## 8. What goes

- The relic's level and the Material's level (§11).
- Craftsmanship's bell curve, the picks' Craftsmanship cost, the Forge's need table and its short penalty (`P.forge.need`, `shortCost`, `spread`) (§20, §25, §26).
- The forged Skill quality and its bonus second one; the unaimed trait roll (§54, §55).
- Forging's gold cost (Claude's).
- The relic's flat base price; the Contracts Office's Relic buyer and its Broker (§8, §38).

## 9. The numbers and where they come from

| Number | Source |
|---|---|
| The star line 10 to 100, the 1/2 cut | the designer's (D-1094) |
| The request multipliers 1.25 / 1.5 / 2 / 2.5 | the designer's (§15) |
| 10% a pick, multiplicative | the designer's starting number (§52) |
| The Value bonus +15% at 5★ | the designer's (§14) |
| The 5% extra quality | the designer's (§55) |
| The Value bands | soft-derived from the quest rewards, then adjusted (§51) |
| Craftsmanship from the Forger's level | derived: the star cap (§31) |
| The score's Effectiveness, the relic supply | derived: D-1046's star table and the key table's relic share, on paper with the build |
| A request's ask and pay at its row | derived: the key table's row (§53) |
| +3% a Value star below 5★, a missing want 0, no forging gold, the Hall's Effectiveness on relic pay | Claude's |

## 10. Types and subtypes (D-1103 points 601-605; replaces forge.md rule 2's eight Types)

**One Type per refinement building** (point 602, the designer: "one type per REFINEMENT building not the base ones like mine etc"): forging shapes a Material, so only a workshop's skill forges, and each forges one Type. Its Craftsmanship reads that one skill. Spirit and Magic forge no Type (point 603: "spirit/magic dont need too"); nor do the gatherers' Nature, Animal Handling, Survival, Athletics and Mining. Nine Types, the designer's names (points 603-604):

| Type | Skill (Craftsmanship) | Workshop | Subtypes (flavour) |
|---|---|---|---|
| Furniture | Crafting | Workshop | Chair, Bed, Storage, Table, Throne, Lighting |
| Wearable | Tailoring | Tailor | Cloak, Coat, Robe, Hat, Boots, Gloves, Clothes |
| Metalwork | Smithing | Smithy | Weapon, Armour, Shield, Tool, Restraints, Jewelry |
| Curio | Alchemy | Alchemy Lab | Elixir, Apparatus, Reagents |
| Medicine | Doctor | Apothecary | Healer's Tools, Tonic, Salve, Medicinal Textbook |
| Food | Cooking | Kitchen | Spices, Recipes, Cookware, Tableware, Delicacies |
| Drink | Roguery | Brewery | Drinkware, Vintages, Brewing Gear |
| Literature | Lore | Scriptorium | Tome, Scroll, Map, Book, Journal, Letters |
| Artwork | Artistry | Atelier | Painting, Statue, Tapestry, Valuables, Instruments |

- **No subtype in the rules** (D-0427 stands): a relic has one Type, and the slot fit, the Craftsmanship skill and a relic request read only the Type.
- **A subtype is flavour, as a merc's combat style** (point 604, the designer: "i want subtype as FLAVOR, like how we have "combat styles" for mercs. when ai is asked to generate the relic, it is also asked to pick a subtype"): the AI writing a relic picks one of its Type's subtypes, which sets its name, text and picture; with the AI off the engine deals one.
- Today's eight fold in: Restraint, Tool and Baubles become Metalwork's Restraints, Tool and Jewelry; Equipment splits into Metalwork and Wearable; Decor into Artwork and Wearable; Provision into Food, Drink, Medicine and Curio; Literature stays.

**Which Type a slot asks** (point 603: the designer left it to Claude; Claude's table). Every building with Effectiveness has one relic slot (D-1069); the Market has none.

| Asks | Buildings |
|---|---|
| Furniture | Workshop, Guild Hall, Dormitory, Warehouse |
| Wearable | Tailor, Hunter's Lodge, Work Yard, Laundry, Captive Market |
| Metalwork | Smithy, Mine, Colosseum, Armory, Prison, Discipline Yard, Training Pit, Forge |
| Curio | Alchemy Lab, Laboratory, Zoo, Torture Chamber, Arsenal |
| Medicine | Apothecary, Bathhouse, Infirmary, Captive Yard |
| Food | Kitchen, Farm, Pasture, Mess Hall, Thrall Mess |
| Drink | Brewery, Salon, Tavern, Inn, Broker's Hall |
| Literature | Scriptorium, Library, War Room, Training Ground, Contracts Office |
| Artwork | Atelier, Shrine, Museum, Garden, Common Room, Embassy |

- A workshop's slot asks its own Type, so its best worker can re-forge the relic it holds.
- **A merc's room** asks one Type the AI picks to fit the merc (any of the nine; D-0589 as today). **A thrall's cell** asks Metalwork or Wearable (restraints or clothes), dealt.
- Built (D-1136): `RELIC_TYPES`, `TYPE_SKILLS` (one skill each), `RELIC_SUBTYPES` and `SLOT_TYPE` in `content.ts`; `Relic.subtype` (hashed, the forge call's `kind` picks from the Type's list); the fallback names from the subtypes; Material Type leans and relic requests over the nine. The table's Prison entry is unused (the Prison has no building slot, only its cells'). The nine pictures stand in with the old eight's until drawn.

## Built (2026-11-22)

Where: `v5/src/engine/roster/value.ts` (`valueStar`, `valueRow`, `thingPrice`, `craftOf`, `effStar`, `valueBonus`, `forgedValue`, `outsideValue`), `roster/forge.ts` (`rollMaterial`, `forgePreview`, `forgeWeek`, the re-forge, `prizeRelic`, `marketPrice`), `roster/index.ts` (`slotScore`, `wantStars`, `roomEffect`), `base/rules.ts` and `base/week.ts` (Value's bonus on a building relic and a room's or cell's Morale or Terror), `contracts/broker.ts` (the relic request), `inventory/combine.ts` (the combine's value); `P.relic` (`valueRows`, `pickCut`, `extraQuality`, `valueBonus`), `P.broker.relicMult`; the Forge screen and the requests screen in both UIs; the auto-player (`cli/policy.ts`: `forgeAct`, `relicRequestAct`).

Claude's readings in the build (the spec was silent; each the simplest):
- **The Value bands** (`P.relic.valueRows`, written by `tools/balance-apply.mjs` from the paper's `quest()`, the same source as `P.loot.easyReward`): the value at each Value star's row: 1★ the easy quest's whole reward at Lv 1, 2★ at Lv 6, 3★ at Lv 11, 4★ at Lv 16; 5★ a whole nightmare quest's coin at Lv 21: its gold part and its pull's gold, 40% of the reward since D-1099 point 16 (was read as its gold half, 3,191; the round-3 value is in balance-numbers.md), so only a nightmare Lv 21 quest's loot (or a request's) can drop it. A Value star is the highest row the value reaches, whole stars, 1★ at least.
- **A Material ticket made outside the loot** (the Forge's first Material, a Prestige prize, an event, the Market) carries the loot half of an easy quest at its level (`outsideValue`).
- **The Material's roll** is the recruit's: every lean but a Type lean rolls at its strength (a starred one a floor), then 1-2 found qualities, then one Skill quality (the one the Forge used to add: a Skill lean that applied names it, else a random one; its star on the one curve from 1★), then 0-2 traits (the old forge roll's weights). Its star is the ticket's: no reveal ladder, no level cap on the quality stars. A Type lean names a Type it suits: the Forge orders it first; it costs nothing either way.
- **The picks**: forging has one pick, the Type (the Forge adds no quality, so no lean picks are left): a forged relic's value is the Material's x 0.9. A re-forge cuts nothing.
- **Craftsmanship** reads the Forger's own level in the best of the Type's skills it holds (its base level, not the week's Morale-held working level), rounded down to a half star; 0★ with none (a 0★ relic's qualities work at 0).
- **The extra quality** (5%): a group the relic lacks (else one more Skill), its star on the one curve from 1★; only at the first forge.
- **Re-forging**: a relic (placed or not; it stays where it is) goes on the Forge's place; the week's Forger sets its Craftsmanship to the Forger's when higher; a Forger not above it is not offered and an order that stands changes nothing.
- **The slot score**: a Value want reads the Value star, not held by the Craftsmanship (Value is apart from it, D-1096 point 34). A slot's random want draws Value as one group among the others (rooms: Attribute, Skill, Element, Style, Value; buildings: Element, Skill, Attribute, Value).
- **Value's bonus** multiplies a building relic's Effectiveness, a room's or cell's score Morale or Terror (not a trait's), and the room relic's skill and attribute bonus; a 1★ Value gives +3%.
- **The price** on the captive line (`P.loot.ticketValue`) + the value; the Market pays half, with the Heirloom trait's factor; a Material and a Material Unknown sell the same way.
- **The relic request**: the rarity slider is read as the asked Value star (1★ to 5★; its key-table tier row Lv 1, 6, 11, 16, 21, the level its loot's Unknowns are made at). The request asks a relic of the Type with Value at that star or more (medium's quality and hard's trait drawn from the relics and Materials held, else freely; nightmare's second quality freely; a quality at any stars). Its pay is stamped at the least relic that fills it (the 1★ base price + the row's value) x the multiplier x (1 + the Hall's Effectiveness), half gold, half loot; the relic's price over that row is paid at the sale in gold at the same multiplier, so the whole is the relic's price x the multiplier. The menu starts at the first Type, easy, 1★; a changed menu keeps this week's request fillable and replaces it next week; a difficulty switched off waits. A relic sold leaves its slot.
- **The Hall's research** opens from the Training Pit or the Forge (a research node with `anyParent`, `docs/research-mock.html`); the Hall deals relic requests while the Forge stands and captive requests while the pens stand.
- **The Warehouse combine** rolls the new relic's value uniformly between the two relics' values, as its Craftsmanship.
- **The first relic prize** (D-1027): its value an outside Material's at the roster's median level, cut by its Type pick; its Craftsmanship the rung's star (as the old prize's).
- **Forging needs no gold**, so a week in debt still makes the relic.
- **The Forge's upgrades** (tier steps, named upgrades, gold levels) no longer change a relic: relics.md is silent on them, so they stand with no effect on forging (a question for the designer). The Warden's Resistance keeps the old need table as `P.captives.resistance`.

From the paper (E-0382 step 4): `P.relic.valueRows` re-derives as written ([18, 113, 273, 865, 3191]). The score's Effectiveness and the room and cell relics' Morale and Terror a point read the average score: a relic matching its slot's wants scores its star, so the star table stands, divided by the Value bonus the split's anchor relic holds (the anchor's whole effect is its share: 2★ / 3★ / 4★ Value at Lv 11 / 16 / 21, x1.06 / 1.09 / 1.12): `P.base.relicModByStar` 0.047 / 0.061 / 0.092 / 0.138 / 0.201, `P.morale.roomRelicPerPoint` 1.35, `cellRelicPerPoint` 1.06. The relic supply is fitted to the slots through the Material ticket's weight (loot.md). Round 2: the Forge builds at tier 2 (D-1099 point 19, `P.base.buildTier.Forge` 2), so T2's slots fill: loot deals about 27.5 Materials and the ladder 3 in T2, against the 31 relics the Lv 11 anchor puts in the slots. The Value want's share of the random wants is left as built.
- **The Forge's upgrades add value** (D-1099 point 12, the designer, verbatim: "forge upgrades should give relics extra percentage value but very small (like 10% when fuly upgraded)"; built 2026-11-22, `roster/value.ts forgedValue`, `roster/forge.ts forgeUpgradeShare`): a forged relic's value x (1 + `P.relic.forgeUpgradeValue` (0.1) x the share of the Forge's upgrades bought and running), +10% with all of them, spread evenly (Claude's reading). A re-forge keeps the relic's value.
