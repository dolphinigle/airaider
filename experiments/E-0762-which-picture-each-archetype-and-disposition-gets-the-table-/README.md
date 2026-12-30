---
id: E-0762
title: Which picture each archetype and disposition gets: the table for v6 (B42)
date: 2026-12-30
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which of its group's pictures suits each of the 165 archetypes and 34 dispositions, and how does a new look join?
verdict: "Made for all 1,620 groups: 98% of the archetypes and dispositions get the best picture their group has, with equal shares; a new look joins with one command"
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

v5's table (`even-looks.json`, E-0497's mapping) knows 152 archetypes and 30 dispositions, and an older cast. v6 has 165, 34 and 6,222 people in 1,620 groups (D-1103 point 3980, v6-todo B42). The table is made again, so that adding a liked character is one command.

## Setup

- `tools/look-likes/likes.py` ([how it works](../../tools/look-likes/README.md)). Opus, low effort, grades each picture of a group for each archetype or disposition from 0 (contradicts) to 4 (to the life), told the row's name, line, nature, face and clothes (thralls: disposition and restraints too). Three merc groups or six thrall groups a call: 410 calls, 6 at once. Then code finds the best split.
- **Sorted first:** 6,222 rows fall into 18 x 90 = 1,620 groups. Two combat thralls that took a faulty one's place had no fighting style (added to E-0707 `styles.json`), and 39 people added since 28 December had no background (added to E-0710 `backgrounds/map.json`, by backgrounds.md, read by Claude).

## Result

**The trial, 12 groups:**
- Claude read five of them whole: the matches make sense (the boastful greatsword smith: braggart, narcissist, showman, proud warrior; the bashful Salon hostess: dandere, doormat, hajidere, shrinking violet).
- **Do equal shares cost quality? No.** Grades 3 and 4 together: 35.8% with exactly equal shares, 38.1% if everybody could have their best picture; grade 0: 9.0% against 8.4%. So the shares stay equal within one (point 1623). The bad matches come from the cast: nobody with that weapon or trade was drawn that way.
- **Do the grades repeat?** Three calls asked again: 76 to 80% the same, the rest one step apart, almost none two.

**The whole table (47 minutes, 415 calls, no fault left; `likes.py check`):** 126,945 places for archetypes, 27,540 for dispositions.
- **98% get the best picture their group has** (mercs 97.6%, thralls 97.7%); two grades or more below it: 0.4%.
- Grades of the pictures they get, 4 / 3 / 2 / 1 / 0 in %: mercs 15 / 24 / 29 / 25 / 7; thralls 13 / 18 / 25 / 28 / 16. Thralls are lower because a combat style has only two pictures.
- **Hardest to place,** for few are drawn so: mercs nervous wreck, coward, miser, mad scientist, shundere, crybaby; thralls Fearful, Broken will, the two gagged ones, Snitch. A liked character of these kinds helps most.
- A thrall picture is seen up to 1.7 times its fair share at worst, half the groups under 1.22. In 6.6% of the places a disposition gets a restraint it should never have, because everything else fitted worse.
- Claude read nine groups by chance and the page's kind of sample: the clear matches are right; the low grades are the ones nobody in the group suits.

**"Add this character" tried** in a copy: the wolfkin greatsword smith taken out, then put in as new. `update` found him, graded one group, gave each of the five pictures 31 archetypes, his among them braggart, showman, narcissist, proud warrior. An invented archetype: only its name was graded.

Page, 20 groups by chance (`page.py`): https://claude.ai/artifact/EEmRMet3cKyGhQWk6X99aH

## The weak spots (point 3991)

`tools/look-likes/weak.py`: a personality is badly placed when no picture of its group has a better grade than 1. **Mercs 31%, thralls 40%** (without the four dispositions only the player picks), spread thin: 118 merc groups have 40% or more, 82 thrall groups 60% or more. All 82 are combat styles with two pictures; of the 118, 87 are combat styles.
- Which new character helps: how pictures that are X to the life suit everybody else, averaged over the cast; among the kinds that help nearly as much as the best (80%), the one asked for least so far, so that the list stays varied (the bare best gave 154 gamblers).
- **Is the guess honest?** One picture taken out of each of 1,200 groups and its effect guessed from its kind: mercs guessed 33% badly placed, really 31%; thralls 44% and 43%.
- One new character in each of those 200 groups: 45% to 29% in the merc groups, 66% to 42% in the thrall groups. Over the whole cast that is only about 2 points each: many groups, each a little weak.

## Verdict

One grading by Opus and an exact split by code are enough; no second round is needed. The table is `docs/design/look-likes/`, its rules unit-art.md section 2, the steps for a new character section 12.
