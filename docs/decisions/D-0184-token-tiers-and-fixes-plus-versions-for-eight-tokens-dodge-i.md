---
id: D-0184
title: "Token tiers and fixes: plus versions for eight tokens, Dodge is a chance, Cursed, Marked payoff-only, Riposte potency, Stealth untargetable"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0070]
superseded-by: D-0185            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

Token list review (E-0017, design/statuses.md), after checking how Darkest Dungeon 2 does Block+ and Dodge+. The designer, 2026-10-24: "ok lets do the same. 3 of each cap. theyre the same 'class' so only one is consumed. strength and strength+, weak and weak+, blessed and blessed+, change blinded to cursed and cursed+ (unclear what it does on enemies). keen vs keen+. block vs block+. vulnerable vs vulnerable+. dodge should be % based like 50% chance and 75% chance for dodge+. rest doesnt have + versions. marked shouldnt have the 'no dodging', it just a payoff effect. riposte should have POTENCY its the % damage, usually fixed by the skill." · "stealth should be untargetable unless enemy has no choice".

## Decision

Everything in D-0070 stands except its dodge line ("no random misses; dodge is a visible charge that Marks and area attacks strip").
- **Plus tiers** for Strength, Weak, Blessed, Cursed, Keen, Block, Vulnerable and Dodge. The other tokens have none.
  - **Cap 3 of each tier** (3 Block and 3 Block+ may sit together).
  - **Same class: one copy per trigger**, the plus one first (DD2).
- **Blinded is renamed Cursed.**
- **Dodge is a chance:** 50% to dodge the attack, Dodge+ 75%.
- **Marked is only a payoff token;** it doesn't stop dodging.
- **Riposte has a potency:** the % damage of the strike back, usually fixed by the skill.
- **Stealth: foes can't target it unless they have no other choice.**
- Working (Claude):
  - a plus tier is 1.5× the base: Strength +50% / +75%, Weak −50% / −75%, Block −50% / −75%, Vulnerable +50% / +75%;
  - Blessed: heads at 65% / 75%; Cursed: heads at 35% / 25%; Keen: +25% crit chance / Keen+ the attack crits;
  - **Cursed on a foe** (foes don't flip): its attack misses 25% of the time, Cursed+ 50% (DD2's Blind);
  - an opposite cancels either tier, the plus one first; Dodge has no opposite now;
  - Stealth: area attacks still hit it; a token's potency is fixed by the skill, only a stack's is coin-rolled (D-0178).

## Consequences

- Random misses exist now, through Dodge and Cursed only, always shown as a % before the pick.
- Trait and gear "+1 dodge charge" lines read as "+1 Dodge".
- design/statuses.md holds the list.
