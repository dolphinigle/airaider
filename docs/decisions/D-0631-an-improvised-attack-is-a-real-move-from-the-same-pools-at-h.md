---
id: D-0631
title: An improvised attack is a real move from the same pools at half effectiveness, shown like any other with an IMPROVISED tag
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0556 item 1: a merc with no combat skill fights with one fixed move, "Improvised Strike": one plain hit at half strength with its best skill; the AI only names it. On the Merc screen that attack was drawn as a small grey card with a ½ badge, no stars and no level. The designer, playing the 2026-11-14 build, verbatim:

> the improvised skills look wrong? shouldnt they look exactly the same with their own naming etc? just haev the IMPROVISED tag which just say -50% effectivness or something

> the imrpvoeside skill should be from the same pool as original, just at half effectiveness (eg half dmage, half healing, etc)

## Decision

(designer) **An improvised skill looks exactly like any other skill, with its own name, and carries an IMPROVISED tag that says −50% effectiveness. It comes from the same pool as the real ones, at half effectiveness: half damage, half healing, and so on.**

Claude's build, the designer may overrule:

- **The look (done at once, GUI):** the Merc screen's attack card is the same card for an improvised attack: its name, the icon, star and level of the skill it hits with, the move's rule, and an IMPROVISED tag whose tip reads "−50% effectiveness". The grey half-size card and the ½ badge go.
- **The rule (a combat change, built after the prompt pass merges):** a merc with no combat skill is dealt a full attack the way a fighter is: a class, a move from that class's own pool, mods by the star of the skill it uses, an element for Magic; the AI picks and names it in the same abilities call a fighter gets (the separate "plain hit" prompt is deleted). Everything the attack does is multiplied by one number, `P.fight.improvised` (0.5): damage, healing, wards, and the strength of what it applies. It still fights at the level of its best skill.
- **Which class:** from the skill it uses, by the attribute that skill pairs with (a strength skill fights as Melee, a dexterity one as Ranged, a mind one as Magic, a spirit or charm one as Spirit); dealt once and kept.
- The unit's art and style stay its work skill's (no weapon style for an improvised attack).
- Check: full suite, the golden re-based (fights change), one quick bench against main for win rates and deaths, since unskilled mercs now heal, ward and hit several foes at half strength.

## Consequences

- New game needed when the rule lands (the merc's stored attack changes shape).
- One prompt fewer (abilities-plain), in line with the simple-prompt rule.
