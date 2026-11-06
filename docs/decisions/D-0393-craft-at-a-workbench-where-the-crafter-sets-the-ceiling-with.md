---
id: D-0393
title: Craft at a workbench where the crafter sets the ceiling, with a trader calendar and crafting costs as the repeatable gold sink
status: proposed
date: 2026-11-06
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0086, E-0087]
sources: []
---

## Context

D-0392 (designer) made forging into **crafting with several divisions**, asked for a **fun core system** first, and left **shopfront versus requests only** open. Along the way the designer added: crafting must serve **squad building** and a **turn-based RimWorld**; gold must be valuable, with an **obvious, repeatable gold sink**; RimWorld's expensive trader stock is what makes players collect gold; study Song of Syx's balance principles. Seven research notes (E-0087, `experiments/E-0087-*/notes/` A–G; about 25,000 words) back this proposal. Agent D (weekly-loop fit) was folded into the others. Nothing here is balanced or tested.

Cross-check of `docs/findings.md`: this answers E-0027 (quest-only gold piles up), E-0044 (an always-open market makes gold buy everything) and E-0013 C2/E-0014 (a premium merchant nobody needs and higher prices fail): the sinks below sell things quests never drop, in visit windows, and never rely on raising prices.

## What the research says (short)

- **Fun comes from a few decisions, not from the act.** Materials with printed properties, a crafter whose skill sets a ceiling, a preview with odds, one chosen bounded gamble, discovery that persists, output aimed at a specific person (A, E). Execution minigames (Potion Craft grinding, KCD hammering) are charming once and a chore after; they cannot be played as text (A, E).
- **Divisions feel different by their output and uncertainty, not by renamed recipes.** RimWorld uses one quality roll at every bench, yet each output feeds a different system (B). Two divisions that sit at the same point on every axis are the same system with new nouns.
- **Crafting that ignores who crafts is dead weight** (Potionomics, Bannerlord). Wartales (each merc holds a profession) and Star Ocean 2 R (innate talents, shown odds) are the roster-tied models (E).
- **A shopfront is mostly chores** (hidden price discovery, haggling that turns mechanical, price upkeep) **and brings gold in without spending any** (C). Commission boards and an aspirational trader fit a weekly loop.
- **Gold is valuable when it buys something nothing else buys, the want comes back, and the spend is a visible choice** (F). RimWorld's traders work because they sell what the colony cannot make, in short irregular windows, with limited silver. Players resent paying again for what they already have (repairs, rerolls with a rising price on one item, Battle Brothers raises triggered by the bank).
- **Song of Syx** (G): labour is the value unit (our WP/gold peg); money is for spending; every industry has the same ceiling but peaks at a different stage, and a runaway income source is a bug; pressure scales with size, not time; rations are a crafted consumable that the military eats. Not for us: yearly money decay, threats that scale with wealth.

## Proposal

### 1. The Workbench: one shared crafting loop

