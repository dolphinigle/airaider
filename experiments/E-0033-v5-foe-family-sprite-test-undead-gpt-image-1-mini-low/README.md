---
id: E-0033
title: v5 foe family sprite test (Undead, gpt-image-1-mini low)
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does v4's sprite method on gpt-image-1-mini at low give readable foe placeholders at about $0.001 a sprite?
verdict: Mini works. Sheets cost about $0.004 at low; appeal is mostly a prompt and format issue, and a single-figure splash at medium (about $0.013) gets close to the Live A Hero reference.
decisions: [D-0310, D-0311]
commit:
---

## Question

D-0310 gives each foe family one normal and one boss sprite sheet. The designer wants about $0.001 an image ("dont make the same mistake it using an expensive", D-0209: v4 spent about $10 on `gpt-image-1.5`). If mini-low didn't read, we'd try `medium` (about 3× the cost).

## Setup

`sheet.mjs` here: v4's prompt (D-0210: one sheet, three dictated poses, magenta background, white panel lines) with two family entries (`undead`, `undead-boss`), `gpt-image-1-mini`, `low`, 1536×1024, cut by `v4/tools/sprites/split.py`. Run: `node sheet.mjs undead,undead-boss`. 3 calls in total (one retry).

## Result

- **Cost:** each call used about 390 text-in and 400 image-out tokens. At mini's list rates (from memory: $2/M text in, $8/M image out), that's **about $0.004 a sheet, about $0.0013 a sprite**, and **about $0.012 for the whole test**. All 12 family sheets would cost about $0.05.
- **Quality:** readable placeholders in the art style. The skeleton and the lich king read at a glance (`samples/montage.png`).
- **First skeleton sheet:** the attack's sword crossed into the next panel, and the split leaked it into the hurt pose. Asking for "small, about two thirds of the panel's height" fixed it (a class fix in the prompt, kept in `sheet.mjs`).
- **Small drift:** the skeleton drops its shield in the attack pose, and the lich drops its staff. That's fine for placeholders.

**Run 2 (art style changed, D-0311):** the style line was rewritten to the designer's Live A Hero-like reference, in plain words. Sheets: `undead` and `humanoid` (a wolfkin raider), 2 calls, about 410 in and 400 out tokens each, about $0.008. Both read: bright, cel-shaded, and the wolfkin looks right. Low quality is rougher than the reference, which is fine for placeholders. Run 1's Darkest Dungeon sprites are in `samples/run1-darkest-dungeon/`; the whole experiment cost about $0.02.

**Run 3 (designer: "not very hot though? is it because its low?"):** the same wolfkin with the current prompt and with a hot-focused prompt (an attractive body and outfit, splash-art style words), at low and medium; 3 new calls. Medium uses 1568 output tokens (about $0.013 a sheet), low 400 (about $0.004). In `samples/run3/grid-current-vs-hot-low-vs-medium.jpg` (top: current low, current medium; bottom: hot low, hot medium), **the prompt moves "hot" far more than quality does**: the current prompt draws a scruffy raider at both qualities. Medium cleans up faces and lines.

**Run 4 (designer: "look at live a hero example image, like Ryekie"):** one full-body figure at 1024x1536 aimed at the reference in plain words (a bara build, a dynamic splash pose, vivid colors, rim light, sparks), low and medium (`splash.mjs`, about $0.017 for both). Both come much closer to Ryekie than any sheet (`samples/run4-splash-*.jpg`); medium is cleaner (anatomy, face). What still holds the sheets back is the format: three small side-view figures leave no room for a splash pose or detail.

**Run 5 (designer: "a splash art (with transparent bg) on low, medium high, with the prices ... and teh sprite version, in live a hero sprite art"):** `run5.mjs`, `gpt-image-1-mini`, transparent background (it works: real alpha). Live A Hero's battle sprites (its official site's battle screenshot) are full-proportion three-quarter-view standing figures in the splash's art, simpler and flatter, not chibi; the sprite prompt asks for that. Costs from the API's usage at mini's rates from OpenAI's pricing page ($2/M text in, $8/M image out):

| Image | low | medium | high |
|---|---|---|---|
| Splash, 1024x1536 | $0.0036 (408 tokens) | $0.0130 (1584) | $0.0502 (6240) |
| Sprite sheet, 3 poses, 1536x1024 | $0.0037 | $0.0130 | not run |

- Splash (`samples/run5-splash-low-medium-high.jpg`): low is muddy; medium is clean cel-shaded and close to the reference; high is more rendered and painterly, not clearly closer.
- Sprites: the first sheets drew the figures too big and clipped them (`samples/run5-sprite-low-medium-big.jpg`); the small-figure line fixed it (`samples/run5-sprite-medium-small.jpg`), and medium then reads like Live A Hero's battle sprites.

## Verdict

Mini at `low` is good enough for foe placeholders, at about $0.004 a sheet. For attractive characters, the prompt and the format matter most: a single-figure splash at `medium` comes close to the reference (runs 3 and 4). Medium is the sweet spot for both splash and sprites (about $0.013 each); high costs about 4x more without a clear gain (run 5). Keep the small-figure line in the prompt. Generate the other families with the same script.

## Next

The other 10 sheets (Humanoid, Beast, Construct, Eldritch and Unknown, each a normal and a boss) when v5's build needs them (step 6).
