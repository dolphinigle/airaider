---
id: E-0764
title: The weekly paper by the stars of its event, concept art for v6
date: 2026-12-30
status: done              # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: How should the weekly paper look for events of 1 to 5 stars, so that a glance tells how big the week's news is?
verdict: The frame stays the same every week; the event takes half the middle part at 1 star, 60% at 2, all of it at 3, the same with a black headline at 4, the whole page beside the constant right column at 5.  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "i think newspaper treating all events no matter if its 1* or 5* the same way is not a good idea. pls ask codex to concept art newspaper for 1* through 5* events there". The accepted week's paper (E-0615, `screens/paper-1` to `paper-3`) gives every event the same place and size; the year's page (E-0722, points 3458 to 3467) already lets the stars decide how loud a story is.

## Setup

- Five true events of the final list with their finished pictures: e0394-4 (1★), e4319-4 (2★), e3816-3 (3★), e4646-4 (4★), e1225-3 (5★). Everything else on the paper is the same in all five.
- `prompts/brief.md` is the common part; `a-brief.md`: the accepted layout stays and the story grows; `b-brief.md`: a different front page a star. References: the accepted week's paper, the black button block, two pictures of the year's page, the five event pictures (`raw/ref/`).
- `concepts.sh a|b` (Codex, ChatGPT subscription, $0) draws `raw/pics/<set>-1..5.png`, 1672 x 941. `page.py` with `sets.json` builds `raw/page/`.
- The calendar has sixteen weeks, as v6's year has (the accepted papers still show twelve).

## Result

Drawn 2026-12-30 in 11 minutes, ten papers, $0; page https://claude.ai/artifact/DgZV1GBnhJb81dYzJybqSQ ; **waits for the designer.** What changes a star: `raw/pics/a.md`, `b.md`.

Haiku on all ten (`look.py`, `raw/look/`): all story words right, the event's own scene in each, sixteen week tiles, no crosses. The story's picture and headline take about, in % of the screen:

| Stars | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| A, the main story grows | 17 | 27 | 32 | 38 | 60 |
| B, a front page a star | 19 | 43 | 43 | 47 | 52 |

(Haiku's estimates.) B's 2, 3 and 4 differ by the headline (plain, large dark red, cream on a black band), hardly by size. In the pictures only: B marks the 15th tile on the papers of 1, 2 and 4 stars; the adverts' lines are small.

**Round 2 (point 4004):** every star one step quieter: 1 star half the middle, three of the game's own adverts in the other half; 2 to 5 stars in the layouts that 1 to 4 had in set A; 5 stars also a second way, over the News column at the left (`c-5w`). Six edits, `prompts/c-*.txt`, `draw.sh`, side by side in 2.5 minutes. Haiku: all words, stars and the 14th tile right in all six; the story takes about 7, 26, 26, 32, 38% and 47% (`c-5w`). The 2 and 3 star papers are nearly the same size: only the headline differs. 

**Round 3 (point 4012):** all five edits of one paper (`raw/pics/base.png`, round 2's 4 stars; `prompts/d-*.txt`), then `join.py` lays that paper's masthead, week tiles and right column over each, to the pixel (`raw/pics/e-*.png`). News takes 18% of the width at 1 to 4 stars (measured; the prompts asked for 28, 28, 23 and 18, and the drawings kept the base paper's); at 5 it lies half see-through on the picture. Haiku: all words, stars and the 14th tile right, no seam. The empty strip in the right column above the button is there on every paper. 

**Round 4 (point 4015):** `prompts/f-*.txt`, then `join.py f:1 ..` (the constant parts, and round 3's News column over 1 to 4) and `last.py` (the 1-star rule to the exact middle) -> `raw/pics/g-1..5.png`. The small news are the game's own (n-fallen, n-statueloses, n-pigeon). Haiku: all words, stars and the 14th tile right, no seam. In the picture only: the first two lines of the 5-star text are spaced wide. **2 to 5 stars are good (point 4018).** For 1 star `two.py l-shepherd mill` sets two of the game's large engravings, without words, into the right half in place of the small news; nothing is drawn again. **All five are accepted (point 4019: "yup good. save and record all of these").**

## Verdict

Accepted (point 4019). The five: `raw/pics/g-1..5.png`, filed as `docs/img/concept-art/screens/paper-stars-1..5-*.jpg`; the rules: [concept-art.md](../../docs/design/concept-art.md) "The paper by the stars of its event". Learned: draw a set of screens as edits of one paper and lay its constant parts over each by code (`join.py`), then nothing that must stay the same can move; pictures the game already has are set in by code (`two.py`), not drawn again.
