---
id: E-0051
title: v5 splash-based merc portraits and larger card photos
date: 2026-11-04
status: done
type: lab
question: Do larger splash-based portraits fix obvious crop misses, and do card skill lists include battle skills?
verdict: Rebuilt 384 splash portraits, corrected seven sampled misses, enlarged card faces and included battle skills.
decisions: [D-0338]
commit: 61814b8e
---

## Question

Use the existing splash art for square portraits, enlarge the card photos, and include battle skills in the shared Skills grid. The designer explicitly asked for a cursory crop check, not an exhaustive art pass. Findings cross-check: E-0041 says scale in the engine rather than ask the image model for pixel heights; no generation needed. E-0050's two-column layout is retained.

## Setup

Regenerate only face assets from the existing transparent splash files. Spot-check a small labeled contact sheet, including the seed 135496 starters and a mix of races/genders/skills. Browser checks use port 5199, block `/ai/` and set AI off. CLI smoke stays offline. Samples live here; bulk images/logs in raw/. No model calls.

## Result

- `python3 v5/scripts/cut-unit-sheets.py --faces-only` rebuilt all **384** portraits from existing transparent splash art; no splash or pose image changed. No image generation.
- `contact.py` produced a **26-entry cursory sample**: Two-handed/Leadership for each race/gender, plus the seed 135496 companions. Corrected seven obvious misses using normalized splash crop boxes, then checked the same contact sheet once. Full art audit intentionally out of scope. [Contact sheet](samples/contact.png).
- Large card faces are **88×88**, up from 56×56 on the board; the Merc header is 88px too. Dense job/housing icons stay small.
- The shared two-column Skills list now includes battle skills with a red edge; ability names remain in their own section. The CLI includes all skills, with battle entries marked `[B]`.
- Typecheck, production build, and `gui.mjs` pass: desktop/mobile, 88px portraits, battle skills present, two columns, no skill overflow, squad fill, no browser errors. [Desktop](samples/mercs-desktop.png), [mobile](samples/merc-mobile.png).

## Verdict

Ship the larger splash-derived portraits and inclusive Skills list. This is a quick crop repair, not approval of every portrait; future art changes may need their own crop offsets.
