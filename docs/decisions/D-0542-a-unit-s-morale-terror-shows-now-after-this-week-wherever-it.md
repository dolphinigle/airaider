---
id: D-0542
title: a unit's Morale (Terror) shows now → after this week wherever it stands as a number
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, 2026-11-11 (verbatim): "the morale in the card/roster etc should have like prestige a x -> y". Prestige already shows 'held → after' (the End-week dock chip `105 → 57`, the top bar's ghost), but a merc's Morale stood as one bare number (`4.2 / 6`) with this week's projection only as the gauge's ghost and in tips, and the Roster tile showed no Morale number at all.

## Decision

Display only; no rule or number changes (the WP golden is untouched).

- **One helper, `moraleArrow(now, after)`** (`v5/src/engine/util.ts`, exported from the engine): both values rounded to one decimal; `after` is null when they match there (one number, no arrow), else `dir` up or down. The text UI prints `moraleArrowText` (`4.2 → 5.1`, or `4.2`); the GUI's kit part `MoraleArrow` (`v5/src/web/kit/chips.tsx`) prints the same parts with the after value in `--ok` when it rises and `--bad` when it falls (the light fills on a dark surface). The after value is the engine's projection the gauge's ghost already uses (`levelGate(s, m).projected`, `moraleSources(s, m).total`).
- **GUI places:** the merc card's Morale (Terror) gauge label reads `4.2 → 5.1 / 6` (`… ✓` when met, the bare arrow at the top level), on the merc card and the inspector card (Base, quest board pin); its Morale list's Total row; each Roster tile gets a 🙂 (⛓) chip beside ⚔ Power; the Reward's held line (`has 4.2 → 5.1`); the Report's Morale drawer (the week's before → after); the Needs screen's level-up rows and the thralls' shared Terror. The 🔒 `m / need` chips keep their form (the arrow stands beside them). Means (the top bar, the Report tile, Research's "Morale a merc") and Prestige are unchanged.
- **Text UI places:** `gateText` (`Morale 4.2 → 5.1 / 6 for Lv 3`, every phase, as the GUI's ghost), the merc line (squad picker and roster), the merc card's Morale list Total, the Report's per-merc Morale line, and `levelNote`'s held line (`Level-up held: Morale 4.2 → 5.1 of 6 for Lv 3`, both UIs).

## Consequences

- `docs/design/ui-language.md` (Morale feedback line) names the arrow.
- Tests: `test/morale-arrow.test.ts` (one number when equal, rises, falls, the text gate line); `test/level-note.test.ts` reads the new held line. GUI check: `test/gui/starup.mjs` on the Merc card and Roster.
