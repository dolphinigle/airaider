---
id: D-0332
title: Battle skills have an attribute and sit in the skills list; the attribute scales the ability like any skill
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0325 ("the 14 battle skills have no attribute") and D-0331 (a weak ability's level leaves out the attribute factor)
amends: [D-0325]       # backfilled 2026-11-18 from the text
superseded-by:
evidence: []
sources: []
---

## Context

The designer asked (2026-11-03) whether battle skills have favored attributes. They don't: D-0325 gives every non-battle skill an attribute and leaves the battle skills to STR, DEX and CON's fight-wide effects (1% a point from 10). The designer: "in the merc card you still want to add their BATLTE skills to the list of skills, and give each an attribute i think (pls propose)".

Claude proposed:
- each battle skill gets an attribute;
- the D-0325 rule applies to it;
- STR's fight-wide damage bonus is dropped, so that a STR weapon doesn't count STR twice.

The designer: "battle skill: sure. lets make the attrs still have effect, just tiny, for fun. Agree with your proposal, but throwing should be STR, unarmed CON, dark magic to CHA. Add the "berserk" skill to CON and propose its abilities -- this way all attributes have three battle skills."

## Decision

1. **Every battle skill has an attribute.** There are three per attribute; Berserk is added by D-0333:

   | Attribute | Battle skills |
   |---|---|
   | STR | Two-handed, Polearm, Throwing |
   | DEX | Dual Wield, Single Weapon, Shooting |
   | CON | Weapon and Shield, Unarmed, Berserk |
   | INT | Fire Magic, Frost Magic, Lightning Magic |
   | CHA | Holy Magic, Dark Magic, Animal Companion |

2. **The attribute scales the ability as D-0325 scales any skill.** The level the ability fights at is the effective skill level × (1 + 10% × (attribute − 10)). Its damage follows that level.
3. **STR, DEX and CON keep their small fight-wide effects** (designer: "still have effect, just tiny, for fun"): STR adds damage, DEX shortens cooldowns and CON adds HP, each 1% a point from 10, as now.
4. **A weak ability (D-0331) takes its base skill's attribute factor too.** This replaces D-0331's "the attribute factor is left out".
5. **The merc card lists the battle skills in the skills table** with their attribute, beside the work skills, marked as battle skills. The abilities section stays.

## Consequences

- combat.md "Attributes" and mercs.md's D-0325 line change: no skill is without an attribute.
- Power and the board's fight level read the factored level.
- The balancer re-benches: at the mean attribute it is neutral, and the spread between mercs widens.
