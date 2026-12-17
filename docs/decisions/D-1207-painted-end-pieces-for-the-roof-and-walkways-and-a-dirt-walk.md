---
id: D-1207
title: Painted end pieces for the roof and walkways, and a dirt walk outside the ground floor
status: accepted
date: 2026-12-01
decided-by: designer      # the ruling is the designer's (D-1103 point 845); the four kinds of end, the mirroring, one call per set, the four seasons and one path for every biome are Claude's
supersedes: []
amends: [D-1205]
superseded-by:
evidence: [E-0428]
sources: []
---

## Context

In the slice, the roof and each floor's walkway stopped with a straight cut at the hold's sides, and the roof also stopped beside the unroofed foundation. Outside the hold, the ground floor's walkway ended at bare grass. The designer, verbatim: "pls also add images for detail pieces such as roof edges, walkway edges. update the hold art slice with those first. you know what i mean right? also, you want a "corridor" for the ground floor in grass too, put like a dirtwalk or something" (point 845).

## Decision

- **End pieces, six tiers each, one call** (template `edges`, 3072x2048, transparent). The roof and walkway strips are attached so each piece matches its strip. Each piece is drawn as a left end, and the game mirrors it for the right. There are four kinds:
  - **roof corner pier**: where a run of roof stops, at the hold's side or beside a slot with no roof;
  - **upper walkway end**: the walkway's end block with a diagonal bracket under it, hanging in the air;
  - **ground walkway end**: the end block, flush with the dirt path, finished with a threshold sill;
  - **below-ground end**: the end block set into rough rock.
- **Placement:**
  - each end is centred on the strip's cut end, in that end room's tier;
  - end pieces are drawn with the walkways and roof, so behind the stairs, walkers and decorations;
  - scene heights against a 270 room: roof 58, upper 104, ground 70, below ground 72.
- **The dirt walk** (template `dirtwalk`, 3072x1024, transparent) is a packed-earth path with a grass verge, in four seasons (spring flowers, summer, autumn leaves, winter snow). The game tiles it from the stage's edges to the ground floor's walkway, at the walkway's height and in the same 60-high band. Walkers walk on it and decorations stand on its front edge, like on the walkway. One path serves every biome for now.
- **The full set keeps the slice's pieces.** Both sheets are already at medium, so the Batch estimate (D-1206) doesn't change.

## Consequences

- A hold's build places end pieces wherever a walkway row or a roof run starts or stops, so adding a room or moving one re-places them.
- Chibi mode keeps its flat strips and has no end pieces.
- The below-ground ends are the weakest pieces (5-7 on Haiku in the scene); re-rolling them is a cheap later step if the designer wants it.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
