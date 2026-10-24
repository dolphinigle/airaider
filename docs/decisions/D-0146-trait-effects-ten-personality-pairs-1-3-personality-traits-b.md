---
id: D-0146
title: "Trait effects: ten personality pairs, 1-3 personality traits, body sizes"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0036]
superseded-by: D-0147      # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0145 set the trait kinds, the body axes and the ten personality pairs, with effects to follow. Claude drafted mirrored trade-offs (Fort of Chains style: each end has one upside and one downside, the other end the reverse). The designer, 2026-10-24:
- "brave should be more damage but less healing taken. hubmle/proud should be healing/shield done vs healing/shield taken. patient/reckless is reduced in turn 1 vs stating from 3 turn but not that extreme. probably just SPEED. like +1 speed from round 3 but -3 speed on round 1. kind/cruel should be more healing vs more damage."
- "the rest are good." · "1-3 sounds good."

## Decision

**Personality: 1–3 traits per merc, usually 2** (restates D-0036's "one or two"). Working odds (Claude): 1 at 25%, 2 at 50%, 3 at 25%. Never both ends of a pair.

**Personality effects** (sizes are working numbers, nudged in the balance pass):

| Pair | One end | Other end |
|---|---|---|
| Brave / Craven | 🦁 Brave: 10% increased damage, 15% reduced healing received | 🐔 Craven: 15% increased healing received, 10% reduced damage |
| Calm / Wrathful | 🧘 Calm: 20% increased damage at full HP, 10% reduced below half HP | 😡 Wrathful: up to 30% increased damage the more HP lost, 10% reduced at full HP |
| Humble / Proud | 🙏 Humble: 15% increased healing and shields given, 15% reduced healing and shields received | 👑 Proud: 15% increased healing and shields received, 15% reduced healing and shields given |
| Patient / Reckless | ⏳ Patient: +1 speed coin from round 3 on, −3 speed coins in round 1 | 💥 Reckless: +3 speed coins in round 1, −1 speed coin from round 3 on |
| Gregarious / Quiet | 🍻 Gregarious: 25% more stress removed at the Tavern, 25% less when resting | 🤫 Quiet: 25% more stress removed when resting, 25% less at the Tavern |
| Kind / Cruel | 🤲 Kind: 15% increased healing and shields, 10% reduced damage | 😈 Cruel: 10% increased damage, 15% reduced healing and shields |
| Temperate / Greedy | 🍵 Temperate: 10% less stress taken, 10% reduced quest gold | 💰 Greedy: 10% increased quest gold, 10% more stress taken |
| Stubborn / Fickle | 🐂 Stubborn: +15% debuff resistance, −1 speed coin | 🍃 Fickle: +1 speed coin, −15% debuff resistance |
| Chaste / Lustful | 🕊 Chaste: 10% increased XP, 3% reduced crit chance | 💋 Lustful: 5% crit chance, 10% reduced XP |
| Zealous / Cynical | ✝ Zealous: a shield worth 10% of max HP at fight start, 3% reduced crit chance | 🤨 Cynical: +1 dodge charge at fight start, 10% reduced healing and shields received |

**Body sizes and odds** (Claude's working numbers; D-0145 set the directions):
- 💪 Strong / 🦴 Weak: 10% increased / reduced damage.
- 🪨 Tough / 🍂 Frail: 10% increased / reduced max HP.
- 🦒 Tall: 10% increased damage, −1 speed coin · 🐁 Short: +1 speed coin, 10% reduced damage.
- 🍖 Fat: 15% increased healing received, −1 speed coin · 🥢 Skinny: +1 speed coin, 15% reduced healing received.
- Marks: 🦅 Sharp-eyed: 5% crit chance · 🩹 Scarred: no effect.
- Each axis rolls 20% one end, 60% neither, 20% the other. The merc's star leans Strong and Tough; the top stat leans its matching end (high STR → Strong, high CON → Tough). A mark: 40%, one at most.
- Stars (D-0068): a trait's star scales its upside only. Weak, Frail and Scarred have no star.

## Consequences

- D-0036 is superseded; its intent stands (traits say who the merc is and never need managing).
- **Known gap for the balance pass:** Proud's and Cruel's downside cuts healing and shields given, which a merc without heal or shield abilities never feels. Fix then if it matters (e.g. deal those two only to mercs who heal).
- design/mercs.md §Traits carries these numbers.
