---
id: E-0597
title: Chains and elixir art: two goods icons and two production tiles on the Codex subscription
date: 2026-12-20
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do E-0541's icon and tile prompts draw chains' and elixir's art on the Codex subscription's image tool?
verdict: Yes, one draw a sheet. The tool returns 1254 px sheets, so scale to 1024 before E-0379's cutter; its own checks pass a wrong cut.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Chains (Smithy) and elixir (Alchemy Lab) need an icon and a tile each (D-1103 point 1823). E-0541 drew the last new goods over the paid API; art now defaults to the free subscription. It fails if a sheet does not cut into clean cells or a Haiku look finds the wrong thing.

## Setup

`gen.mjs` writes the two prompts (E-0541's, only the goods' lines new; a second take of each fills the 2x2). `draw.sh icons-1 true` and `draw.sh tiles-1 false`: one `codex exec` image call each. `cut.py`: E-0541's cutter.

## Result

2 of 2 calls fine, no re-rolls. The first cut left a strip of the chains panel down the elixir tile's left side: the sheets are 1254 px, the tile cutter reads a 1024 grid, and its checks (504 px, no gutter at an edge) still said clean. Haiku saw the strip. Scaled to 1024 first, both tiles are clean. Haiku on the final files: 4 of 4 pass; elixir is easy to tell from potion and growth serum, chains from cages by shape. Second takes in `samples/`.

## Verdict

The recipe carries to the subscription unchanged, at no cost. Check the sheet's size before cutting.
