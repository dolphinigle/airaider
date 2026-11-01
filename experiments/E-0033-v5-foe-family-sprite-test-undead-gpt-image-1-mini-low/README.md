---
id: E-0033
title: v5 foe family sprite test (Undead, gpt-image-1-mini low)
date: 2026-11-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does v4's sprite method on gpt-image-1-mini at low give readable foe placeholders at about $0.001 a sprite?
verdict: Yes. About $0.004 a sheet (three poses), readable Darkest Dungeon-style placeholders; ask for small figures or a sword crosses panels.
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

## Verdict

Mini at `low` is good enough for foe placeholders, at about $0.004 a sheet. Keep the small-figure line in the prompt. Generate the other families with the same script.

## Next

The other 10 sheets (Humanoid, Beast, Construct, Eldritch and Unknown, each a normal and a boss) when v5's build needs them (step 6).
