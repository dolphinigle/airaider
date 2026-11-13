---
id: D-0561
title: Combat overhaul: how the engine builds D-0556 (class data, mod deals, damage types, the clock, the recruit roll, the AI call)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0202]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0556 (accepted 2026-11-13) replaces v5's combat: four classes, one attack and one timer per unit, a dealt move, mods and a flavour style. It leaves the engine's details open. These are Fable's calls for the build (the coordinator session runs on Fable; the core tenet makes it the decision maker). Implementation only: the design is D-0556's. Every number here is a starting price the balancer may move.

## Decision

1. **Class and move data in one table.** The four classes, the no-skill row and the 18 moves are rows of data (attribute, cooldown, %/s, the rule's fields); a fighter's rules are its class row with its move's row laid over it. The reference for each rule is the toy `docs/mocks/combat-overhaul/core.js` (`CLS`, `STYLES`, `makeFight`); its numbers are the starting prices: Melee 2.4 s, 160%/s, Tough 25%, touches; Ranged 1.5 s, 180%/s, never dodged; Magic 5 s, 70%/s to each foe; Spirit 3.5 s, 110%/s; no combat skill 2.4 s, 100%/s, touches. The 47 abilities, their port from `docs/battle-abilities.html`, D-0306's price check, the five weak abilities, the per-merc queue and every token go.
2. **Skill names and the old skills.** The combat skills are `Melee` (STR), `Ranged` (DEX), `Magic` (INT), `Spirit` (CHA); CON has no combat skill and still gives HP. Minimum stars: Magic 2, Spirit 2, the others as before. Wherever data named one of the 15 old skills (background skews, ticket leans, relic umbrellas, art keys) it maps: Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Berserk to Melee; Shooting, Throwing to Ranged; Fire, Frost, Lightning and Dark Magic to Magic; Holy Magic and Animal Companion to Spirit. Where the old name is now a style (a Monk's Unarmed), that style is put in the merc's style deal.
3. **The recruit roll.** 0 or 1 combat skill at 50 / 50 (was 50 / 10 / 40 for 0 / 1 / 2); the class is rolled evenly, one weight a class in params. The founder has exactly one combat skill (was two), from Melee, Ranged or Magic, never Spirit (D-0556 item 12).
4. **Mods.** The v5 list less Leech, values unchanged, on the one attack. Not dealt: Accurate to Ranged; Cleaving to Magic; Warded to Ranged, Magic and Spirit (only Melee and no-skill mercs touch); Wounding with the Withering Blast move; a conversion to Magic (its type is rolled) or Spirit (its hit has no type). A merc with no combat skill has no mods, as before. A mod that changes a hit names itself on the fight event.
5. **Damage types.** Melee, Ranged and no-skill hits are Physical (a conversion mod changes it). A Magic merc's type is rolled evenly from Fire, Frost, Lightning, Chaos when the merc is rolled and kept for life; Chaos is shown as **Dark** everywhere (the label only). Its style deal is its type's own style plus two more that fit: Fire: Elemental, Blood; Frost: Elemental; Lightning: Elemental; Dark: Blood; and Ancient blood and Unorthodox for all four. A Spirit hit has no type: never weak, never resisted, never immune.
6. **The clock.** From 30 s (45 s in a boss fight) every foe hit grows 6% a second. The 180 s stall Retreat goes; a hard stop at 240 s stays as a safety and counts as a lost fight. An event marks the clock's start. The balancer's line: under 5% of fights by squads with no Spirit merc reach it.
7. **Fight length.** The target is the toy's pace, which the designer called right: a normal fight about 15 to 25 s, a boss fight about 25 to 35 s. The foe table moves by at most two numbers (a foe HP scale and a foe hit scale) so lengths land there with the win rate by quest level near main's. Foe timer 3 s.
8. **The AI call stays one call a merc** (v5's ability call, not folded into the recruit call: the smallest change). In: the class, the three moves (plain name and rule), the mod offer, three styles. Out: the move, the mods, the style, the exact weapon or school in a few words, the move's name. A merc with no combat skill gets a name for its plain hit from its best skill. With the AI off the engine's picks and the plain names stand.
9. **Matchup chips come from one pure engine function** that reads the fields the fight reads (class rule, move, mods, damage type) and returns good or bad with a reason for a merc on a quest; both UIs print them in the squad picker, and the quest card says which classes each of its traits wants. A chip exists only where a fight rule does.
10. **Estimate, Power and the auto-player.** The quick analytic estimate is rebuilt from the class table and recalibrated once; the shown odds stay the played-out fight. Power counts every class's attack at its plain-fight worth (200%/s nominal, no skill 100) with mods and HP as before. The auto-player keeps choosing by odds; a habit is added only for a pick a sensible player would not make.
11. **Fight XP.** A fight trains the class skill; a merc with no combat skill trains its best skill at the fight's rate (D-0331's rule).
12. **Relic umbrellas.** Combat covers Melee and Ranged; Magic covers Magic and Spirit.
13. **Unit art.** A style keeps the old skill's art where it exists; the rest fall back to one picture per class from the art on disk. No art is generated in this build (the sprite session, E-0206, owns sprites).
14. **Fight events carry what the stage needs:** each unit's cooldown and starting timer, every action with its targets, amount, HP after, crit and the rules that fired, every change to an attack bar (push, rally) with the new value, heals and wards with their giver, the clock; the result carries damage dealt, taken and healed per merc.
15. **Class balance, one round.** On a plain three-foe fight at equal level and stars, squads of one class win within 10 points of each other; Spirit is measured as the third member (two Melee and a Spirit against three Melee). Each quest trait's own class does visibly better there. Then one `bench --quick` against main.

## Consequences

- `docs/design/combat.md` is rewritten, with the battle-skill parts of `mercs.md` and the ability call in `ui-ai.md`.
- A new game is needed (D-0498).
- The stage (D-0556 item 8) is the next build, UI only, on these events.

## Options considered

- **Folding the ability call into the recruit call** (D-0556's consequence list mentioned it): a prompt restructure with no gain in play. Lost to keeping v5's call.
- **Class weights that favour Melee:** nothing asks for it yet; even weights, one number each, and play decides.
- **Spirit's hit as a new damage type with its own family rows:** a row in every table for no decision the player makes. Lost to "no type".
