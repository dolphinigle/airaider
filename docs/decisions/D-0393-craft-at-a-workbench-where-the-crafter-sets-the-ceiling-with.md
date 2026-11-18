---
id: D-0393
title: Craft at a workbench where the crafter sets the ceiling, with a trader calendar and crafting costs as the repeatable gold sink
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0086, E-0087]
sources: []
---

## Context

D-0392 (designer) made forging into **crafting with several divisions**, asked for a **fun core system** first, and left **shopfront versus requests only** open. The designer then added: crafting must serve **squad building** and a **turn-based RimWorld**; gold must be valuable, with an **obvious, repeatable gold sink**; RimWorld's expensive trader stock is what makes players collect gold; study Song of Syx's balance principles. Seven research notes (E-0087, `experiments/E-0087-*/notes/` A–G) back this proposal. Nothing here is balanced or tested.

Cross-check of `docs/findings.md`: this answers E-0027 (quest-only gold piles up), E-0044 (an always-open market makes gold buy everything) and E-0013 C2/E-0014 (a premium merchant nobody needs and higher prices fail): the sinks below sell things quests never drop, in visit windows, and never rely on raising a price on one item. It also respects E-0013 C2's finding that a steep exponential price ladder against slowly growing income leaves gold idle.

### Designer's reply to the first version (verbatim, 2026-11-06)

> key questions: do we still want the "crafting process" to take wee or isntant? (2) do we want "recipes" or use ai to our advantage instead? eg say we create a "stew" food type. we throw items into the pot and ai determines if its a stew. for divisions, pls divide by the skill required first: smithing, cooking, alchemy, tailoring. anything else? agree with no shopfront for now: i think result are just either sold directly or for fulfilling requests -- i think with this division of key money makers, the request board should be split accordingly. gold sink for trader sounds good. i think we just need to make a lot of upgrades much more epxnsieve, especiallyt he infinitely repeatable ones, as gold sinks. quest consumable bad, too much micro. this "infinite repeatable upgrades with small benefit" is basically your "safe forge refingmenet' but whole-game-wise. what do you think? pls refine

### Designer's second reply (verbatim, 2026-11-06)

> ok time is very weak, lets postpone taht deiciosn. add Crafting as another division. now the weakest part your research didnt even touch (wtf) is the crafting itself -- do it just "put random materials and go boom"? is that really what most games do? is there a fun minigame or something that widely used or soemthign? or fun? pls research properly wtf are you doing

Settled by it: **the crafting-time decision (weeks versus instant) is postponed**, and **Crafting (carpentry) is a fifth division now**. The weakest part is the **crafting act itself**: E-0088 researches what the player actually does when crafting and which interactions are fun; section 1 below is provisional until that is done.

Settled by the first reply: divisions are split by the skill required (Smithing, Cooking, Alchemy, Tailoring); no shopfront for now; results are sold directly or used to fulfil requests, and the request board is split by division; the trader calendar is a good gold sink; quest consumables are rejected (too much micro); a lot of upgrades become much more expensive, especially the infinitely repeatable ones, as the main gold sink. The rest below is Claude's refinement for the designer's review.

## What the research says (short)

- **Fun comes from a few decisions, not from the act.** Materials with printed properties, a crafter whose skill sets a ceiling, a preview with odds, one chosen bounded gamble, discovery that persists, output aimed at a specific person (A, E). Execution minigames wear out and cannot be played as text.
- **Divisions feel different by their output and uncertainty, not by renamed recipes** (B). **Every division must feed another division or a merc**, or players ignore it (Wartales, E).
- **Crafting that ignores who crafts is dead weight** (E). Cap crafting income below contracts (Bannerlord).
- **A shopfront is mostly chores and brings gold in without spending any** (C).
- **Gold is valuable when it buys something nothing else buys, the want comes back, and the spend is a choice** (F). RimWorld's traders sell what the colony cannot make, in short visit windows. Players resent paying again for what they already have.
- **Song of Syx** (G): labour is the value unit (our WP/gold peg); money is for spending; every industry has the same ceiling and peaks at a different stage; a runaway income source is a bug; not for us: money decay, threats scaling with wealth.

## Proposal (refined)

### 1. The Workbench (the time rule is postponed; the craft act itself is under research in E-0088)

Every division works the same way. A **crafter** holding the division's skill works a **project** at the division's bench.

