---
id: D-0204
title: "The pre-v4 abilities and foe kits follow E-0017's migration, with its proposed fixes as v4 defaults"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0007, E-0012, E-0017]
sources: []
---

## Context

E-0017 `migration.md` translated all 267 merc abilities (E-0007 `baseline.mjs`), the mod catalog and E-0012's foe kits and mods into the new status vocabulary, with 37 flags where an old card leaned on a removed rule. The designer allowed the token list to grow as needed (design/statuses.md). Play tunes all of this (D-0198 → D-0202).

## Decision

- **v4 ports the ability and foe data through `migration.md`, taking each flag's proposed fix as the default.** The ones that shape the rules:
  - a token's base land chance: merc cards 100%, foe cards 60% (E-0012), minus resistance (F1); a card with no number uses E-0012's defaults: 2 copies of most debuffs, Block and Haste, 1 of Strength, Blessed and Keen, states 2 turns, Stealth 3 (F2);
  - a DoT's potency comes from the actual hit; "strong" stacks are ×1.6, "light" ×0.6; foe stacks are 35% of the foe's hit (F4, F5, F38);
  - armor break gives Physical Vulnerability (F6); Raging becomes Strength+ (F8); self-drawbacks become tokens (F7, F28);
  - "per debuff" counts each token kind, bad state and stack kind once (F14);
  - **Stealth ends when the holder deals damage** (F15); **Blessed and Cursed are spent on any action that flips coins** (F44);
  - new tokens: **Empowered** (+50% power on the next action of any kind, + tier +75%), **Lingering** (the next action's stacks +1 count, tokens +1 copy, states +1 turn), **Echo** (the next action fires twice) (F10, F21);
  - new states: **Leech** (attacks heal 15% of damage dealt), **Steeled** (no stress gained), **Frostguard** (each attacker gets Chilled), **Vengeful** (each attack taken gives 1 Strength) (F17–F20);
  - Riposte at 60% for 1 turn, 40% for 2 (F12); family per-status resists move into the family Defense table (F32); boss phase rage is a phase stat, not a token (F36);
  - Warfare, Animal Companion and Dark each get one Marked payoff (F11).
- Names stay working until the designer renames them: the foe mod Warded clashes with the Ward token (proposed: Spellproof, F31).

## Consequences

- design/statuses.md lists the new tokens and states. Token sizes jumped from the old effects (F3), so statuses get a value check in v4's balance pass (F35).
