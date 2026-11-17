---
id: D-0978
title: The Warehouse and the consumables as built; Claude's readings on the gaps (targets, rolls, the combinator, the auto-player, what is not built)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0369]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0976 asked for the Warehouse (D-0968) and every approved consumable (D-0967 as ruled by D-0972 to D-0975), the Inventory System artifact's proposals approved as Claude's readings. Building them met gaps the records leave open. Each is an engine or detail choice, so Claude decides it here (AGENTS.md: details are Claude's, fixed in play).

## Decision

**The Warehouse**
1. In the Quest and other group, no Job. Its research is a root in the Prestige tab (the ramp's price), built at the tier-2 price (`P.base.buildTier`). No relic slot (the combinator's two places are its own) and no gold levels (it has no output to raise).
2. E = 1 + `P.inventory.tierStep` (0.1) a tier step it runs at (a dimmed step does not count) + 0.1 a Guild Vaults level. Guild Vaults keeps its tier 4, eight levels and price curve (D-0968's reading), now in the Warehouse's tree.
3. The Combinator is the card's tier-3 special at the plain tier-3 node price (goods, gold, ◆4).

**The combine** (approved roll, Claude's details)
4. Gold = `P.inventory.combineGold` 0.5 × the two relics' average sale value. The new relic's star is the two stars' mean rounded down to a half star, its level the higher; Craftsmanship a uniform draw in half steps between the two; the quality pool keeps the higher star of a repeated quality. It needs two relics still loose at the week's end (one placed or sold since drops off). Its AI name is the Forge's relic call, asked at the End week click (`inv.combineAhead`, as `forgeAhead`).

**The consumables**
5. Who: raises, Add, heal, reroll an attack, Annul: mercs and thralls (a captive is pen stock, as Star-up). Skill XP and the attribute trade: captives too (the artifact). The tome: mercs and thralls.
6. A random raise picks among every held skill, commons included; a specific raise is dealt only for a skill that can stand below its star. The volatile raise comes as specific or generic at even odds, both at the specific rarity (D-0972). A volatile fall at the skill's minimum changes nothing, and the odds say so.
7. Add a skill: the star is the recruit curve from max(1½★, the item's star), at least the skill's minimum. Martial deals a class by `P.roster.classWeight`. Volatile Add's pool is the specific skills plus a combat skill while the unit holds fewer than two (D-0585); it removes a random other starred skill. After any add or removal the class falls back as the artifact says; a newly dealt attack keeps its AI picks open until its abilities reply lands (`BattleSkillState.open`), as rerolling an attack does.
8. A half star's XP is the geometric mean of its neighbours (1½★ 300). A target that would gain nothing (the skill capped, the bar frozen or full and held) is dimmed with the reason, so a use is never silently wasted except by a random form's own roll.
9. The attribute trade works on rolled attributes, weights (16 − v)² up and (v − 4)² down.
10. Exalt works on every Unknown, Materials too (a Type, a found quality at the item's star, or a Skill lean). The Unknown's line is rewritten from the templates and its pre-roll dropped (D-0964). The player-facing name is "Exalt an Unknown" (the text never says ticket).
11. A use's dice: the stream of the game's seed and the use's count (`inv.uses`), never `s.rng`.
12. Screens: the Inventory screen holds every use (choices `iv<n>` open a stack, `ivl` back, `iu<k>` use on target k; the combinator's `wc` / `wcx` on the Warehouse card). Text UI: `cli inv`, `cli inv <n>`, `cli use <n> on <k>`.

**The auto-player** (`cli/policy.ts`)
13. Researches the Warehouse at 60 once a consumable waits (25 otherwise); buys its steps and Vaults by the Vaults' payback rule, the Combinator while two loose relics fit no slot; combines those two instead of selling them. Uses consumables: a raise on a skill a unit fights or works with; XP where it gains a level; a tome where it gains a level; heal a merc with two injuries or more; Exalt the best recruit Unknown; a craft or martial Add on the highest-level merc that can take it; reroll a fighter's attack holding fewer mods than its star's usual count; the trade on a unit 4 points lopsided; the volatile forms only where they cannot lose. Annul and the cosmetic rerolls are kept.

**Not built**
14. Shards (no drop source yet), the Material consumables (postponed), Chaos and Divine (not planned), selling (none), "Use a consumable" from a unit's or Unknown's own card, an AI loading screen at use, the consumable images.

## Consequences

- currency.md "Built", base.md (Warehouse row, Decay), prestige.md "The ladder", events.md (key events) carry it.
