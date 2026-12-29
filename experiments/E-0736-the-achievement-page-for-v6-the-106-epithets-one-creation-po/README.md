---
id: E-0736
title: The Achievement page for v6: the 106 epithets, one creation point each
date: 2026-12-29
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do the 106 achievements look on one page, and are the v6 rules listed beside it right?
verdict: The painted Achievement page is accepted, and the 84 rules v6 changes are approved and stand in docs/design/v6-rules.md
decisions: []
commit:
---

## Question

The designer (D-1103 point 3723): the epithets become an Achievement page, 1 creation point each. And (point 3724) every rule v6 changes is read on a page first, before the implementor's notes.

## Setup

- **The Achievement page, to click:** https://claude.ai/artifact/BGEdRiHbyHk6NBVmmNsNS7. `mock/build.py` (names and deeds from `docs/design/epithets.md`, the look of the Goals menu from E-0701, icons from E-0670, the epithet events' own pictures from E-0553), then `mock/pack.py` for the page online. Checks: `look.mjs` (what is cut, pictures of each page), `web.mjs` (the packed page).
- **The rules page:** https://claude.ai/artifact/1JX3CyAxH4KSPqvpXU3KhN, source `rules/index.html` (also in `airaider-splash/pages/v6-rules/`). read by the designer on 29 December; the corrections (points 3736 to 3746) are in it, marked "Changed". **Approved (point 3748) and now in [v6-rules.md](../../docs/design/v6-rules.md), the truth; the page is a copy.**

## Result

*Claude's, waiting for the designer:*

- It is the second tab of the Goals menu, on the same paper. Five groups: Quests 16, Skills 28, Against their nature 18, Backgrounds 38, Life at the fort 6. 18 on a page, nothing scrolls.
- Not earned: a pale icon and the deed, which is always shown, since the player works towards it. Earned: the picture of the epithet's own event, in colour. Pressed: the picture large and who earned it first, in which company.
- The epithets' working names serve as the achievements' names; the name a unit really gets differs from game to game. Twenty years is called "Twenty Years".
- *In the mock only:* who earned what, and when.

**The designer (points 3728, 3729):** "looks good", with the point on each card in place of a sentence, and the whole tab hidden until the first achievement is earned. Both are in the mock.

**The painting:** `prompts/page-1.txt`, `draw.sh page-1 1672x941 raw/ref/plan.png raw/ref/goals.png` (the mock's Quests page as the plan, the accepted Goals menu for the look; Codex, $0, 97 seconds). Haiku read all 16 cards: every word as in the plan, earned and not earned easy to tell apart. It is the first button on the mock's page. **Accepted (point 3730):** `docs/img/concept-art/screens/goals-6-achievements.jpg`, notes in [concept-art.md](../../docs/design/concept-art.md) "The achievements".

## Next

The Goods page (point 3747), in its own experiment.
