---
id: D-0310
title: v5 foes: a quest's family sets Weak and Resist, its traits are dealt battle mods, the AI names foes and picks from deals
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0033]              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/enemies.md, archive/v4/design/quests.md, archive/v4/design/ai.md]               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0309 item 3 asked Claude to design v5's foes, Loop Hero-inspired and simple. Claude's first draft gave foes their own traits and roles (fodder, fighter, brute, caster). The designer, 2026-11-01: "traits are quest traits not foe traits. like swarm doesnt make sense to be a foe trait. families are fine for v5. we want enemies to be ai generated eventually. it should be simpler now since battle system is simple so we just ask ai to create names for 2-3 enemise per quest. families should tie to weak/resistances. not sure if roles are still a thing in the current design anymore, pls check. bosses are just there for oomph factor now. scaling is balancer task later, now we want to get the concepts first. redo."

Then: "families maybe: Undead, Beasts, Humans, Constructs, Fae -- actually can you check other games like path of exiles for what \"classes\" are there. Also we want the weak/strong to be balanced. there should be an Unknown or Other too that has neither weak or strength, and ai picks instead. ai should be picking stuffs to for quests, eg pick traits, etc. see v4 quest ai for inpisrations but dont take it blindly. For v5 look, can do similar to v4: use a CHEAP ai model (dont make the same mistake it using an expensive, one image should be 0.001$ ish preferably, propose first. it used 10$ irresponsibly for prototyping). v4 spriting system is good, reuse it. for now can do similar to v4, but instead of per role, do it per family eg one boss sprite one normal sprite per family or smth to save $$$ for testing."

Claude compared foe types in other games (from memory): Path of Exile (Humanoid, Beast, Undead, Construct, Demon, Eldritch), Grim Dawn, Darkest Dungeon (Human, Beast, Unholy, Eldritch), Battle Brothers, D&D. The designer: "my pick: Humanoid, beast, undead, construct, eldritch, unknown from path of exile is good." Everything else in Claude's redo was not objected to, so it stands (D-0308's rule).

Roles checked: v5 has none. v4's nine foe roles set speed and kits (archive/v4/design/enemies.md); v5 foes have no kits, and D-0297's level table sets the numbers, so roles have no job.

## Decision

**Families** (designer): **Humanoid, Beast, Undead, Construct, Eldritch, Unknown.** A quest has one family, shown on its card. AI-generated families come later; v5's list is fixed.

**A family is flavor plus a fixed Weak and Resist**, so the player learns it. With five families and five damage types, each type is a weakness once and a resistance once (balanced). The pairs are Claude's draft, editable:

| Family | Weak | Resist |
|---|---|---|
| Undead | Fire | Frost |
| Eldritch | Physical | Chaos |
| Construct | Lightning | Physical |
| Beast | Frost | Lightning |
| Humanoid | Chaos | Fire |
| Unknown | none fixed: the AI picks per quest | |

- **Unknown:** the engine deals about 3 balanced Weak/Resist pairs (or none), and the quest call picks the one that fits the foes it wrote.
- **Immune** is rare: on some hard quests the family's Resist becomes Immune (balancer).

**Traits are the quest's, not a foe's:** the quest's battle mods (D-0295: Swarm, Single target, Evasive, Thorns, Regenerating, Boss), with no link to the family. Swarm and Single target set the fight's foe count (5, 1); otherwise 2–4.

**A foe is a name and a look.** No roles, kits, abilities or AI; its stats come from the quest's level (D-0297's table), shared by a fight's foes; it attacks front to back.

**The boss is oomph only** (designer): a bigger foe in the quest's last fight, named by the AI, with no rule and no required answer.

**Numbers are the balancer's:** stats per level, foe counts, battle mod counts per difficulty, when Immune appears.

**The quest card call** (v4's rule: the engine deals menus, the AI picks and writes, the engine checks every pick):
- engine: level, difficulty, length, family, place, two keyword atoms, drops and budget, and how many battle mods and checks;
- AI: picks the battle mods from an even-threat deal (about 4), the check skills from a deal fitting the place (about 5), and for Unknown the Weak/Resist pair; writes title and hook; names 2–3 foes and the boss.
- One call per quest card (single-shot). v4's ability-flavor picks are gone (v5 foes have no kits).

**Looks** (v4's sprite system, D-0210: one prompt per sheet, three dictated poses, magenta background, split by outline): **per family, one normal sheet and one boss sheet** (12 sheets), on **`gpt-image-1-mini` at `low`** (D-0209). AI-named foes wear their family's sprite; only the name changes. Mercs reuse v4's merc sprites as they are. One test family first (E-0033), priced from the API's usage, then the rest.

## Consequences

- D-0309 item 3 is done; the base grid is next.
- D-0295's Weak/Resistant/Immune mods now come from the family, not from the deal; the other battle mods are dealt.
- v4's foe roles, stars, mods and kits are gone; the v5 design/ page on foes (step 4) is written from this.
- Sprite cost: about 12 cheap sheets for all foes.

## Options considered

- Foe traits and roles (Claude's first draft): rejected; traits belong to the quest, and roles have no job without kits.
- Fae instead of Eldritch (designer's first list): the designer picked Path of Exile's set.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
