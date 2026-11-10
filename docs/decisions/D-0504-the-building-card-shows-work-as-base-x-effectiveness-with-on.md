---
id: D-0504
title: The building card shows work as base x effectiveness with one note on what feeds it
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0163]
sources: []
---

## Context

D-0492 rules 1, 4 and 6: every building shows one key number; Base and Effectiveness split on hover; a Prestige building shows its unstaffed base and what a worker adds; the Morale buildings' cards say goods feed Base and a worker adds to it. D-0502 put the figures in the tip; the card itself still showed only the key number.

## Decision

`buildingKey` gains `workText` ("work 4.2: base 3.1 × effectiveness 1.34"; '' for housing) and `unstaffed` (a Prestige building's standing base × effectiveness). `workNote(key, add)` is the card's one line: a Prestige building "Holds 0.13 work on its own; a worker adds +5.1." (`add` is the best free worker's work, `assignAdd` over the card's assign choices); a Morale building "The goods the mercs use feed its base; a worker adds to it."; a dread's building "Runs only with a worker; the goods fed to the thralls feed its base." (D-0498's staffed gate); nothing for the rest. The GUI card draws, under the key Gauge, a work line (icon, the figure, "base B × E", a change against last week) with the parts as its tooltip, then the note. The text UI's building card prints `workText` in its head line, the same note, and the parts as before. The tile's chip tip carries `workText` and the parts (D-0502).

## Consequences

One line of text per card, the same words in both UIs (`test/wp-readouts.test.ts` compares them). Housing and Job-less buildings show no work line. The key Gauge stays the key number in its own unit (goods, Prestige, Morale); the work line is the second reading, not a second gauge.
