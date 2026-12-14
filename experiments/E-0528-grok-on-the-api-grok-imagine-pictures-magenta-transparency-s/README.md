---
id: E-0528
title: Grok on the API: Grok Imagine pictures (magenta, transparency, sprite sheets) and grok-4.3 vs grok-4.7 on structured prompts
date: 2026-12-14
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can Grok Imagine draw the unit art (magenta splash and sprite sheet) and at which size and price, and is grok-4.7 worth its price over grok-4.3 on the game's structured prompts?
verdict: Grok Imagine 2.0 at medium 1k draws usable splashes and sheets on magenta ($0.06 / $0.08, no transparency, 2k and v1 useless); chat stays on grok-4.3 at reasoning none; grok-4.7 reads better for looks at 4x the price (n=3)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-103. The designer, verbatim: "add a todo after i put some $ into groke: experiment with the image generator (in particular transparent background / magenta, same for sprites), and experiment with 4.3 vs latest grok in say structured formats"; then, with credit on the key: "pls conduct the xperiment as described earlier, and put the result in an artifact, with the $ spent etc" / "in particular questions is like does grok accept sizes, i know it accepts resolutions like 1k 2k 3k etc, whats the diff? it has pricing too pls check". Grok Imagine is already a setting (D-1103 points 1559-1560) but untested past a dry run. A clean key and passing sheet cut at a price under GPT medium would make it a real option; a failed key or sheet keeps it for splashes only or off. For text, grok-4.7 passing more of the engine's checks than grok-4.3 at an acceptable price would move the game's Grok to it. Part A pictures in `pics/`, part B text in `text/`.

## Setup

Part A (pictures, `pics/`): `xai.py`, `probe.py` (sizes, resolutions, quality), `transp.py`, `drive.mts` / `drive-sheet.mts` (the game's own `server/unitart.ts` regenerate with the Grok picture setting on three set mercs: westerner woman, catfolk man, dragonkin woman), `measure.py` (the key), `hread.py` + `reads.sh` (Haiku reads). Part B (text, `text/`): `gen.mts` (prompts by the game's own code from 8 seeded states), `run.mts` (xAI chat completions, json_schema for chat, json_object for the look), `probe.sh` (reasoning efforts), blind Haiku read (`key.json`, `blind.json`). Every call in `pics/calls.jsonl` / `text/calls.jsonl` with xAI's `cost_in_usd_ticks`. Commit 570291f34.

## Result

Full tables: `pics/RESULT.md`, `text/RESULT.md`; the designer's page: claude.ai/artifact/LioXk9sfKorXFRQGLyUTmp. **Spent $2.60 logged** (pictures $1.44, text $1.16 of which $0.66 on the out-of-scope report and quest calls), at most $2.97 with calls cut off mid-flight.

- No `size` parameter; `aspect_ratio` sets the shape, `resolution` the pixels: 1k ≈ 1 MP JPEG, 1.5k ≈ 2 MP (2.0 only), 2k ≈ 4 MP PNG without alpha; no 3k or 4k. `quality` low/medium/auto on 2.0 only. Prices: v1 $0.02 flat; 2.0 low $0.04/0.05/0.06, medium $0.06/0.07/0.08 (1k/1.5k/2k); edits add $0.01 an input on 2.0.
- Transparency: `background: transparent` is refused for this account (403); words give near-white or grey, never alpha.
- 2.0 medium draws near-magenta: 3-230 px left on the cut figure (GPT's set art 25-71 px), layout kept; v1 draws hot pink (3,461-293,094 px left) and broke the layout every time. 2.0 sheets keep the grid with GPT-like flags; v1 lost the grid once.
- The designer's two in-game Grok splashes (21:28) were refused by xAI's content moderation.
- Text: every chat and look answer from both models parsed and passed the engine's checks. Chat: grok-4.3 at none 1.1 s, $0.54 per 1,000; grok-4.7 at minimal (it refuses none) 7.6 s, $5.09. Look: grok-4.3 9-17 s, about $0.01; grok-4.7 minimal 46 s, $0.039. Blind Haiku read: grok-4.7 5 of 6 (look 3-0).

## Verdict

Grok Imagine 2.0 at medium 1k is a usable picture setting through the magenta path, at about three times GPT medium's price and with moderation refusals on hot art; v1 and 2k are not worth offering for unit art. Chat stays on grok-4.3 at reasoning none. Fixed from it: Grok picture calls wait 6 minutes (2.0 medium passed 180 s) and log xAI's own cost.

## Next

Whether to switch the Grok look writer to grok-4.7 at minimal is the designer's call (n=3).
