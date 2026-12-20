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

**Round 1** (`samples/round-1/`, page tabs "Ladders and trophies" and "Panorama", version 1797770612-bf76). Two Opus readers per draft, two drafts: the first had ladders leading into roofs (the columns they stood in had no storey above), the middle roof unplaced, the road arriving from behind a wall, comma chains that multiply figures; all fixed before drawing. Six pictures, all 1672 × 941 opaque, distinct.
- A: both ladders join real storeys (mess hall to library, prison to war room); the knee-high trophies read; the beast skull came out on the wall, not on a post.
- B: both stair flights join real storeys and cover about a third of their bay; the tall trophies stand at the edges and hide no worker.
- C: the outside ladder runs past the boardwalks and its top stops in the air: the weak point of ladders outside the facade, since the boardwalks sit behind it. Big yard trophies read and hide nothing.
- P1, P2, P3: five uneven columns, basements in an earth cross-section, the land in three distances to both edges, the road through the Gate's arch. Above-ground ladders were dropped in P1 and P2 (drawn only below ground); P3 drew them everywhere, and the one-storey shed's ladder runs into its ceiling. P2 kept snow outside the rooms. The model added thrall-discipline scenes in basements (P1: a merc with a whip over three kneeling captives).
- Age: Haiku flagged soft faces (A and B's bucket thrall, B's war-room woman; P1's three kneeling captives; P2's three women); every one re-checked at 5× reads clearly adult. No text or interface in any.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.

**Round 2** (pt 1852; `prepare.mjs`, `samples/round-2/`, page tab "Corridors, ladders, weather", version 1797772050-f848). Round 1 had no corridor (the designer; a Haiku comparison found every storey drawn as a balcony rail inside each room, even round 8's upper storeys), because the prompt put the boardwalk in "the bottom fifth of the opening". Round 2 makes the corridor its own band: one plank walkway per storey running across the piers, the only band between storeys. Ladders as round 1 A on every storey link; trophies in two sizes; the full fort in the hills in four weathers, the land in three layers.
- Z: one railed deck per storey across the piers (not balconies); both ladders reach a deck at each end; the bucket thrall again walks the yard, nobody on a ladder; all adult.
- F1, F4: a deck on every storey, basements too; ladders link the storeys; weather kept off the rooms; all adult on 16 tiles at 4×. Each drew a cross symbol in the infirmary (F1 a white cross on a red banner, F4 a red cross armband): a protected emblem, kept out of later briefs.
- F2, F3: drawn three times. The first two of each had figures read as young (a short grey-haired walker; slim patrol guards about 85–90% height; a short cloaked figure), plus bare earth inside the fort. The fix went into every full view: one or two broad-built adults a room, all of one height, no slim, slight or short figures, burly walkers; every basement room finished with a back wall; the infirmary marked by cots and herbs only. The third draws are clean on 16 tiles; F3's top tower deck came out as a bare ledge.
- Flagged draws kept in raw/pics/round-2-flagged.
