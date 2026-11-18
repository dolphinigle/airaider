---
id: D-0398
title: Give each crafting division its own thing: reroll Edits and fusion for Pieces, ratio bench for Alchemy, and a four-card quest board
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0089, E-0090]
sources: []
---

> **Superseded in part by D-0403 (2026-11-06):** the designer unified all request crafting into one materials bench. D-0398's ratio bench, Fold, and Edits on a Piece are shelved; its reroll-currency idea, Alchemy as mint, request-board rules and quest cards still apply. Sections 1, 4 and 7 stay stale. Read D-0403 for what to build.

## Context

D-0397 recorded the designer's highlights: Path of Exile's reroll system is "very good"; Potion Craft "doesnt fit"; fusion (PoE Recombinator, Persona) is worth studying; Potionomics is "excellent" and Alchemy should play with ratios; "it would be best if each crafting has their own 'thing'"; WoW crafting orders needed checking; Stardew is "basically our framework for requests"; Song of Syx balance principles are "the key guiding principle"; quest targeting "has to be a proper system" with a Darkest Dungeon style of random weekly quests and maybe 4 offered. E-0090 ran five deep dives (notes R rerolls and currencies, F fusion, P Potionomics and division things, W order sentiment, Q quest targeting). This proposal combines them with D-0393 (divisions, sinks), D-0395 (Kind tags, order book, ladder) and D-0396 (Materials and Pieces). It withdraws D-0394's map act. Nothing is built or balanced.

### Designer's follow-up (verbatim, 2026-11-06)

> im thinking the alchemy one might be good for both it and cooking? the cooking you propose is terrible. what game does something similar? is this solid? the smithing one can also be used for tailoring and crafting, so we have two core mechanics? what do you think?

**Claude's answer, for the designer's ruling:** adopt **two core engines, split by output class**. The **Edits and Fold** serve every division that makes Pieces (Smithing, Tailoring, Crafting); the **ratio bench** serves every division that makes goods (Alchemy, Cooking). Divisions then differ by their **Kinds, their slot families and, above all, the target and the consumer** (what the output is for), not by a separate act: RimWorld uses one quality roll at every bench and still feels different because each output feeds a different system (B). The Mess Table is **not** solid as a craft act: its sources (Dwarf Fortress food preferences, Stardew gift tastes, Spiritfarer's favourite meals, Dave the Diver's menus) are menu or need systems, not crafting acts, most of those details are from memory in the notes, and it duplicates the existing Food need's variety scoring (D-0300). Its one good idea, **feed these people**, survives as the **target source** for Cooking's ratio: Alchemy's target is a fixed recipe or an order's note rule; Cooking's target is the squad's tastes. Likewise Tailoring's Livery and Carpentry's room sheet are **target generators** for Style-slot Edits, not acts of their own. The risk is divisions feeling samey (B: same verb, different nouns in FFXIV and Black Desert); the mitigation is the different targets and consumers, plus one small division twist each. If ruled, sections 1, 4 and 7 of this proposal are rewritten accordingly.

### Designer's ruling on the follow-up (verbatim, 2026-11-06)

> for cooking and alchemy the goal should be the same: client requests, not "feeding your people". feeding your people is already done via the goods system. btw pls ready for /compact, because context is getting huge, before we continue iterating.

**Settled:** **two engines by output class** (the Edits and Fold for Pieces divisions; the ratio bench for goods divisions), and **Cooking and Alchemy aim at the same thing: client requests** (the order board), not feeding the squad, which the goods and needs system already does. The Mess Table is withdrawn. Cooking's ratio target is therefore a **client's order** (a taste or a dish named by the client, with note rules such as "no Bitter"), exactly as Alchemy's. Divisions still differ by Kinds, slot families, targets and consumers. Sections 1, 4 and 7 below are stale until rewritten; the follow-up paragraph above ("Claude's answer") is superseded where it says Cooking's target is the squad's tastes.

### Designer's order-flow idea (verbatim, 2026-11-06)

> ok i think what might work is this: the "crafting" requests are split to two: the smithing/tailoring/craft and the alchemy/cooking/medicine (add medicine i think) (what other skills can go into here?). so for example, a client requests a New Clothes. then you should assign a TAILORING guy, then find a suitable material, then forge it and hope for the best.

**Recorded as the working shape (Claude's reading, for the designer's ruling):** the request board has **two crafting families**: **Piece orders** (Smithing, Tailoring, Crafting; the Edits and Fold engine) and **Goods orders** (Alchemy, Cooking, Medicine; the ratio bench). Every order runs the same flow: **client request, assign a crafter with the division's skill, choose a suitable Material (by Kind), craft and "hope for the best", then improve with Edits if it is a Piece**. Medicine is a goods division on the **Doctor** skill (salves, bandages, remedies for clients), brewed on the ratio bench.

