---
id: D-1149
title: An ability shows its hit, its single-target damage a second, its damage type; its mods explain themselves
status: accepted
date: 2026-11-28
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, verbatim (D-1103 point 626): "ability should make its mods icons hoverable, also ability should show the damage number (eg 8
every 2s), its dps single target, and its damage type". The merc card showed the ability's name, rule in words and bare mod icons; its hit
and cooldown sat in a tip only, and the mods' words were the AI prompts' one-word glosses. Display only: no rule or number moves.

## Decision

**One engine read, `fight/view.ts` `abilityView(fightMerc)`, carried on `fighterView(...).ab`; both UIs print it.** Every number is the
fight's own, read off the merc's fight entry (fightMerc: its 100% hit, cooldown, damage a second, type, mods) and the sim's own lines:
- **Its hit:** the 100% hit × its damage part's share (`partsOf(ability, 'Merc')[0]`), the hit sim.ts `use` lands on the front foe.
  Shown as the fight log shows amounts (one decimal below 10).
- **Every:** the seconds between its uses as the sim plays them: the cooldown rounded up to a tick (`steps.ts` `mercEvery`; sim.ts
  restarts a merc's timer at the tick it acts on, so Quick's 1.834 s plays as 1.9 s, D-1111).
- **Its reach:** "to every foe", "to each of the front two", Cleave's "(4 to the next foe)", a DoT's "(+9 over 3s)" (its own DoT and
  Poisonous's, as `use` adds them).
- **Single-target damage a second:** (the hit + its DoT on the front foe) ÷ every. Crits and the place bonus are left out (both
  move with the roll and the line); Keen's tip gives its crit.
- **What its effect gives,** in numbers, from `use`'s lines: a block or heal of its second part × its damage a second × its cooldown;
  Weak, Mark, Strength for its cooldown; Knock back and Rally as seconds; Spikes' strike back; Execute and Berserk "up to +90%".
- **Its damage type:** `typeLabel` with the game's type icon (Dark for Chaos).
- **Each mod:** its name stays visible on a chip (icon + name); the tip adds what it does in plain words with its number from
  `P.foes.abilityMods` (Keen "crits 10% more often, a crit hits ×2"; a passive "+1 Strength"). The chip is focusable, so a tap opens
  its tip as the tip layer shows focused tips; hover opens it at once.

**Where it shows:** the merc card and its popup (MercInspect, OtherInspect: the full block), the recruit coach (the name and the same
rows beside the class icon), the Roster's hover peek (in the class chip's tip). Text UI: the merc card's Ability block, the combat
sheet, and every merc line's `Battle:` row (the roster and the squad picker):
`Spikes · 7.5 every 2s, 3.8 a second (single target) · Dark · strikes back for 3.9 the first time it is struck · mods: Slow Start (hits 2% harder each use, up to +20%), ...`.
The board's squad slots keep Power; a face there opens the unit card with the block.

## Consequences

- A test (`v5/test/ability-view.test.ts`) plays four game mercs on four abilities and checks the shown hit, interval, DoT and Guard's
  block against the sim's logged ones; a GUI check (`v5/test/gui/ability-view.mjs`) reads the card's row and opens a mod's tip.
- The AI prompts keep their one-word mod glosses (`ai/prompts/common.ts` MOD); the card no longer reads them.
