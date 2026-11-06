---
id: D-0402
title: Third family acts: Frieze (Artistry), Concordance (Lore), Copy Run and Cover (Roguery)
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0403           # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0096, E-0091, E-0088]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0401 rejected the guess-from-an-image minigame, so the third crafting family (Artistry, Lore, Roguery; D-0399) had no act. E-0096 surveyed about 135 games, one agent per skill, for acts where the player decides in order on visible state. Findings: parts with two properties, position that changes value with a preview, a stop-or-push choice with shown odds, and output that is cited later.

## Decision

Proposed, not ruled by the designer. Frame unchanged (D-0399: visible brief, crafter, preview band, commit, report). The act inside it changes, one verb per skill:

- **Artistry, the Frieze (arrange):** a work is a row of 3 to 5 panels set by its Type. Place Motifs; neighbours sharing a tag link +1, opposite moods clash -1, the Material marks a panel. Each placement shows its score change before commit. Later: Repertoire bag (Quacks-style) for performances; Kanagawa claim-or-hold milestones for multi-week Grand Commissions.
- **Lore, the Concordance (chain):** bridge the brief's topic from Chronicle evidence through two-tagged Library books under a Reads cap. Depth against Doubt. Each finished work is filed as a new citable book. Later: Fieldwork (multi-week project, visible bag, bind-now roll). Needs a shelf cap and wear.
- **Roguery, the Copy Run and the Cover (nerve):** each pass draws a token from a visible bag; Slips are typed by tell and hurt only if this examiner checks that tell; bust at 3 slips or 2 on one tell keeps the banked fidelity (nothing destroyed). Heat adds slips. On the use week the Cover plays the examiner's looks one at a time; spend Prep, let it ride, or pull out. **This replaces the Tells sheet** of D-0399; tells survive as slip types and the examiner's checklist.

Test first: hand-play 5 briefs per act on paper before any code. AI only names and flavours; the engine owns every number.

## Consequences

If accepted, D-0399's Tells sheet is superseded in part; its Chronicle, Motif hand, Ledger, Heat and Provenance parts stay. D-0398's stale sections still need rewriting. Overlap: E-0088 J's Smithing temper push is also a bag, so typed slips and the bust rule stay Roguery's own. Risks: no video-game precedent for a composed work scored on visible rules over hundreds of plays; Library graph saturation.

## Options considered

Not picked as base acts: Inspiration dice (echoes the Edits), Forms hand (arithmetic, solved lists), Folio (fallback for Lore), Dossier and Survey strip (fold into Fieldwork), Claim (a small brief input), Route (later disguise act), Web (back to a logic puzzle). Notes: experiments/E-0096-*/notes/A, B, C. Artifact: https://claude.ai/artifact/3FNibtgB8aoHgpxjJFqaTZ

### Designer's reaction (verbatim, 2026-11-06)

> neither looks strong. did you read what we settled for smtihing and alchemy?

**Claude's reading:** the round 2 acts (Frieze, Concordance, Copy Run, Cover) are three new bespoke engines that ignore what D-0398 settled: Pieces with typed Skill/Element/Style slots, Edits and Fold on a bounded frame, the humour ratio bench, "no destruction", odds shown, and divisions differing by Kind, slot family, target and consumer rather than by a new act. The E-0096 briefs cited D-0399 but not D-0398. Treat D-0402 as not accepted; redesign from the settled engines.

### Designer's direction (verbatim, 2026-11-06)

> we want it to tie to materials. for smtihing, materials are rdirectly crafted to the end result with reroll currencies etc. For alchemy, each material has qualities (eg Doctor stars etc) and elements, the goal is to construct a recipe via elements WHILE getting good qualities.

**Recorded as the constraint:** the third family is a **materials bench**. Materials carry tags and stars; the player constructs the client's wish from materials while keeping the stars high (the Alchemy two-goal shape), not a separate bespoke minigame. Next: a materials-based proposal for the designer's ruling.
