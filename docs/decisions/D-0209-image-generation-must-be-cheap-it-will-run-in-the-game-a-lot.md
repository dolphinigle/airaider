---
id: D-0209
title: "Image generation must be cheap: it will run in the game a lot"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Making the v4 placeholder sprites (D-0199), Claude used `gpt-image-1.5` (about $0.06 a sprite, $0.13 an edit, $0.25 a high-quality sheet) and ran the account out of credits. The designer, 2026-10-24: "the model you used was way too expensive for sure. try gpt-image-1-mini." · "pls put a strong note that for image generation make sure the price is cheap because itll be used in game a lot." · "we MAY ONLY USE the "high" quality or the more expensive models for images we PLAN TO REUSE (for example, when we later need to generate UI images). but for game-generated images defo use cheaper model." · On the v4 sprites: "stop use cheaper model" · "this are PLACEHOLDER images" · "for in-game though i think mini might be "good enough". even mini-low"

The same day the designer also chose the sprite method: "B is far better" (one prompt draws a merc's idle, attack and defend poses side by side, cut apart afterwards), poses for mercs only, and poses dictated to the model, never left to it.

## Decision

- **Game-generated images** (made while playing: portraits, recruits, items, anything per player or per run) **always use a cheap model**: default **`gpt-image-1-mini` at `low`** (designer: "even mini-low"), raised to `medium` only if `low` doesn't read. The game will generate them a lot.
- **Only images we plan to reuse** (final fixed assets made once and shipped, like UI images; **not placeholders**) **may use `high` quality or a more expensive model.**
- Before any batch: price it (calls × cost per call), prefer one combined image over many calls, and never use edit calls where a fresh generation works (edits pay for the input image too).
- Sprite poses (mercs only): one prompt, three dictated poses, split by outline (`v4/tools/sprites/sheet.mjs`, `split.py`).

## Consequences

- **Outside v4** (designer): v4 generates no images while playing (emoji, D-0123; fixed placeholder sprites, D-0199). The game-generated rule is for the real game.

- design/ai.md carries the rule next to the text model rule (D-0124); CLAUDE.md repeats it.
- v4's placeholder sprites (D-0199) never get `high`: placeholders are not reused assets (designer). After a side-by-side with `gpt-image-1-mini`, the designer: "ok use gpt image 1.5 medium for the placeholders for v4" (D-0210). Sheets already paid for at `high` stay.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