**Other skills that could join (Claude's suggestions, from the skill list):**
- **Piece orders:** **Lore** (Scribe: Literature Pieces such as books, scrolls and maps; the Library Job already uses Lore); **the five magic schools** (Fire, Frost, Lightning, Holy, Dark) as **Element enchanters** who add or hone the Element slot using the essences the magic workshops already make; **Survival** (Tool Pieces such as snares and camp gear from hide, bone and wood). Animal Handling (leather, harness) overlaps Tailoring and Crafting and is not needed.
- **Goods orders:** **Doctor** (Medicine, as ruled), **Roguery** (poisons and shady drugs for dark clients, the same ratio bench with a Bitter/Volatile note; optional and tonal), Animal Handling (feeds and animal remedies; thin, optional).
- **Not crafting:** Leadership, Negotiation, Intimidation and Performance are social skills used by contracts, hiring and orders, not by a bench.
Open for the designer: which of Lore, magic enchanting, Survival, Roguery to include, and whether Medicine orders are clients (patients) or goods for the Infirmary.

### Designer's skills ruling and third-family idea (verbatim, 2026-11-06)

> (1) Doctor yes should add. because doctor was lacking in use so adding this is great. i think we should also split the alchemy workbench products to alchemy and doctor ones for consistency. alchemy for stuffs like Oil, Potion. Doctor for medicine, bandages, etc. i thnk we can add a third "crafting" one: performance (rename to artistry)/lore/(???) -- creating artwork, books, and (???). so i think key difference with alchemy: alchemy is based on RECIPES. e.g., healing potion maybe like 2 holy 1 fire element for example. but crafting is more freeform depending on what the client specifically wants for. what do you think? best is if we have a third system for this. what third skill suitable for this?

**Settled:** Doctor is a crafting division (Medicine, bandages, remedies); the Alchemy bench's products split between Alchemy (oil, potions) and Doctor. **Proposed, awaiting ruling:** a third family of freeform client commissions (Artistry, Lore and a third skill) with its own act.

### Designer's follow-up on the Doctor bench and Roguery (verbatim, 2026-11-06)

> doctor bench should not live in infirmary. this is because infirmary is a MORALE building so it should be split. for the artistry/lore thing pls research first, figure out what other games have good inspiration from. best if you use the previous research results. Roguery is a very good idea: forgeries is excellent idea.

**Settled:** the Doctor bench is its own workshop building (not the Infirmary, which stays a Morale building). **Roguery joins the third family; forgeries are the wanted idea.** The act for the third family is being researched first (E-0091) and nothing is locked.

## What the research found

- **PoE's rerolls work because the item frame is bounded** (1+1 or 3+3 prefix and suffix slots, groups, tiers, weights), **each currency has one verb and a clear outcome space,** the loops climb from cheap and wide to expensive and narrow, a deterministic bench finishes below the best random rolls, and currency is also the money so every craft is a sink. Harvest's overly deterministic crafting was cut back so items stay "hard to perfect" (R). **Best systems never leave an item worse** (keep the old roll, or failure leaves it unchanged); destroy-on-fail is the pattern players avoid (R; our E-0014).
- **Fusion:** PoE's Recombinator went through random, bench-and-dust and "Predictable" versions, and players hated hidden odds and losing both items. Persona moved from random to player-chosen skill inheritance, and SMT V's Essences carry skills without destroying the demon. Across games: duplicates merge upward (ideally in batch), junk becomes currency, and rising costs cap endless refinement (F).
- **Potionomics:** recipes are pairs and triples of five magimins in a few ratio shapes; the cauldron caps ingredient count and total magimins; stability bands (Perfect about 1% error); orders in the form of fixed potions with a minimum tier and a deadline; critics call the repeated re-solving "exhausting"; the character's skill does not matter (P).
- **WoW's crafting orders are liked in theory and disliked in practice:** "ghost towns" on the public board, orders for recipes the crafter cannot make, rewards below the material cost, and progression gated on the board; Blizzard's fixes were number tweaks. FFXIV's Custom Deliveries are the best liked: always fillable, capped at 12 a week, named clients. Stardew's boards are mildly liked as skippable bonuses (W).
- **Hunting a specific reward is enjoyable when three layers stack:** a place table the player learns, an exact preview before committing, and a floor for bad luck (Darkest Dungeon's heirloom exchange, Monster Hunter's melder). Choice-set size studies do not show harm from more options on average but do when the options are complex and the player is unsure what they want, so 4 is near the ceiling for our dense cards (Q).

## Proposal

### 1. Every division has its own thing (answers D-0397 items 3 and 5)

| Division | Output | Its own thing (the signature act) | Source games | The repeatable sink |
|---|---|---|---|---|
| **Smithing** | Pieces (weapons, armor, tools, restraints) | **The Edits and Fold:** PoE-style tools on a Piece (section 2) and **fusion** of donor Pieces (section 3) | Path of Exile, Persona/SMT | Edit fees plus reagents; donors |
| **Alchemy** | goods (tonics, medicine) **and the reagents the Edits use** | **The ratio bench** (section 4): a Potionomics-style puzzle; Alchemy is also the **mint** of the Edit reagents | Potionomics, PoE orbs | rare reagents, vessel upgrades; its reagents are the Edit currency |
| **Cooking** | goods (dishes) | **The Mess Table:** a weekly menu that has to cover the squad's loved and disliked flavours, loses value if repeated, and has named pairings to discover; dishes fed to crafters give a bench bonus | Dwarf Fortress, Stardew, Spiritfarer, Dave the Diver | exotic flavours bought weekly, banquets for patrons |
| **Tailoring** | Pieces (clothes, tapestry, baubles) | **The Livery:** dye each piece for company colours (a squad set bonus), the town's trend (Prestige) or the wearer's taste (Morale); **Recast** (unpick and resew one quality) | Bannerlord banners, Diablo and Monster Hunter sets, FFXIV dyes | dyes, trend re-dyes, livery changes, wear |
| **Crafting (carpentry)** | Pieces (furniture, tools, decor) | **Furnish the Room:** fill a room's sheet (Comfort, Beauty, Order, Space), the room's rank is the average weighted by its weakest axis, pairs and sets on top; **Add with pick-one-of-three** | RimWorld, Valheim, Two Point, Dwarf Fortress | room refurnishing, rare woods and carving, wear |

Every Piece division uses the same bounded **item frame** (section 2); each division adds its signature verb. No two divisions share an act. The Potion Craft map is dropped.

### 2. The item frame and the Edits (PoE reroll system, D-0397 item 1)

- **Typed slots:** a Piece has up to 4 quality slots in three families, **Skill** (merc-facing power), **Element** (at most one) and **Style** (at most one; the slotted, Prestige-facing power). **Craftsmanship (from the maker's skill) sets how many slots exist**, so a better crafter is a reason to recruit. The star band caps which quality stars can appear (the existing level-cap table). No two qualities of the same skill on one Piece.
- **Seven Edits**, each one verb, each costing gold plus an Alchemy reagent and one **bench action** of the crafter's labour that week (a Smith 3 has about 3 a week):

| Edit | Does | Safety |
|---|---|---|
| Reforge | rerolls every unlocked quality | cheap, wide |
| Recast | rerolls one chosen quality; you see the new roll and **keep old or take new** | never worse |
| Add | adds one random quality into an open slot (pay more to see 3 and pick one) | the only real gamble, recoverable by Strip |
| Strip | removes a quality (random, or chosen for 3×) | cleanup |
| Hone | raises one quality by half a star; failure leaves the Piece unchanged and adds **pity** (guaranteed on the Nth try) | no destruction |
| Lock | seals one quality for the next Reforge or Strip (one Lock per Piece) | protection |
| Inscribe | writes one **known** quality into an open slot, capped below the best random roll, one per Piece | deterministic floor |

- **The sink is volume, not a price ladder:** prices are flat per tier (`P(level) × 1.3^(star−1)`), so a richer company chases higher stars and more Pieces. Labour (bench actions) caps the volume and ties the sink to crafters. **No destruction, ever**; odds shown before every action; one **Pattern** per Piece per week snapshots it before a risky Add.
- **Targets give rerolls a point:** a merc's kit, an order naming exact qualities, a room's wanted quality.

### 3. Fusion (D-0397 item 4)

Three designs from F, all with one fee rule, `base × star × (1 + times already worked)²`:

1. **Fold (Smithing):** a donor Piece of the same Type gives qualities to the target, up to a cap set by the smith's skill; the target is never consumed; an optional gamble risks only the donor. This is the earlier "fusion bench".
2. **Material Ladder (every division):** three Materials of the same Kind and star become one of the next star, keeping one chosen mod; it can run in batch and gives duplicate loot a use.
3. **Unpick and Restitch (Tailoring):** break a Piece down to save one quality on a capped shelf, then stitch it into another Piece; this keeps each Piece unique (Persona's re-summon catalogue would not).

Recommend skipping Persona-style hidden pair charts for Pieces. Bound Pieces never sell, so Fold and Unpick are their only exit.

### 4. Alchemy: the ratio bench (D-0397 item 3)

Four humours (Sanguine, Choler, Phlegm, Melancholy), each reagent with integer humour points and at most one note (Bitter/Sweet, Volatile/Settled, Foul/Clean; opposites cancel). A recipe is a **target ratio** over two or three humours (1:1, 2:1:1, 3:4:3). Stability bands: Perfect ≤ 2%, Very Stable ≤ 5%, Stable ≤ 10%, Unstable ≤ 20%, otherwise sludge. Grade comes from total potency, shifted by stability. **The crafter matters:** skill sets vessel slots and the potency cap (Potionomics' cauldron moved onto the merc), talents add options (Assayer reveals, Steady Hand narrows). Orders add a note rule ("not Bitter"), so each week's problem differs; a one-click repeat runs the solver on current stock, capped at the best grade already proven. Worked text example: see `experiments/E-0090-*/notes/P-potionomics-and-division-things.md` section 2.3. Alchemy also brews the **reagents the Edits use** (for example Solvent for Strip, Quicksilver for Reforge, Fixative for Lock, Aqua Fortis for Hone), so it is the mint of the sink, with a buyer that never fills up.

### 5. The request board (Stardew framework, with W's rules)

The board follows Stardew's Help Wanted and Special Orders shape, FFXIV's capped, always-fillable clients, and WoW's lessons in reverse:
1. Every order can be filled this week (the fill-path check of D-0395).
2. The reward visibly beats the input cost.
3. **Orders are a bonus, not a gate on progression.**
4. Each order has a named client with an ongoing relationship (standing).
5. The full reward is shown on the card.
6. A few orders per division, refreshed once a week; about 3 per division, and **the player is expected to pick 4–6, not all 15**.
7. Skipping is free; picking is the choice.
8. Deadlines match production time.
9. Quality changes the pay, not whether the order can be filled.
10. The client supplies scarce Materials where an order asks for one, and filling is one action.
Variety must come from the Kinds, qualities and client arcs; a checklist of identical orders is the failure mode.

### 6. The quest board: four cards and a proper chase system (D-0397 item 5)

- **Four cards per week:** easy, medium, hard, and a **fourth slot that is "posted" when the player has an order or targeting active and "wildcard" otherwise** (difficulty rolled, family rolled with a 50% tilt toward the posted Kind's family). It never shares a family with all three others. War Room output still raises quality, not count. (Q recommends this layout; the alternatives were four equal random cards, or three plus a posting that replaces one.)
- **Learnable tables:** each quest family leans toward certain Kinds and shows it, so the player learns where hide, herb or bone comes from (Darkest Dungeon regions, Monster Hunter parts). The card shows each drop's **Kind and quality floor** and marks drops that match an open order.
- **A floor for bad luck:** a quality floor that rises after misses. **A posting:** an order can pay a fee to post its own quest in the fourth slot. Only Kind and quality can be steered, never family, difficulty or mods, so the chase stays a squad decision.
- **Open:** a paid reroll or scout of the current board conflicts with D-0389 section 7 ("no current-board reroll") and is a designer call.

### 7. Build order

1. **Slice 1:** the item frame and the Edits for Smithing (reagents bought at the Market or trader for now), Fold, the Smithing board and the trader calendar.
2. **Slice 2:** Alchemy's ratio bench as the reagent mint; the four-card quest board with learnable tables.
3. **Slice 3:** Cooking's Mess Table, Tailoring's Livery, Crafting's Furnish the Room; postings.
Quests stay the starting path (D-0392); the crafting-time decision stays postponed.

## Risks

- **Too much machinery.** Seven Edits, three fusions, five divisions and a four-card board is a lot; the build order slices it, and the Edits can start with three tools.
- **Bench actions and sinks:** make sure labour caps do not feel like a tax and that Alchemy reagents are not a chore to restock.
- **Spreadsheet solutions** for ratios and Edits; keep inputs dealt and orders varied.
- **A checklist board** (15 orders) and a **solved quest menu** (always the posted card); see W and Q.

## Questions for the designer

1. **Typed slots** (Skill, Element, Style) with Craftsmanship setting the slot count: agreed? Recommendation: yes.
2. **Flat prices per tier with labour-capped bench actions** as the PoE-style sink, no rising per-item cost: agreed? Recommendation: yes.
3. **Alchemy as the mint of the Edit reagents** alongside its ratio bench: agreed? Recommendation: yes.
4. **The signature things** for Cooking (Mess Table), Tailoring (Livery) and Crafting (Furnish the Room): agreed, or do you want to see the alternates? Recommendation: yes, play them in the order of the build.
5. **Four quest cards with a "posted or wildcard" fourth slot**, and orders allowed to post quests? Recommendation: yes.
6. **A paid reroll of the current quest board**: allowed (reversing D-0389) or not? Recommendation: not; a posting and the learnable tables already give the chase.

## Consequences

If accepted: D-0394 is superseded for the acts (its Repeat best rule stays); D-0393's reroll-ladder drop is reversed in favour of the Edits; D-0395's order book gets W's rules; design/quests.md (board, tickets, forging), mercs.md (Pieces, slots) and requests.md change; D-0389 section 7 (War Room leanings) is replaced by Q's learnable tables and postings. No code until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md, D-0419).
