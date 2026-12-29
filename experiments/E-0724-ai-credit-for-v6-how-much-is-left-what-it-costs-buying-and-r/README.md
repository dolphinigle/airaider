---
id: E-0724
title: AI credit for v6: how much is left, what it costs, buying and running out (concept art)
date: 2026-12-28
status: done
type: lab
question: "How do the balance, the price per million tokens, buying, returning a pack and running out look in the game?"
verdict: "One box in the general dialog, opened from the gems on the top bar; prices per million tokens in OpenAI's words. Accepted as a clickable mock, no painting (point 3476)."
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 points 3466, 3471): AI credit on a new artifact, design first, then the screens. The design: [ai-credit.md](../../docs/design/ai-credit.md). E-0719's three pictures were a first try, with an ink bottle; the sign is the blue gems now (point 2618).

## Setup

- A clickable mock in the accepted general dialog (E-0703: its style sheet, the magpie strips), over the accepted fort. `python3 mock/assets.py [code]` -> `raw/out/`; it also makes room for the gems on the accepted top bar (the same things, closer together).
- `node mock/shot.cjs raw/out raw/shots mock/steps.json` (through E-0674 `heavy.sh`): eleven states, measured for overflow, read by Haiku.
- Page: https://claude.ai/artifact/NxosByDH3MqXz8xj6c2gmG (slug `b1dab374-6f13-4f21-b527-f982de5c6afb`; made anew 2026-12-29, the first one belongs to the old account).

## The design (*Claude's*, to be judged)

- **Always on the top bar,** left of the settings: the gems and the number; red under 10. A press opens the box.
- **The box:** what is left, in hours of play and in new looks; what each use took this week. Texts the AI writes by itself have a switch each (FT-086); pictures come only when a button is pressed, so they have none. The kinds are stand-ins until FT-161.
- **Prices:** OpenAI's words, Input, Cached input, Output, per million tokens, with what that comes to under it, and openly "2.5 times".
- **History:** each use with its tokens and credits. "Used this week" is their sum. Token counts are middle values from the play log.
- **Buying:** three packs at one rate, no bonus and no "best value" sign; Steam's own window asks for the money. An unused pack has a Return button. What came with the game is spent first, then the oldest pack.
- **A new look:** the price stands on each quality before the press.
- **Run out:** one question, Get more or Play on (point 893). **First start:** asks once whether the AI may write and paint.

## Result

**Round 1 accepted (point 3476):** "yes something like that good ... no need to draw just use as is". Pictures: `docs/img/concept-art/ai-credit-guide/`. Haiku: every word whole, nothing overlaps. Mended after its first read: boxes stood on top of each other with two close buttons; "Read, Read again, Made" became OpenAI's words.

**After it (2026-12-29, point 3699):** the line about returning a pack is off the buying screen (terms and conditions only; the Return button stays), and "its own words and pictures" is "its own words", as a picture is only ever painted at a press. The gems are still to be drawn as a woodcut. Five pictures of the guide taken again.
