---
id: E-0517
title: Codex subscription images for 10 event concepts: quality against the API's
date: 2026-12-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Are event pictures from the ChatGPT subscription (the Codex CLI image tool) as good as the API's gpt-image at medium?
verdict: Yes by a blind Haiku read: Codex 7.8 / 8.1 / 8.0 (fit / style / overall) against the API's 7.8 / 8.2 / 8.0, at 1536x1024 in 50-74 s each; the designer judges on tab 11
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-13, after E-0516's image cost (8,636 pictures, about $70 on the Batch API): "ok i want u to try generating like 10 with codex free image generation from subscription and see if the quality is ok". If the subscription's pictures match the API's, the event art need not cost API money. It would not be worth it if they look worse, come out the wrong size, or the agent rewrites our prompts.

## Setup

- `prompts.py`: ten concepts from E-0516 (BU-118, MT-021, FA-030 slice; PR-085, CO-038, UK-010, QU-078 middle; GI-188, NE-056, PR-006 hot), one take each, written by Claude in E-0514's format (FRAME, the scene, PEOPLE or PEOPLE_HOT, STYLE, STYLE_REF) with "wide landscape (3:2)" added to the frame; E-0514's style reference attached.
- `draw.sh`: E-0450's `codex exec` call (codex-cli 0.173.0, gpt-6.2-sol at low effort, ChatGPT login, `image_generation` on), told to pass the prompt file verbatim; three at a time.
- `reads/`: one blind Haiku read of each picture against its scene (`haiku.sh`), and of five E-0514 API pictures (gpt-image at medium) the same way.
- `build11.py`: tab 11 of the events artifact (claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a).

## Result

- All ten drew, 1536x1024 RGB, 50-74 s each (one agent turn each). Free on the plan; no quality or size setting (the prompt's "wide landscape" gave the landscape size).
- Haiku, fit to the scene / style / overall, out of 10: **Codex 7.8 / 8.1 / 8.0, API 7.8 / 8.2 / 8.0.** No text in any picture; anatomy: minor soft hands or background blur in 4 of 10, none bad. Misses were details (a grin for a shy half-smile, large horns for small ones, a sealed envelope for a tied note).
- Limits: E-0439 met a hidden ImageGen cap (HTTP 429 `usage_limit_reached`, reset hours later); E-0450's launcher and limit monitor handle that for a long run. At 3 at a time, about 3 pictures a minute: the 8,636 would take about two days of drawing, plus any cap waits.

## Verdict

The subscription's pictures read as good as the API's at medium on this sample. For the full event set it saves the ~$70 (Batch) at the price of time and a possible cap; the designer judges the pictures on tab 11.
