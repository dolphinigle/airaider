---
id: E-0605
title: Hold concept: decorations, ladders and the panorama, then the nine finals
date: 2026-12-20
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: How are the Hold's player-placed decorations, its ladders between storeys and its panorama drawn, so the nine final concept pictures (full base, 2 × 3 zoom, one room, for three companies) can be made?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer reopened the accepted room concept (pt 1849, reopening pt 1848): it lacks the player-placed decorations, the ladders between storeys and the panorama. The phase ends in nine FINAL concept pictures: a full base view, a zoom on 2 × 3 rooms and one single room, each for a merc company, a thrall company and a mixed company.

Settled going in: decorations are trophies, Prestige rewards for now (pt 830), on the sprite settings (pt 1804), placed on walkways (D-1220); the stairs ("ladders") link storeys and slide along a floor on the Decorate layer (pt 1226); the panorama is one painted land per biome (13) in four seasons, the sky and the weather in code (D-1200, D-1206); the room concept of [E-0603](../E-0603-one-room-in-four-layers-the-smithy-as-concept-art/README.md) (scene-art.md). Codex records are history, not a source (pt 1831).

## Setup

Method as E-0602/E-0603: `prepare.mjs` writes `prompts/`, `draw.sh <id>` draws one picture text-only on the Codex subscription (gpt-6.2-sol, low reasoning, opaque); two zero-context Opus readers on every prompt before drawing; size, alpha and sha256 checks in code; one Haiku vision read per picture with a figure-by-figure age check. Pictures go on the Base screen concept art page (artifact 7wM1UY2H9woDuXdiMBt5d7).

**Round 1** (Claude's three ways, for the designer to pick and mix), in the mixed company's zoom (three columns, the Gate bottom middle, uneven heights, the yard below):
- A, keep the rooms clear: narrow upright ladders inside a bay through a hatch in the boardwalk above; small trophies (at most waist high) on the boardwalks.
- B, lived-in boardwalks: diagonal stair flights inside the bays (v5's shape); trophies as tall as a walker on the boardwalks.
- C, outside the bays: ladders fixed to the facade piers; big trophies in the yard and on a roof, boardwalks bare.
- P1, P2, P3, the panorama: the whole fort (five uneven columns, basements cut into the earth) with its land in three distances, hills in summer, hills in winter, desert in summer.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
