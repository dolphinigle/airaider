---
id: D-0394
title: Craft each division by a short decision act with a one-click repeat, not a recipe button
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0087, E-0088]
sources: []
---

## Context

Designer (D-0393 second reply), verbatim: "now the weakest part your research didnt even touch (wtf) is the crafting itself -- do it just "put random materials and go boom"? is that really what most games do? is there a fun minigame or something that widely used or soemthign? or fun? pls research properly wtf are you doing". The earlier proposal (D-0393 section 1) was exactly "preview, then confirm". E-0088 studied the act of crafting in three notes (`experiments/E-0088-*/notes/` H taxonomy and prevalence, I loved minigames, J turn-based and puzzle acts). Playable mocks: https://claude.ai/artifact/UqZCf14Kz34nDQQbeN762g . Nothing here is built or balanced.

### Designer's reply to D-0394 (verbatim, 2026-11-06)

> still not great. pls look around for more. is crafting really this shallow? what is a good core gameplay loop for this money making mech? eg do we want materials we found to have "type tag"? eg "type: weapon base" etc?

D-0394 is therefore provisional. E-0089 studies the whole money-making loop (acquire, process, deliver, reinvest), whether materials should carry type tags, and how orders and demand work. The craft-act findings below stand as evidence.

> **Amended by D-0397:** Potion Craft's map is rejected ("doesnt fit"); Alchemy takes a Potionomics-style ratio puzzle; each division should have its own "thing", so Cooking's act is reopened; PoE-style rerolls and fusion are being studied (E-0090). The table in section 2 is out of date until then.

## What the research says

- **Yes, most games craft by recipe plus a button.** In the academic survey data ("Crafting in Games", DHQ 2017, 64 systems), 41 of 64 have no outcome variation, and 19 of the 28 item-making systems (68%) are a fixed recipe with a menu act; half of those are fully deterministic. Estimate for commercial games: 60–75% menu and press, 10–15% with a real input choice, under 10% where the act is a puzzle or minigame (H).
- **Menu-and-press is not what players hate when it is the instant payoff for earned loot** (Monster Hunter, Terraria). They hate it when it costs time, piles of recipes, materials-as-currency, and endless rerolling (H).
- **The loved acts are short puzzles with visible state and one decision per step:** FFXIV's synthesis rotation, Potion Craft's map, Atelier loops, Potionomics' ratio, Persona/SMT fusion with chosen inheritance, Caves of Qud's capped mod slots, Dragon Quest XI's focus budget, Alchemists' deduction (I, J).
- **Timing and dexterity minigames wear out** (Kingdom Come 2 smithing, Fantasy Life i, Spiritfarer, Cooking Mama) and cannot be played as text (I).
- **Every lasting hands-on act has a skip once you have mastered it:** Kingdom Come 1's autobrew, Potion Craft's recipe book, FFXIV macros and Quick Synthesis, Atelier's Auto-Add. A Stardew skip-fishing mod has about 2.5 million downloads. Play the first solve, then repeat in one click (H, I).
- **Skill should add options, not only odds** (Qud slots, Atelier, FFXIV unlocks); hidden RNG overriding skill is a top complaint (Wartales: 7–8 perfect forges for one Superior) (I).
- Grid-fitting puzzles (Atelier grid, Backpack Hero) play poorly as text and are dropped (J).

## Proposal

### 1. One rule for every bench: play the first solve, then repeat

Each division has a short **decision act** (30–90 seconds) in the GUI with an equivalent text flow. The first craft of a recipe at a new quality band is played. After that, **Repeat best** crafts it at the best quality already proven for that class of inputs in one click. Playing again is optional and pays off when the inputs are new or better, an order is demanding, or a better material arrives. A master crafter far above a recipe finishes it at top quality automatically. Dealt inputs change every time, so a solved opener does not solve the game; macros and "repeat" are accepted, not fought.

### 2. The acts, by division

