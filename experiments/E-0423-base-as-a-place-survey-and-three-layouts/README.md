---
id: E-0423
title: The Base as a place - a survey of 26 games and three layouts with mock screens (FT-061)
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: What makes a set of buildings read as the player's own base at a glance, and which layout fits airaider's one-screen 2D Base with its existing top-down building art?
verdict: Layout, not art, makes a base a place - one shared scene with buildings at stable spots, its people visible and its history piling up. Proposed A, the Compound - a top-down site map per biome (mountains, river and forest fixed; about 30 lots inside a palisade and in fields outside; far lots cleared by a click), using every building picture we have and no new rule; B, a painted hamlet, needs new outside art; C, a camp ring of quarters, reads as a diagram. Awaiting the designer's pick.
decisions: []
commit: 1eeb777b1         # main at the start; nothing in the game changed
---

## Question

FT-061, D-1103 points 798-800. The designer, verbatim: "building plots engaging thing can you think, research, then propose with an artifact"; "i think the issue is mostly "presentational", in the sense the building list doesnt feel like a proper base"; "like in rimworld, you can look at a glance at your base and nods "oh yeah this is my base"" / "here we dont have that yet."; "probably need a simple "base layout".e, g., a base map with impasaable mountains etc im guessing. but yea research then propose, if possible each proposal has a mock screen too".

Today the Base is a wrapping row of square building tiles (each the building's top-down room art at its tier, worker slots, output chip, badges) with a + plot at the end; a plot's place changes no number (D-0317).

## Setup

One Opus research agent (web search) surveyed 26 games, then two refocus passes (presentation first; the RimWorld recognition bar; base maps with impassable terrain). Claude read the Base code (`v5/src/web/screens/Base.tsx`, `engine/base/actions.ts` `basePlots`, `SPARE_PLOTS = 3`) and the art (54 building names in `public/img/buildings`, 512 px top-down rooms per tier), and built three mock screens in SVG from 25 real building pictures and 7 merc faces (`page/source.html`; the images are inlined at publish).

## Result

**The survey's finding.** Every game whose base feels like home puts its buildings in one composed scene at stable, recognisable spots (Heroes 3's town screen, Darkest Dungeon's hamlet, Thronefall's fixed sites, Kingdom Two Crowns), shows its people where they work (XCOM's "ant farm", Fallout Shelter, Cult of the Lamb, Suikoden), and lets history pile up (RimWorld's graves and trophies). A base of menus does not, even in 3D (Pillars of Eternity's Caed Nua: "still kind of feels like a ruin"). Adjacency and decor rules buy a puzzle or tedium, not recognition (Islanders, Civ VI, Two Point; Songs of Syx players say room shape barely matters); a walkable hub costs time (Fire Emblem's monastery). For 20-30 buildings on one screen: a hand-painted map per biome with fixed sites, terrain as the frame, a few sites blocked and cleared by a click, kept visible from the start (Thronefall's players disliked sites that appear only when needed).

**What of RimWorld's "my base" survives one 2D screen:** which building sits where (lots that are distinct places), a wall around home, the people in it, what happened here (graves, trophies, scars), and growth (tier art in place, lots that open). Free building and decor do not, and need not.

**The proposals (page: Base Layout Proposals, https://claude.ai/artifact/M6Br9aqxhJZnoJAeioXVhx):**
- **A, the Compound (recommended):** a top-down site map per biome, the RimWorld view our room art already has; mountains, river and forest fixed; about 30 lots, inner (inside a palisade that turns to stone) and field (outside: the farm on the flat, the mine at the mountain foot, the lodge at the forest), far lots blocked and cleared by a click; faces of workers on their building, idle mercs at the fire, smoke from staffed chimneys, graves of the fallen, boss trophies on the gate. No new rule (one optional: field lots take gatherers only). Art: what we have, plus one painted ground per biome (about 8 images on Batch, under $0.50) or drawn in code.
- **B, the Hamlet:** a side-on painted scene with fixed sockets (Heroes 3, Darkest Dungeon); the most charm, but new outside art for about 50 buildings x 4 tiers and a second art style.
- **C, the Camp Ring:** rings round the fire, quarters by specialisation (the build tree's sectors, point 797); only our art, but every base the same shape: it reads as a diagram.
- **For any of them:** residents, tiers in place (FT-055), history, the season's tint and event markers, D-1190's build moment on the lot. Left out: adjacency bonuses, decor scoring, a walkable hub, a cross-section keep (our art is top-down).

## Verdict

Recommend A, with the questions on the page for the designer: A, B or C (or A with C's quarters as the inner lots); field lots for gatherers only; land fixed per biome or dealt per game. Nothing built.

## Next

The designer's pick, then a build plan (the lot list per biome in the engine; the map view in place of the tile grid; the residents and history layers).
