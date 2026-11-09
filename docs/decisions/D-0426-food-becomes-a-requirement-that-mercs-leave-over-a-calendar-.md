---
id: D-0426
title: Food becomes a requirement that mercs leave over, a calendar halts food, and relics, Materials, captive tickets and high-star tickets are rare and gated by unlock
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After a night's sleep the designer judged crafting overbuilt for a turn-based RimWorld whose fun is unit interactions (D-0425). Their core issue from earlier playtests: the weekly management has too few decisions, and nothing makes the player badly want gold or Prestige right now. Discussion of how RimWorld makes day-to-day decisions (a visible clock against a shortfall, more jobs than people, named people with needs, events that force a response) led to the rulings below. The Song of Syx need economy stays as it is (designer: "song of syx system also work"). Merc "wants" (a thin layer of individual asks from personality traits) were sketched and are NOT decided; they are the midgame layer for later.

## Decision

Designer rulings, verbatim:

> ok i think we need to make FOOD a requirement that if not fulfilled, the merc will leave. and add calendar system where food production may be halted at certain weeks. the goal is like in rimworld, its to jumpstart the early game. once player reach midgame i think the decisions should widen itself automatically, what do you think?

> (1) food need requirement is good i think. lets have it. calendar also naturally give players a task to rotate work around. material and relic are weak because when you get them i dont feel excited. getting a new merc is exciting, and so is captive (to less extent). relic is fine too once you can start using them (need a ui for assigning relics btw), although on the weaker side. Material is really weak because right now its only used for forging. i think its fine though, just need to make them much rarer instead of like common quest drop right now. and should only drop once you unlock the feature. same with captive tickets, should only drop when you unlock it. ok i think lets do this for now then, revert the crafting stuff completely then just focus on this and esp. balancing. in particular the gold issue where quest rewards doesnt feel exciting.

> RELICS and MATERIALS should be RARE drops and hence exciting.

> merc/captive similar; HIGH STAR TICKETS are rare and exciting.

What to build (Claude's reading of the rulings; numbers are placeholders for the balancer):

1. **Food is a requirement.** A merc whose Food is not served leaves. Claude's proposed ladder: 1st short week a "Hungry" thought; 2nd short week in a row a warning on End week ("will leave next week"); 3rd short week in a row the merc leaves; any fully fed week resets it. The ladder, its length and who goes first are the balancer's and the engine's to tune. This amends the rule "no merc leaves over unmet needs" (D-0291, D-0298, D-0305; design/loop.md rule 14, mercs.md); only Food has it, other needs stay a score (D-0307).
2. **A calendar.** A year of weeks (Claude's proposal: 12) with seasons; food production halts in certain weeks (winter). The forecast is visible on the top bar early, the first halt lands early to jumpstart the opening (Claude's proposal: first winter around weeks 9 to 11, forecast from about week 5). Food does not spoil; stockpiling and the Market's dearer winter food are the answers. The player rotates work around the calendar. Hazards for other needs (Drink in a dry spell, Clothing in the cold, Medicine in sickness season) are the midgame widening, one per researched need, later.
3. **Decisions widen by themselves toward midgame.** The early game has one clear pressure (food and the calendar); later pressure sources (more need hazards, merc wants, events) switch on with the base (researched needs, roster size), not the week number. Principle only; no build yet.
4. **Rare, exciting, gated drops.** Relics and Materials become much rarer quest drops and drop only once the feature that uses them is unlocked. Captive tickets drop only once captives are unlocked. High-star mercs and captive tickets are rare and exciting. Each rare find gets a clear reveal. The Prestige ladder (D-0366/D-0367, D-0422) is where the big prizes (a 3-star+ ticket, a relic) land at known milestones; quests give the small frequent rewards.
5. **A relic assignment UI** in both UIs, so a new relic goes into a slot as soon as it is found.
6. **Balancing is the main work after this**, especially the gold issue: quest rewards do not feel exciting. Song of Syx balance principles apply (D-0397): gold needs near, visible sinks (BT-005, BT-006, BT-008), quest reward size and variance, the two gold avenues (War Room quests and the Contracts Office, BT-009).
7. **Not decided:** the thrall/prisoner system and the crafting system (both to be brainstormed again before any build; crafting code is kept at tag `archive/crafting-2026-11-07`), merc wants, combat readability (BT-004).

## Consequences

- design/loop.md (line 15, rule 14) and design/mercs.md gain the Food-leave exception; design/base.md gets the calendar and the food halt when built; design/quests.md gets the rare/gated drops.
- Not built when this was recorded. Next work is in docs/NOW.md "Plan".
- Rules out: losing mercs over any need other than Food; common relic and Material drops.

## Options considered

- Leave on one short week: too harsh, no chance to react.
- Calendar for every need at once: too many pressures at the start; the widening principle avoids it.
- A merc-wants layer first: kept as the later midgame layer, not the jumpstart.