- **Time is postponed (designer).** Weeks versus instant is not decided. The following is the earlier proposal, kept for reference: a project costs work points (WP), the same unit as home jobs (1 WP = 10 gold). The crafter's weekly output W(skill) decides how long it takes; a typical project is 1 to 3 weeks (tunable). Progress persists and the preview shows the finishing week. **One project per crafter, no queue** (no micro), and the crafter is busy: not on the quest, not on a home job. That makes crafting a real choice priced against home output, and it makes who crafts matter twice: quality and speed. Instant crafting would have no cost and no reason to care about the crafter. Today's Smithy forges instantly with no worker (D-0300); under this proposal it needs a Smith.
- **Dealt inputs with printed properties.** What you can make follows what dropped, what you bought and what your other benches made, so there is no solved spreadsheet.
- **The crafter sets the ceiling.** Skill and talent stars decide inherit slots, seams or tag slots; traits tilt or remove a bad outcome. A better crafter is a reason to recruit.
- **Preview, then confirm.** Result, odds, cost, weeks and the named beneficiary are shown first. Inputs and a gold fee are consumed at the start.
- **One chosen, bounded gamble** (optional): the base result is certain; failure falls back to the base, never destroys, and a "lock one mod, reroll the rest" option exists.
- **Discovery persists** in a journal; known recipes are one-click bills. A failed combination always says why.
- **Rare inspiration:** a skilled crafter occasionally asks for specific stock; if supplied that week they make something exceptional, otherwise it lapses.

### 2. Recipes or AI? Rules decide, AI names

The "throw things in the pot" feel is kept, without AI deciding the outcome.

- **The engine owns the result.** Every ingredient has printed tags and numbers in a data table. A dish **family** is a rule over tags, not a named recipe: for example Stew = a liquid base plus at least 2 solids; Roast, Pie, Feast are other rules. The tag mix then fixes the effect and quality. The same inputs always give the same result, on reload and on every machine. A rule describes many dishes, so there is no long recipe list to write, and the player still discovers families by experiment (Breath of the Wild's and Potion Craft's appeal).
- **The AI names and describes.** When a dish, potion, garment or masterwork is made, the cheap model writes its name and a line of flavor ("Barrow Stew") in the **existing end-of-week report batch**, not a separate call per craft. The name is cached in the journal by the input signature, so the same dish keeps its name. With AI off a template name is used and the game plays the same.
- **Why not let the AI judge "is this a stew?"** The result would differ between players and reloads, so nothing is learnable and no one could share what they found; every craft would need a call, with latency and cost; the game would stop working with AI off; and our own runs found AI-judges-AI net negative (AGENTS.md; findings). The AI's strength is invention and voice, so it gets those.

### 3. Divisions, by the skill required

| Division | Skill | Material | Verb and uncertainty | Output and squad tie |
|---|---|---|---|---|
| **Smithing** | Smithing | gear materials (star, level, skill mods) | **Create**: combine materials and choose which mods inherit; same-skill mods merge; chosen gamble | the kit, permanent, bound to one merc |
| **Tailoring** | Tailoring | trims carrying one mod; cloth | **Modify** an existing kit: sew a trim on, botch risk shaves another mod; also garments for the Clothing need | a re-tuned kit; Clothing points |
| **Cooking** | Cooking | provisions with tags | **Combine** by tag rules into dishes; quality and variety raise the item's points | the Food need, so Morale, so level gates; orders |
| **Alchemy** | Alchemy | reagents with hidden properties | **Discover**, then brew; side effects on strong tonics | medicine for the Infirmary; **reagents that feed the other benches** (flux and tempering oil for Smithing, dyes for Tailoring, spices for Cooking) |
| **Crafting** (added by designer) | Crafting | timber and hides by star | **Create** wooden gear parts and base fixtures; quality from the crafter | fixtures for needs and Prestige; parts and hafts that feed Smithing; orders |

- **Anything else?** The skill list also holds Crafting (carpentry), the five magic schools, Doctor, Lore and Survival. **Crafting** is the natural fifth division (wooden gear parts and base fixtures, RimWorld-style quality), and **enchanting by the magic schools** could come after it. Doctor, Lore and Survival do not suggest a division of their own: Doctor's output is medicine (Alchemy, Infirmary), Lore's is research.
- **Without quest consumables**, each division still has a squad tie that is not per-quest micro: Smithing and Tailoring change what a merc wears; Cooking raises Morale, which gates levels; Alchemy raises other benches' ceilings and heals. The cross-division inputs (Alchemy reagents) are chosen inside a project, not packed per quest.
- **Warnings (B):** Tailoring is Smithing renamed if it forges a second piece; it stays "modify what exists", and "one kit, no slots" holds. Cooking and Alchemy merge if both just make a buff; Cooking is safe, known rules, bulk goods for needs and orders, Alchemy is discovered, risky and strong. Each division gets the same ceiling but a different best phase (Cooking early, Tailoring mid, Smithing mid to late, Alchemy late); a division that out-earns the rest is a bug (G).

### 4. Selling: directly, or through a request board split by division

