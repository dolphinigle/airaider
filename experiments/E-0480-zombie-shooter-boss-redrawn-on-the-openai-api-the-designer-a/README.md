---
id: E-0480
title: Zombie shooter boss redrawn on the OpenAI API (the designer: art on the API key while Codex is at its limit)
date: 2026-12-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the Zombie shooter boss the designer flagged be redrawn on the OpenAI API with the production prompts and installer, while Codex is at its limit?
verdict: Yes. Redesigned (no throat-sac, an ordinary jaw, no blood), three splashes and one sheet at medium for $0.088, cut 9/9 lines and 9/10 clear cells, effects read on Haiku; two tool fixes (the installer forced Luna; fx-read's debug labels broke on a curly quote)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "the shooter zombie boss looks disgusting, the mouth thing looks wrong, pls reraw (the one with large chin)", then "art use openai api key instead" (Codex, which owns enemy art by D-1231, is at its usage limit until 2026-12-10 14:27). The Plague Fountain was designed with "a vast throat-sac hanging to the chest" and "a mouth like a well, a slack jaw"; that drew as a huge chin.

## Setup

- **Design:** the row in `docs/design/enemy-concepts-data.json` (production's source) and E-0432's table and poses: a bloated body with smooth, dry, pale grey-green skin and a few mould spots, puffed cheeks, pressed lips, an ordinary jaw; the rot-sacs and the "dried blood" colour name (now "rust red", same hex) out, since both drew blood and sores.
- **Prompts:** `tools/foe-art-prompts.mjs`'s own jobs for `zombies--shooter--boss` (in `prompts/`).
- **Drawing:** `draw.mjs splash|sheet`: gpt-image-2.5-sunburst, medium, transparent; the splash 1024x1024 (images/generations), the sheet 1280x1008 from the v76c template, the splash and the style strip (images/edits). Cost in `cost.json`.
- **Checks:** Haiku reads (`read.py`, tools/art_vision.py `read_haiku`); alpha measured with PIL.
- **Install:** `AIRAIDER_VISION=haiku python3 tools/install-foe-art.py --run <this folder> zombies--shooter--boss` (`jobs.json` here). It writes where the production art lives now: `v5/public/img/units` → assets → folder 2's `.enemy-art-run/game-arch` overlay, as every Codex install does.

## Result

- Splash 1 (only the jaw fixed): Haiku: "the chin is not unusually large, and there is no sac or flap", but "dried blood smears", "torn flesh-colored wounds", "green ooze". Splash 2 (clean skin, no rot-sacs): blood still; the row's colour scheme named "dried blood". Splash 3 (the colour renamed): "the jaw is not unusually large ... no clear open blood"; mould spots and a little green bile on the hand and bucket (its attack).
- Sheet: 53% clear pixels (no pale wash); the cut 9/9 lines, 9/10 clear cells (the corpse touches its cell's right edge by 13 px); effects read: 10 frames, 77 points, 4 flags. Haiku on the cut idle: no large chin, no blood or wounds, reads as a cartoon sprite.
- Cost $0.088 for 4 images.
- Tool fixes: the installer set `AIRAIDER_VISION=luna` for the effects read whatever the caller chose (now the caller's, Luna by default); `tools/fx-read.py`'s debug overlay drew labels in PIL's Latin-1 font and broke on a curly apostrophe (`latin()`).

## Verdict

The API path draws and installs a boss with production's own prompts and tools; a disgusting look came from the row's own words (a throat-sac, a well-mouth, "dried blood" in its colours, rot-sacs), so the fix is the row, never a prompt patch.

## Next

Optional. The follow-up it suggests.
