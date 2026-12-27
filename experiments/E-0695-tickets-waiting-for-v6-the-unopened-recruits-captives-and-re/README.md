---
id: E-0695
title: Tickets waiting, for v6: the unopened recruits, captives and relics, as concept pictures
date: 2026-12-27
status: done
type: lab                 # sim | playtest | lab | judge | research
question: Where do unopened recruits, captives and relics wait, and what must the player see of each before opening?
verdict: "On a page of its own, Fortune: covered cards and closed chests with stars, leans and where each comes from, no level; five open together on the reveal screen, chests too, their finds on loot cards. Accepted (points 2956, 2961)."
decisions: [D-1103]
commit:
---

## Question

Item 6 of the key list (D-1103 point 2879). The designer: "ok lets do tickets waiting next. start by drawing initial concept art and present. as usual please take note how our ui usually is designed".

## Setup

One example, eight waiting, in two versions. `python3 mock/assets.py` gathers accepted pieces (E-0656's covers, the foyer, E-0690's paper and board, E-0670's icons), `node mock/plan.mjs` makes the plans `raw/plan/a.png` and `b.png`, `draw.sh` has the artist paint the whole page from the plan (`prompts/page-a`, `page-b`; Codex, 1672 x 941).

**What each one shows** (v5's shelf, `Unknowns.tsx`, and the rulings): its cover, its stars, its leans as icon and chance, where it comes from (point 2685), a captive's level. *Claude's cuts:* the number "#3", the word for the kind (the cover tells it), the week it came, the worth, the flavour line, the "rare" badge (the colour tells it).

- **A, on paper:** the sheet of "End the week?". The five that open next are big, as one opening is at most five (point 2356); the rest small. A press on one opens it alone.
- **B, in the hall:** the foyer where they are uncovered anyway, so the waiting screen and the reveal's first picture become one; the rest stand behind.
- *Claude's:* the best stand first; "Open 5".

## Result

**Round 1** (https://claude.ai/artifact/DfKKX4WUNipUNXZMibLswX, slug `66873782-adfa-4d09-8ee1-8195a24d821a`, page `mock/page.html`): both painted in about 80 s each. Haiku against the plans: every word, star, chance and icon right; the plain stranger's grey cloak and border came out browner in A, the mage's outline pinker in B. Shown; waiting for the pick, A or B. Claude prefers B. Still open: where on the fort it opens from.

**Round 2:** "A is best but it should be its own page not a popup" (point 2947). Plan `mock/index.html#c`, prompt `page-c`, the round 1 painting attached for the hand (75 s): the paper fills the screen under the top bar, a carved strip at each edge, larger cards. Shown; waiting for the designer.

Haiku found "75%" on the border of two small cards and the grey card pinkish: repainted (`page-c2`), only those three cards laid in (`mock/lay.py`) -> `raw/pics/page-c-final.png`, checked again, clean.

**Round 3:** treasure chests on the same page (point 2949). Plan `mock/index.html#d`, prompt `page-d`; only the chests' part and the fifth card's last line (now "Elven Woods", so that no card says "Lootbox") laid in by `mock/lay2.py` -> `raw/pics/page-d-final.png`. The page is done once its name is picked (point 2950); then the reveal screen with chests.

**Round 4: Fortune.** "Fortuen with the wheel of fortune icon sounds good"; "you definitely want woodchip on the top right to the title with wheel of fortune aesthetics" (point 2955). Icon: four wheels on one sheet (`prompts/icon-wheel`, `draw-icon.sh`), number 2 taken (Haiku at small size: the only one that is no cart or ship's wheel) -> `raw/pics/wheel-2.png`. Woodcut: `prompts/frieze2`, a long low procession to the wheel; the first (`frieze`) came out 3.4 times as wide as high although the words said nine: **a grey band on a blank sheet as the second attached picture (`raw/plan/band.png`) got it to 5.2.** The page painted twice from plans `#e` and `#f`: chests on their own with an Open each (`page-e`), or among the five (`page-f`), as "redo the reveal to allow lootboxes" points to. Shown; waiting for the pick, 1 (= f, Claude's) or 2 (= e).

**Accepted: 1, `page-f` (point 2956).** Next: the reveal screen with chests.

**Final:** "remove that "lv 8" though / these dont have levels" (point 2957): the tag painted out (`prompts/page-f2`), and the man climbing the wheel, who could pass for a boy (Haiku), drawn again as a bearded knight (`prompts/frieze3`); both laid into `page-f` by `mock/lay3.py` -> `raw/pics/fortune.png` = `docs/img/concept-art/opening/fortune.jpg`.

**Round 5: the reveal with treasure chests.** Plans: the accepted reveal pictures with the 3-star chest pasted in Runa's place (`mock/reveal.html`, `mock/reveal.mjs`); painted from plan, accepted picture and the chest alone (`prompts/reveal-before`, `-burst`, `-end`). A chest below 4 stars bursts with the others and gets a small plate (gold, finds); at the end a short card with what was in it. **"good except for the treasure chest -- the reward is in the form of color coded cards" (point 2959):** plate and card replaced by the loot cards of the lootbox's opening (`prompts/reveal-burst2`, `reveal-end2`; plan with the accepted cards pasted in, `raw/plan/cards.png` as third picture). Haiku: clean; the flying cloak's tip passes behind the blue card. **Accepted: "yes they are good. save and record." (point 2961)** -> `docs/img/concept-art/opening/reveal-chest-1-before`, `-2-burst`, `-3-end.jpg`.