Every division works the same way, so the player learns it once. A **crafter** (a merc or thrall holding the division's skill) at the division's **bench** works a **project** in a weekly assignment:

1. **Dealt inputs with printed properties.** Materials differ along a printed axis (skill mods and stars for gear, tags for food, hidden properties for reagents). What you can make follows what dropped and what you bought, so there is no solved spreadsheet.
2. **The crafter sets the ceiling.** Skill and talent stars decide how many mods carry over, how many slots/seams open, or how many tags fit; traits tilt or remove a bad outcome. A better crafter is a reason to recruit.
3. **Preview before commit.** The text UI shows result, odds, cost and the named beneficiary, then Confirm. Inputs and the gold fee are consumed.
4. **One chosen, bounded gamble.** The base result is certain. The player may add one risky step with stated odds. Nothing is ever destroyed (E-0014's hone trap): failure falls back to the base, and a "lock one mod, reroll the rest" option exists.
5. **Discovery persists.** What you learn goes into a journal; known recipes become one-click weekly bills. Always print why a combination failed; never demand an output the player cannot yet discover.
6. **Rare inspiration** (Dwarf Fortress moods, RimWorld inspired work): a skilled crafter occasionally asks for specific stock and, if supplied that week, makes something exceptional with an AI-written name; if not, it lapses with no penalty.
7. **Output is aimed:** gear for a named merc, a ration for this week's squad, a dose for one merc, a base fixture. The LLM names and describes; the engine owns every number.

Crafting income is capped below what contracts pay for the same person-week (Bannerlord's lesson), and a crafted piece never sells for more than its inputs plus fee, so crafting is a sink first and a faucet only through commissions.

### 2. Divisions (draft scheme from B, to critique)

| Division | Material | Verb and uncertainty | Output | Who matters |
|---|---|---|---|---|
| **Smithing** | gear materials (star, level, skill mods) | **create**: forge a kit; combine materials and **choose which mods inherit**, same-skill mods merge; chosen gamble on top | the kit, permanent, bound to one merc | Smith's level/stars set inherit slots and shift the odds |
| **Cooking** | provisions (tags: hearty, spiced, preserved ...) | **combine** by a readable rule for the whole squad; fresh weekly, nothing piles up | quest ration: squad-wide buff, plus the Food need | Cook's level sets tag slots and spoil risk |
| **Alchemy** | reagents with hidden properties | **discover, then dose one merc**; side effects | targeted potion or cure | Alchemist reveals properties and lowers side-effect odds |
| **Tailoring** | trims carrying one mod | **modify** an existing kit: sew a trim on, botch risk shaves another mod | re-tuned kit | Tailor's level sets seams and botch odds |
| **Carpentry** (later) | timber by star | create with one roll, fixed in the base | fixtures: need points, WP, Prestige | Carpenter's quality |

Rules that keep them from being one system renamed: each has its own material type, its own uncertainty type, its own consumer, and its own worker lever. Warnings from B: Tailoring is Smithing renamed if it forges a second piece (it must stay "modify what exists", and "one kit, no slots" holds); Cooking and Alchemy collapse if either loses its axis (Cooking = whole squad, known rules, safe, fresh weekly; Alchemy = one merc, discovered, risky, stronger); Carpentry feeds the base, not the squad, so it comes last. The magic essences stay as workshop goods; imbuing is dropped as overlapping Tailoring. From Song of Syx: every division gets the same ceiling but a different best phase (Cooking early, Tailoring mid, Smithing mid-late, Alchemy late); a division that out-earns the rest is a bug.

### 3. Shopfront: no, in version 1

The squad is the first customer. Output goes to the armory and to quests with keep-stock rules. Selling goes through **commissions on the Contracts Office board** (D-0376/0381: a client orders specified gear, normal forge cost and one roll, finite weekly orders, rewards in gold or things the squad wants) and through the trader below. If testing shows the first version too thin, add in order: a market-day shelf with a three-step price dial; reputation per division; standing orders; rival companies as buyers (C).

### 4. The repeatable gold sink (designer's key point)

Gold must buy, every week, things that make a named merc or the squad better. Proposed sinks, in priority order (F, G):

1. **Crafting costs.** Every craft takes a gold fee plus inputs, some of which only the Market or the trader sells. This is the weekly floor sink and scales with how many mercs you gear.
2. **A trader and recruiter calendar.** A visiting trader on a visible schedule ("the Slaver's caravan, week 34", shown weeks ahead) sells what quests never drop and crafting cannot make yet: rare recruits, trained captives, high-star material and relic tickets, rare crafting inputs, recipes, gear with named mods. Limited stock and silver, different kind each visit. The player can **sell a merc or captive to the trader at 60% of value** to free a bed (fixes E-0044's "rooms full" wall). The trader's common stock is worse value than what you craft; its top stock is above what you can craft, so items move from "must buy" to "can make" as divisions improve, and rare inputs from the trader feed your crafting.
3. **Safe forge refinements.** A flat price per try, scaled by kit tier, never destructive, with a lock-one-mod option. The bottomless late sink, and the result goes straight to a merc.
4. **Optional quest consumables** (rations, doses), crafted or bought at the Market (2 × value). An edge for reaching up a tier, never a toll for on-level quests.
5. **Paid training per merc, scaled by level** (to be fitted to D-0390's one-level XP bank rule, not a parallel track).
6. Wages that track merc quality stay as they are; the elite squad's weekly price is visible, never triggered by the bank.

Tests every craft feature must pass (from F): what does the gold buy that nothing else buys; does the want come back in weeks 100–240; who benefits (a named merc or the squad's odds); is it a choice, not a toll; does the cost scale with ambition, not with gold held; can failure destroy something (no); is the anchor visible in week 5; does crafted output sell above inputs plus fee (no); is it supply-capped; can the bench see it, or does it need a hand playtest. The bench cannot judge the trader sink (E-0044), so it needs a hand playtest.

### 5. Build order

1. **Slice 1:** the Workbench for **Smithing** (Smith matters, combine and choose inheritance, gamble, refinement price), crafting costs, and the **trader calendar** with sell-a-merc. This delivers the loop, the sink and the squad tie together.
2. **Slice 2:** **Cooking** rations as the weekly quest-prep sink, then **Alchemy**.
3. **Slice 3:** **Tailoring**; **Carpentry** and the relic showcase later.
Paths: quests are the starting path (D-0392); the Contracts Office board adds commission offers; thrall selling follows D-0389.

## Questions for the designer

1. **Pre-quest consumables.** Do you want a weekly "prepare the squad" step (Cooking rations, Alchemy doses)? It adds the strongest "who do I send and how do I prepare them" moment and a weekly sink, at the cost of one more step. Recommendation: yes, optional, never a toll.
2. **Modifying a forged kit** (Tailoring trims) breaks the "forge once, bound" feel. Acceptable? Recommendation: yes, as a later division with botch risk.
3. **Trader calendar with a sell-a-merc swap** (60%): is selling a merc acceptable to you? Recommendation: yes.
4. **Divisions:** start with Smithing only, as in the build order? Recommendation: yes; add Cooking next.
5. **Safe rerolls** at a flat price as the late forge sink: agreed?

## Consequences

If accepted: design/quests.md (forging) and base.md (workshops, Market) gain the Workbench, the divisions and the trader calendar; D-0391's Smithing and Showcase drafts are superseded by this; the showcase waits until after slice 2. Skill XP, WP and gold stay on the one peg. Numbers (fees, slots, odds, prices) are balancer tunables. No code until accepted.
