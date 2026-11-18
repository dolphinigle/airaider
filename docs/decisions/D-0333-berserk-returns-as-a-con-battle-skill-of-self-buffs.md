---
id: D-0333
title: Berserk returns as a CON battle skill of self-buffs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0296 ("Removed for now: Berserk …"); D-0296 stands otherwise
amends: [D-0296]       # backfilled 2026-11-18 from the text
superseded-by:
evidence: []
sources: []
---

## Context

D-0296 removed Berserk "for now, we can add them later if we need". With D-0332 giving each battle skill an attribute, the designer brought it back so every attribute has three (2026-11-03): "Add the "berserk" skill to CON and propose its abilities -- this way all attributes have three battle skills ... for the berserk abilities it should be mostly self buffs with some attacks, eg,. deal 50% damage adng give self str, or "halve its cooldown when < 50% hp"".

## Decision

**Berserk** is a battle skill. Its damage type is Physical and its attribute is CON (D-0332). It has no minimum star, like the other weapon skills. There are three abilities in its pool (D-0293 deals three, so the AI picks the one it likes). Each is worth about 100%/s, priced by combat.md's table, and the new effects are priced below (sketch):

| Ability (generic) | Cooldown | Effect | Worth |
|---|---|---|---|
| Mighty Attack | 3s | 210% hit (70%/s), then the **Strength+** token on self | 70 + 30 |
| Desperate Attack | 5s | 200% hit (40%/s); passive: **below half HP, all its cooldowns run twice as fast** | 40 + 60 |
| Mighty Bracing Attack | 8s | 500% hit (62.5%/s), then the **Strength+** and **Block+** tokens on self | 62.5 + 18.75 + 18.75 |

The designer's review (2026-11-03): "frenzied strieks hould give the buff token instead of unnamed buff. same with warcry which gives both offensive and defensive buff (eg give self block+ -- reduce damage of next hit by 30%)". The third ability's timed Enraged state from the first draft is gone; both buffs are tokens.

- **Generic names** (designer: "berserk abilities good but the names are bad, should be generic names"). The first draft called them Frenzied Strike, Blood Frenzy and War Cry. The new names follow the adjective pattern of the 44, where Weakening gives Weak and Crippling gives Weak+. **Mighty** gives Strength+, **Bracing** gives Block+, and **Desperate** is the low-HP haste. The AI renames each ability in game (D-0293).
- **Accepted** by the designer (2026-11-03): "berserk abilityes ok".
- **New tokens** (D-0296's token rule: it works on its holder's next hit, then is spent):
  - **Strength+** (on a merc): its next hit deals 30% more. Strength stays at 15%.
  - **Block+** (on a merc): the next hit it takes deals 30% less.
- **Prices** (sketch; the sim measures each before use, D-0306):
  - Strength+ and Block+ are priced like Weak+: 30%/s at a cooldown of 5s or less, × 5 ÷ the cooldown above it.
  - **Below half HP, twice as fast** doubles the merc's whole output for the share of a fight spent below half HP, about 30%. That is worth about 60%/s.
- **Mods** work as for any battle skill.
- **Art:** Berserk is a new top-skill art row: 12 sheets, one per race and gender (D-0327).
  - Men: battle-crazed hunks.
  - Women: wild variants of each race's girl.

  The table rows come first for review, then the images.

## Consequences

- combat.md's ability table gains Berserk. Its "cut skills" line drops it. Tokens gain Strength+ and Block+, and passives gain the low-HP haste.
- The fight sim needs Strength+ and Block+ tokens on self and an HP-gated haste passive.
- The 15 battle skills sit three per attribute (D-0332).
