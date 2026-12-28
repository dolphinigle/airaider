---
id: E-0723
title: "The captive list for v6: every captive on one screen, sold, trained or kept, as concept art"
date: 2026-12-28
status: done
type: lab
question: What does the screen look like on which the player sees every captive and decides who is sold, trained, turned or let go?
verdict: "The Roster's UI with the price as the sell button, requests and leavers along the foot. Accepted as a clickable mock (point 3459)."
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-28 (point 3448): "yes go ahead and do captive list. start with initial concept art. in particular has to be able to sell them, etc. look at v5 for the REQUIREMENTS. check how our usual ui vibe ise".

## Setup

**What v5 has** (`v5/src/web/screens/Pens.tsx`, [captives.md](../../docs/design/captives.md)): stars, race, gender, skills, traits, Obedience with place in the queue and weeks, price; the marks train only / train then sell / do not train; Train first; Sell; Make a thrall / Win over with teacher and weeks; Let go; the side quests with who fits; the runaway's quest; pens used and free. Changed for v6: a sale is only marked and paid at End week (FT-114), requests come from the Contracts Office and only once the classroom stands (FT-125), one teacher a lesson, two lessons at once in the Exercise Yard (point 3420).

**What the player comes for (*Claude's*):** 1. I need gold: who can go now, for how much, in one press. 2. The pens are full: who goes. 3. Is this one worth keeping. 4. Who fits the request that pays more. 5. When is the next one ready, and this one first. 6. Somebody ran.

**The mock:** `nice python3 mock/pack.py [code]` builds `raw/play/` on the Roster's own style sheet, strips and icons (E-0715); `node mock/shot.cjs raw/play raw/shots mock/steps.json` shoots and measures. No painting yet: the paper look is accepted, so facts first.

## Result

Page: https://claude.ai/artifact/CEso4sh45ypq6CHB6VDpFw (slug `5b047f51-ca4d-4df7-9a1b-03cbc9646c3e`).

### Round 1 (*Claude's* design, waits for the designer)

- **The Roster's frame:** filter bar, one sort button, funnel, rows with the bars-and-rope strip, skill tiles, traits, right card. Skills show stars only: a captive's skills are all level 1.
- **The price is the button.** Trained: green "Sell". Not yet trained: "Sell when trained" (v5's mark "train, then sell"). Pressed: yellow with a tick, "leaves this week" or "sells in 2 weeks"; pressed again, they stay.
- **It takes the better buyer by itself:** who fits an open request that pays more shows that pay and goes there; one not trained yet is then trained first (v5's train and fulfil).
- **Along the foot:** the requests, a press puts those who fit on top; and who leaves at End week with the sum, and "Sell all trained, 6 for 1,519".
- **The right card:** attributes, traits by name, the training with Train first and No training, and four ways out: Sell, Let go, Make a thrall, Win over, with weeks and teacher.
- **A runaway** stands on top, with "Catch him" in place of the price.
- Order on opening: runaway, trained by price, then by who is ready next.
- Not on it: sending a thrall back to the pens (from the thrall's own page); picking another teacher (the teaching screen).
- *Stand-ins:* eight of the sixteen captives, 12 work a week in the classroom, the teachers' names, both requests.

Haiku read twelve states: words whole, no overlaps; the sum of the six sales is right. The first "1 fits" box was unclear, now a faint face with a question mark.

### Round 2 (points 3452, 3453; waits for the designer)

- **Attributes in every row,** in the Roster's place and colours, and in the sort menu (*Claude's*). The skill tiles are 53 px wide in place of 66, so six still fit.
- **The rarity on the carving:** `mock/strips.py` recolours the captives' nine strips into `raw/strips/`; before, a rare strip averaged a near grey (128, 140, 138) in the row, now (80, 127, 159). The strip is 28 px wide in place of 20. The mercs' and thralls' strips in the Roster are as pale; not touched.

### Round 3 (point 3455): "other than that its good"

"Sell all trained" and the words under "Let go" are out. The box at the foot only shows who leaves and the sum; seven faces fit without overlapping much.

## Verdict

Accepted (point 3459): "ok its fine. accept it." The mock is the concept art; no painting. Three rounds: v5's functions first, in the usual frame.

## Next

Nothing. Open with the designer: the same stronger rarity colours on the Roster's merc and thrall carvings.
