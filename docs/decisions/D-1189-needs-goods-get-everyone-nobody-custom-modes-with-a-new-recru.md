---
id: D-1189
title: Needs goods get Everyone / Nobody / Custom modes with a new-recruit default; Morale views show the next two levels' needs
status: accepted
date: 2026-11-30
decided-by: designer      # D-1103 points 773-774 (the asks); the state, commands, floor handling and look are Claude's
supersedes: []
amends: [D-0300, D-0450]
superseded-by:
evidence: []
sources: []
---

## Context

The Needs screen's access tab had a checkbox per merc per good (D-0300), with D-0450's floor: a merc's last good of a basic need stays on. The web drawer already had an everyone / nobody / custom switch, but it was only a UI shortcut over the per-unit ticks: the engine had no mode, a unit who joined later always got every good, and "nobody" was hidden whenever the floor locked someone. The text UI had no such switch.

The designer, verbatim (D-1103 point 773): "the needs toggle should have everyone, nobodym and custom. on custom should haev a toggle on whether new recruits are what (the defaults)"

And point 774: "morale menus hould also show morale required for level +1 and level +2"

## Decision

**1. Each good on a need's tab has a mode, held by the engine** (`s.base.goodAccess`, keyed `mercs|good` or `thralls|good`; absent = Everyone):

- **Everyone:** every unit of the side draws it; units who join later too.
- **Nobody:** every unit is switched off, except where D-0450's floor keeps a merc's last good of a basic need on. Both UIs name those mercs and say why (`accessView(...).kept`; the text UI's "kept on by the basic-need floor: ...", the web's 🔒 faces with "kept on: last Food good"). Units who join later go without it.
- **Custom:** the per-unit ticks as before, plus a **new recruits get it: yes / no** switch. Switching to Custom from Everyone starts it at yes, from Nobody at no.
- A single per-unit tick against the mode (an untick under Everyone, a tick under Nobody) turns the good to Custom, keeping the mode's new-recruit default. Nobody holds as far as the floor lets it: when a tick elsewhere frees a merc the floor kept on (another good of that need switched on), the Nobody good goes off for it too (`holdNobody`, after every access command).
- **A joining unit** takes its side's off defaults (Nobody, or Custom with new recruits no) in `houseUnit`, so the hire, a thrall made and a conversion all apply them. They go one good at a time within the floor: the good that would leave a basic need bare stays on.
- Commands: `accessMode` (need, good, mode) and `accessRecruits` (need, good, on). Text UI ids on a need's tab: `ae<n>` everyone, `an<n>` nobody, `ac<n>` custom, `ar<n>` the new-recruit switch. The tab heads its unit list with each good's mode line ("meat: CUSTOM (3/5 draw it) · new recruits go without").

**2. The next two levels' Morale (Terror) needs are shown** wherever the Morale gate stands. `levelGate` gains `ahead`: the next level and the one after, each with `moraleNeed(m, level)` (null when out of reach over the manpower limit; levels past the top left out).

- Web: chips "🙂 42 Lv 6 · 🙂 55 Lv 7" (green once reached) on the Needs screen's level strip, on each thrall's face there (in Terror), and under the merc card's Morale gauge. The gauge and roster tips list both.
- Text UI: `gateText` reads "Morale 25.4 → 26 · Lv 6 needs 42 · Lv 7 needs 55" (the Needs screen and the merc card).

## Consequences

- The web drawer's mode tabs now send engine commands instead of chaining per-unit ticks, and all three are always offered.
- The auto-player still sets per-unit ticks only, so it never sets a mode and the WP golden is unchanged.
- `docs/design/base.md` (Access) and `docs/design/ui-language.md` section 5 (Morale) describe both.
- Tests: `v5/test/access-modes.test.ts` (modes, floor, Custom's switch, joining units, the hire) and `v5/test/morale-arrow.test.ts` (the +1/+2 data and line).
