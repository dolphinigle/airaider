---
id: D-1206
title: The hold is five rooms wide; the mercenary company only; the full art set on Batch at medium
status: accepted
date: 2026-12-01
decided-by: designer      # the rulings are the designer's (D-1103 point 844); the set's parts, the 13 panoramas, keeping the slice's structure art and dropping the room reference are Claude's
supersedes: []
amends: [D-1194, D-1196]
superseded-by:
evidence: [E-0428, E-0426]
sources: []
---

## Context

E-0428's slice was accepted (D-1103 point 843), and Claude listed what was left to design for the hold's art: the column count (D-1194 said "about 5-6"), the vampire company's ladder (D-1196's draft), and the full set's go-ahead. The designer ruled on all three (point 844).

## Decision

- **Five columns** (point 844: "i think lets use 5 columns"). With about 30 buildings that is six floors.
- **The mercenary company only** ("vampire company is NOT IN TODOLIST, for v5 and early full game we just want the merc scenario"). The vampire ladder leaves the to-do list. Templates still take a scenario's data, so a later scenario is one data block.
- **The full mercenary set runs on the Batch API at medium, once the designer has seen its price** ("full mercenary art set on batch yea, go ahead but propose the estimated $ first"). Claude's estimate is about $3.15, with a 15% re-roll reserve. It is built from round 5's measured medium calls (a room sheet $0.040 direct, so $0.020 on Batch):
  - 92 room sheets: 44 buildings above and below ground, the Farm and Pasture above only, the Mine and Torture Chamber below only;
  - 48 chibi icon sheets;
  - 13 panoramas (one per land biome the base can sit in);
  - 4 decoration sheets (about 48);
  - the empty slots, redrawn at medium;
  - the stairs, pillars, corridors and roof are kept from the slice (already medium and accepted).
- **Particles on everything** ("youre going to particle them too right?"):
  - each room panel gets E-0426's Haiku read for its anchored effects (fire, lamps, forge glow, smoke);
  - the panoramas get chimney smoke and mist the same way;
  - season weather is drawn in code (D-1200).
- **The target look is the two pages together** ("do take note of both the hold art slice and the one before that for what we want"): the Hold Art Slice (E-0428, https://claude.ai/artifact/9Uu7K8233ooC5Y1TRCvw8g) and The Hold, Near-Final (E-0426, https://claude.ai/artifact/Roff3BsWLAKrMEbNzeop6i). The full set and the hold's build follow them.
- **Room sheets are drawn without a style reference** (Claude's, round 5). At medium the Kitchen scored 8 for final quality and 9 for same room. Attaching a room panel as a style reference didn't pull the tiers' style together (4.3 against 4.2), and it costs about a quarter more.

## Consequences

- Before the Batch run, Claude writes the data, has it read by a zero-context reader, and then runs the Batch after the designer's OK on the price:
  - the 45 remaining buildings' rows (three pieces, the signature shape, cloth colour, icon piece);
  - the decoration catalogue;
  - the 13 biomes' land and season lines.
- After the run: Haiku checks every sheet (rooms are always seen), re-rolls come out of the reserve, then the cut, then the particle reads.
- D-1194's "about 5-6" becomes 5, and D-1196's vampire ladder is parked.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
