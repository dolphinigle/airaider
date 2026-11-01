---
id: E-0036
title: v5 base grid building images: top-down RimWorld-like rooms on gpt-image-2 low
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one cheap gpt-image-2 low call draw a usable top-down RimWorld-like building tile for the base grid, and what does it cost?
verdict: Yes. One gpt-image-2 low call at 1024x1024 draws a building at its four tiers as a 2x2 RimWorld-like sheet, about $0.008 a building.
decisions: [D-0317]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer ruled the base grid show-only, with images as its core idea (2026-11-01): "only for show. core idea is IMAGES. try with gpt 2 mini again. same as before. we want a rimworld-esque \"building\" images. generate two first, then tell me the cost and samples. pls choose the size properly." No gpt-image-2-mini exists on the key, so "same as before" is read as gpt-image-2 at low (D-0314). A square tile at the smallest square size gpt-image-2 accepts (816x816). If the cost is near $0.004 and the rooms read at tile size, building images go into v5.

## Setup

`node building.mjs <tag> 816x816 "<subject>" low` (prompt in `building.mjs`: Use, Subject, Layout, Style, Background). `gpt-image-2`, `low`, 816x816 (the smallest square it takes, 816² ≥ 655,360 px). n=1 each: the Mess Hall and the Smithy.

## Result

| Tile | in | out | cost |
|---|---|---|---|
| Mess Hall | 171 | 171 | $0.0060 |
| Smithy | 176 | 171 | $0.0060 |

Both are clean top-down roofless rooms, one building centered on magenta, door at the bottom, furniture readable from above (`samples/`). The style reads as painted RPG tiles, darker and grittier than the anime character art. Cost is about $0.006, more than a 1536x640 character ($0.004): the output-token count does not track pixel area.

**Run 2** (designer: "...its the same price as doing sprites? also i dont think you want the magenta thing, just make it full sized for this since its a square."): `tile.mjs`, full bleed (outer walls on the image edges, no magenta) and a brighter style line (bright warm lighting, cheerful like a modern anime mobile game).

| Run | Size | in | out | cost | per building |
|---|---|---|---|---|---|
| Mess Hall full | 816x816 | 165 | 171 | $0.0060 | $0.0060 |
| Smithy full | 816x816 | 170 | 171 | $0.0060 | $0.0060 |
| both in one call | 1536x768 | 229 | 102 | $0.0042 | **$0.0021** |

The pair splits exactly down the middle into two 768x768 squares, each a full building, with no bleed between them (`samples/pair-low.jpg`). The brighter line made the rooms warm and lit, closer to the characters. Square sizes cost 171 output tokens; wide sizes cost about 100, so two squares on one wide canvas cost about a third of two separate calls.

**Run 3** (designer: "nah just one building per call. this is once per game anyways i think, or maybe we just reuse the same set of images for v5, so once and done. ok its fine. actually try asking them to create FOUR versions, corresponding to the tiers (so the core upgrade) for each. as usual do google/research first how to write proper prompts for this."). Research: OpenAI's prompting guide for gpt-image-2 (developers.openai.com/cookbook/examples/multimodal/image-gen-models-prompting-guide): put the use first, write short labeled segments, give one visual beat per panel, and restate what must not change. Sizes: edges multiples of 16, ratio at most 3:1, so four tiles in a row (4:1) is not allowed; a 2x2 grid in one square is. `tiers.mjs` + `messhall.json`/`smithy.json`: one call per building, 1024x1024, 2x2 (tier 1 top left to tier 4 bottom right), each tier's beat written from the ledger's material guide (wood, planks and stone, iron, steel and glass); the main pieces' positions are named as anchors.

| Building | in | out | cost | per tier |
|---|---|---|---|---|
| Mess Hall, 4 tiers | 416 | 196 | $0.0080 | $0.0020 |
| Smithy, 4 tiers | 450 | 196 | $0.0081 | $0.0020 |

Both sheets hold four clean ~500x500 panels with the same footprint, door and layout; each tier keeps the last one's pieces and upgrades them (campfire → stone hearth → big hearth → ornate hearth; stump anvil → steel anvil on a block, a plain trough → a glowing blue one). The progression reads at a glance (`samples/*-tiers-1024-low.jpg`). The style drifted a little toward darker, detailed RPG tiles than run 2.

## Verdict

A building's four tiers fit in one 2x2 call at 1024x1024 for about $0.008, with a stable footprint and a readable progression; the designer: "ok good enough". Square sizes cost more output tokens than wide ones (171–196 vs about 100), so the cost does not follow the pixel count. Accepted as D-0317.