| Division | Act | Source | The decision | What skill and talent change |
|---|---|---|---|---|
| **Smithing, Tailoring** | **Inheritance under a capacity cap** ("the fusion bench"): pick donor pieces (consumed) and choose which mods carry over; each extra mod costs more; same-skill mods fuse into a higher level | Persona/SMT fusion, Atelier traits, Qud mods | which loot to burn, which mods to keep for this merc or order | skill sets the **capacity**; talent stars set the **merge count**; traits discount or bend costs; a weak smith cannot reach a demanding order at all |
| **Cooking** | **The pot (ratio)**: a dish family is a rule over tags (Stew = liquid base + 2 solids + Hearty:Fresh near 2:1); add ingredients, see the live ratio and tier, order side-constraints (no Bitter) | Potionomics, BotW | which stock to spend this week for which order | skill sets pot size and **how exactly you see the numbers** (a novice sees "Hearty: high"); traits bend rules |
| **Alchemy** | **The map**: each reagent pushes the marker a fixed step, grinding goes further; land in a ring, avoid bone zones; bases are different maps | Potion Craft | route planning, when to stop at tier II or risk III | skill unlocks finer grinds, more water, salts; better loot reaches further; talents reshape tools |
| **Crafting (carpentry)** | **Forge rotation**: a 4–6 turn budget of Heat and Focus spent on progress versus quality, with a turn condition; wood gets a "Grain" resource that restricts legal moves | FFXIV, Vanguard | sequencing a fixed budget | skill tiers **add actions**; talents add a unique action; materials add material-specific actions |

Smithing may also use the rotation as its finishing step, and any bench can take one **optional temper** on top: a push-your-luck gamble with visible odds that falls back to the base piece on a bust and never destroys anything. A shared **order sheet** shows the target (a named merc or an order), the odds and the price before commit, so the commit step is the same on every bench. Alchemy's long layer (reagent deduction from a partial property chart, Alchemists-style) only works if new reagents keep arriving by region; otherwise it is solved by week 40, so it is optional. A **three-step technique draft from the crafter's own deck** (Hades/StS style) makes two crafters differ most visibly and is the one to prototype if the crafter should feel like a person at the bench.

Each division's act stays distinct (rotation for wood and metal finish, inheritance for gear, ratio for food, map for potions), which also answers B's warning that divisions collapse into one system renamed.

### 3. What this changes in D-0393

D-0393's Workbench "preview, then confirm" becomes "play the act, then repeat". Recipes stay rules over tags with AI names (D-0393 section 2); the pot and the map **are** those tag rules (tags are vectors or ratios), not a second system. The crafting-time decision stays postponed. Orders (the board split by division) set targets that the acts try to hit.

## Questions for the designer

1. **Which acts do you want?** Recommendation: Smithing and Tailoring by the fusion bench, Cooking by the pot, Alchemy by the map, Crafting by the rotation, all with Repeat best. Play the mocks first.
2. **Is a played act acceptable on the first solve of each recipe**, with Repeat best afterwards, or do you want crafting to stay one click always? Recommendation: played first solve plus Repeat best.
3. **Prototype the technique draft** (the crafter's own deck) as an alternative to the fusion bench for Smithing? Recommendation: not yet; play the bench first.

## Consequences

If accepted: D-0393 section 1 is replaced as above; design/quests.md (forging) and base.md (workshops) get the acts; the text UI gets a flow per act with Repeat best. Risks (from the research): solvers make the best sequence obvious, so inputs must stay dealt; the same act across divisions feels samey; text screens must stay under about 6 choices a turn; a large XP gap between played and repeated crafts would force the player to play everything, so keep it small. Open for play, not research: does the fusion bench feel good with boring loot, is the pot fun or arithmetic homework (hand-play five dishes), can a player tell two crafters' pieces apart. No code until accepted.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): overtaken by D-0403 and the relic forge (forge.md, D-0419).
