---
id: E-0071
title: v5 desktop character image sizing
date: 2026-11-04
status: done
type: playtest
question: Are character images substantially larger and readable across desktop quest, report and management screens?
verdict: Yes; desktop faces, sprites, report poses and reward art are larger with matching layouts and narrow fallbacks.
decisions: [D-0355]
commit: 9ac46872 plus this change
---

## Question

Verify D-0355 at desktop/Full HD, including a real quest and report. Preserve E-0051’s splash crop lessons; enlarge existing assets without changing image generation or gameplay.

## Setup

Seed 179772, AI off. Actual CLI picks the easy quest, fills the squad, builds Library, assigns Work Yard and Scribe, plays the run and opens the report. Explicit fixture grants a home worker Lore so two work poses appear. No engine or gameplay changes.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0071-v5-desktop-character-image-sizing/check.ts
```

Start Vite with `AI_PROXY_PORT=5198 npm --prefix v5 run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`; run `node experiments/E-0071-v5-desktop-character-image-sizing/gui.mjs`. AI off and `/ai/` aborted. Raw fixtures/logs/screenshots ignored.

## Result

- Full HD 1920×1080 and desktop 1366×900: board portraits 128px, Base/Job faces 56px, quest sprites over 200px with stage at least 420px, report work images 256×192px, reward splash panels at least 290px wide.
- Broader layout uses up to 1600px; image containers/grid columns match the larger pictures. Shared previews 96px tall; reveal panels grow too.
- Board, Base and Report fit a 390px fallback without page overflow. No browser errors. Quest/report Full HD and board desktop screenshots visually inspected.
- Actual CLI completed quest/reward/report. Typecheck and production build pass; known nonblocking bundle warning remains. No new unit tests for CSS-only presentation.
- No new art, crop edits or image calls. Designer ports untouched; agent 5199 stopped.

## Verdict

The desktop Steam UI now gives the existing character art room to read. Gameplay and CLI actions remain unchanged.
