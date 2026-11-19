---
id: D-1047
title: "The herbs-heal mechanic is removed: a squad always comes home whole"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-0451]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

D-0451's Medicine shortage: with every Medicine good out of stock, a returning squad kept its lost HP as a `wound` into the next week. With no herbs in the opening stock (D-1046), every early squad would come home wounded.

## Decision

The designer, verbatim: "the \"herbs heal wounded mercs\" mechanic should be removed."

A squad comes home whole every week (roster `homeComing`); `Merc.wound`, the "no medicine" notes (End week, the Week plan, the Needs screen), the unhealed marks (tray, squad picker, Roster, Merc screen) and their tests are deleted. Injuries and the Infirmary's healing of injuries stay. Herbs remain a Medicine good, drawn for Morale like any need item. This replaces the wound part of D-0451; its rations part stands.

## Consequences

design/loop.md, mercs.md, combat.md and balance.md carry a note; the GUI script test/gui/rations.mjs drops its no-medicine step.