- **No shopfront.** The squad is the first customer (kits, Morale goods). What is left over is **sold directly** at a spread (RimWorld sells at 60% of value, buys at 140%): a crafted piece sells for **less than its inputs plus labour**, scaled by quality (RimWorld's good-quality tribalwear pays about four times normal). Direct sale is the liquidation floor, not the business.
- **Orders are where the profit is.** The Contracts Office board is **split by division** (Smithing, Cooking, Alchemy, Tailoring), plus Contracts (hire a merc or thrall) and Captive orders (D-0389). Each division's orders ask for that division's thing: a gear commission names mods and stars; a feast order names tags and quality; an alchemy order names a property; a garment order names a trim. Finite weekly orders, a premium of about 120–150% of value (tunable) paid in gold or things the squad wants.
- Crafting income stays below what contracts pay for the same person-week.
- If testing shows this too thin, add in order: a market-day shelf with a price dial, reputation per division, standing orders, rival companies as buyers (C).

### 5. The repeatable gold sink (designer's key point), revised

1. **Crafting costs.** Every project takes a gold fee plus inputs, some sold only by the Market or the trader. The weekly floor.
2. **The trader and recruiter calendar** (designer: good). A visiting trader on a visible schedule ("the Slaver's caravan, week 34", shown weeks ahead) sells what quests never drop and benches cannot make yet: rare recruits, trained captives, high-star material and relic tickets, rare inputs, recipes, gear with named mods. Limited stock and silver, a different kind each visit. The player can **sell a merc or captive to the trader at 60% of value** to free a bed. Its top stock sits above what you can craft, so items move from "must buy" to "can make" as divisions improve.
3. **Refinement: the infinite upgrade track** (designer's idea, the primary whole-game sink). Every building and every bench carries a repeatable **Refinement** node. Each purchase gives a small, visible, capped benefit (a few percent of output or quality shift, additive, diminishing so it cannot snowball), and costs more each time. This is the safe forge refinement generalized: the per-item reroll ladder is dropped, and the Smith's optional "lock one mod" gamble in the Workbench stays as the only per-item rerolling.
   - **Price:** rises with the number of refinements the whole base already owns (one shared counter), so the player cannot dump everything into one building and there is always a next purchase. Priced in gold plus a small share of goods (so it also drains stock piles, E-0027), indexed to the base's tier (ambition), not to the bank. **Keep the next purchase about 4 to 8 weeks of that tier's surplus away** (the existing upgrade rule, D-0302), using a gentle curve (about 10 to 20% a step, tunable), because steep exponentials left gold idle (E-0013 C2).
   - **Milestones:** every 10th level on a building unlocks a notable named effect (a new capability, not +1%), so the track has visible goals.
   - **One-time upgrades and building costs become much more expensive too** (designer), as a balancer pass (BT-008); no numbers are changed here.
   - Chosen, not a toll: skipping Refinement still lets the player win on-level.
4. **Wages that track merc quality** stay as they are, never triggered by the bank.
Dropped: quest consumables (too much micro), the per-item reroll price ladder (folded into Refinement), paid training (conflicts with D-0390's XP rule; undecided).

Tests every craft feature must pass (F): what does the gold buy that nothing else buys; does the want come back in weeks 100–240; who benefits; is it a choice, not a toll; does the cost scale with ambition, not the bank; can failure destroy something (no); is the anchor visible in week 5; does crafted output sell above inputs plus labour (no, except on orders); is it supply-capped; can the bench judge it (not the trader sink: needs a hand playtest).

### 6. Build order

1. **Slice 1:** the Workbench for **Smithing** (WP projects, Smith matters, combine and choose inheritance, the gamble), crafting costs, **Refinement**, the trader calendar with sell-a-merc, and the Smithing board on the Contracts Office.
2. **Slice 2:** **Cooking** (tag-rule dishes, Food need, Cooking board), then **Alchemy** (reagents feeding the other benches).
3. **Slice 3:** **Tailoring**; then Crafting (carpentry) and enchanting; the relic showcase after that.
Quests stay the starting path (D-0392).

## Questions for the designer

1. **Direct-sale spread:** crafted goods sell directly for less than their inputs plus labour (about 60% of value, scaled by quality) so orders are where profit is. Agreed? This relaxes D-0301 ("goods never sell") only for crafted output.
2. **Refinement priced in gold plus a little goods**, with one shared counter and a milestone perk every 10 levels. Agreed?
3. **Crafting (carpentry) as the fifth division** after Tailoring, and enchanting later? Or leave them out?

## Consequences

If accepted: design/quests.md (forging) and base.md (workshops, Market, upgrades) gain the Workbench, divisions, split board, trader calendar and Refinement; D-0391's Smithing and Showcase drafts are superseded; the showcase waits until after slice 2. BT-008 holds the upgrade-cost rebalance. The Smithy needs a Smith Job. Numbers (WP per project, fees, slots, odds, prices, refinement curve) are balancer tunables. No code until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md, D-0419): the workbench crafting design was not built.
