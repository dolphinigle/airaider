# Relics: value, Craftsmanship and requests (the rework)

> **Designed with the designer on 2026-11-20 (D-1096); not built.** This page is the spec the build follows. The rulings, verbatim, are in [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md) (points 1 to 55; each rule cites its point as §n). Where today's rules differ ([forge.md](forge.md), [mercs.md](mercs.md) "Relics on the merc", [requests.md](requests.md) "Relic buyer", [base.md](base.md) "Relic slots"), this page wins once it is built. It is the second half of step 1 of [loot-and-values-plan.md](loot-and-values-plan.md); the captive half is [captives.md](captives.md). "Claude's" marks a reading or a number the designer has not changed. Relic levels were proposed and rejected (§1, the designer: "Its just captives with extra steps").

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
- **Each pick cuts the intrinsic value by 10%, multiplicative** (§26, §46, §52): the Type pick and each lean pick; two picks leave x 0.81. The Value star follows the value. A starting number the designer tests in play.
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
