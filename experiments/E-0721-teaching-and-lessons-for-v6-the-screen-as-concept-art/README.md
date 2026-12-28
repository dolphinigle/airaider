---
id: E-0721
title: "Teaching and lessons for v6: the screen as concept art"
date: 2026-12-28
status: done
type: lab
question: What does the screen look like on which the player picks who learns, what, and from whom?
verdict: "The Roster's UI with a lesson in place of the facts: every skill shows how far it could go, one press fills in the whole lesson, four places along the foot. Accepted (point 3424)."
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-28: "i want you to focus on one job: teaching and lessons. please create a NEW artifact then give me the initial concept art." Folder 5's clickable teaching mock (E-0720, a ladder of levels) was not judged yet; this is a fresh design with the same rules (training.md, captives.md).

## Setup

- **The idea (*Claude's*):** a meeting of two characters. Pupil large at the left with their skills, teacher large at the right, between them the skill, old level to new, the steps up to the teacher's level, weeks, Start lesson. Along the bottom everybody who could teach it: level, weeks, and the building that loses them (the real choice: the best teacher for one week, or somebody without a job for two).
- `refs.py` makes the four references from the Roster mock's people (E-0715); `prompts/`; `draw.sh` (Codex subscription, $0, 1672 x 941, 144 s a picture); Haiku reads; `page.py` builds the page.
- Weeks by v5's formula, Leadership 3 to 8: teacher 13 and 12 one week, 11 and 9 two. Morale 31 of 32 holds Vashti at 8. *In the picture only:* Kuzga, Dagg and the others are free to teach; Arung learns Cooking in the Exercise Yard.

## Result

Page: https://claude.ai/artifact/LA5hUK5ah2y5QAn9aBCT77 (slug `9b22393c-44d7-4993-b944-f20d7b482c82`).

**`teach-1`, turned down (point 3410): "thats really not functional. pls start by thinkign what player wants".** Haiku: every word and number right, everybody grown, nothing covered or cut off. Weak: nothing shows that the flag can be moved; it is not said who is pupil and who teacher; the Morale face at step 9 explains itself only to who knows it.

### What the player wants (*Claude's*, shown to the designer)

One pupil at a time in each building, a lesson 1 to 4 weeks, so the place is the scarce thing and the screen is opened again and again. The player comes with:
1. "I need somebody who can do this": a good, a quest check or a loan asks a level, or the only one who has it is away. Starts from a skill.
2. "This one lags behind": a new recruit or a favourite. Starts from a person.
3. "The place is empty, what is worth it?" Starts from nothing; wants the best few.
4. "What does it cost me?" Which work stops, and for how long.
5. "Is it still running, and can I change it?"
The teacher is hardly a choice: the game fills in a good one, the player swaps them.

### Round 1 of the mock: "looks fine" (code: `mock/round1/`)

One menu for both buildings (point 3417): everybody in rows, each skill with how far a lesson could take it; a press fills in the whole lesson.

### Round 2: in the Roster's frame, four lessons at once (points 3420, 3421): "looks good otherwise" (point 3423); a screen of its own, only the UI is the Roster's

`nice python3 mock/pack.py` builds `raw/play/` (code: `mock/play/`, on top of E-0715's own `style.css`); `node mock/shot.cjs raw/play raw/shots mock/steps.json` shoots and measures the states. *Claude's* design:

- **From the Roster as it is:** the bar with its icon filters (and Captives), count, one sort button with its menu; ten-to-a-screen rows with strip, face, level, name, race and gender, workplace; skill tiles with their colours, stars, red at a cap; arrow keys; the right card with strip, painting and name band.
- **What teaching changes:** a tile says 8 > 11, faint when nobody can take it further (hover says why). No attributes, traits or relic in the row. The sort menu begins with "Most to gain"; the yellow outline, the Roster's mark for what it is sorted by, is on the best lesson. Sorted by a skill: who would end highest comes first.
- **The right card:** the painting's upper part, then the lesson: skill, goal with minus and plus, what ends the climb, teachers as small rows, weeks, whose work stops, Start. A tile, a row or a free place fills all of it in.
- **Along the foot the four places:** Training Hall and Exercise Yard, two each: who, what, how far, teacher, weeks; Free; "Not built yet". Both places are open from the start (point 3423). When both are taken, Start becomes "Instead of ..." twice.
- **Order "most to gain":** gain in work a week, the main skill x 3, a fighting skill x 2. **The teacher taken first** goes furthest, then is quickest, then has no job, then is the least skilled.
- **Levels are the own ones, without bonuses** (the Roster's rows show the sum): a lesson teaches the own level.
- *Stand-ins:* recruits' Morale and new thralls' Terror raised to about 47, as in a well-kept company; Terror's level table filled in by eye outside the known rows.

### The painting, `teach-2`: accepted (point 3424)

From the mock (`mock/facts.cjs` shoots it), the painted Roster, Anselm's splash and the fifteen faces; Codex, $0, 93 s. Haiku, against the mock: every name, number and star right. It differs in small signs: no race signs beside the gender, a boot for Arung's Nature, Morale's face for Iwa's Terror, no heart on the hurt. Where the two differ the mock is right. With three teachers the lower part of the card is empty.

## Verdict

Accepted: "yes they look fine. save and record." Pictures: `docs/img/concept-art/teaching-guide/` (`mock/guide.json` shoots the mock's eight); notes: concept-art.md "The teaching screen". A first picture that began from a composition was "really not functional"; the list of what the player wants led to a mock that was right in its idea at once.

## Lessons in the week's report (points 3386, 3438): accepted (point 3443)

On the accepted report of week 57: a group of its own in the right column, under the captives, with its own thin divider (an open book). Round 1 (`week-1`) showed two finished lessons, wider: "yes looks fine", and "also indicate if their training still continue or if they finished". Round 2 (`week-2`), *Claude's* layout: all lessons, at most four, one row, each 128 px wide.

- Every lesson: the pupil's rarity card, the teacher as a small round face at its corner, the icon of what is learned.
- **Finished:** a green seal with a tick, "6 > 11" under the card.
- **Still going:** an hourglass with the weeks left, a bar "9/11" (the level now, the goal).
- A captive in training is a lesson too, so it moves here from beside the captives for sale; its bar has no number. Drawn: being won over, two weeks left.
- No lesson, no group. A pupil is not shown again among the lone skill rises. The row takes 140 px; the forest strip leaves for it, as the report's own rule says.
- Pupil and teacher of a finished lesson go back to the job they had, if any (points 1472, 3428), so the row is only news.

`mock/week_plan2.py` makes the room and the sketch by code, `prompts/week-2.txt` paints it (Codex, $0), `mock/week_fit.py` sets the painted row into the accepted picture (it came 14 px too tall) and fills the 9/11 bar to its number. The faces keep their usual look; the brief had asked for proud smiles.

## Next

Nothing. Accepted (point 3443): "yes its good. save and record"; saved over `docs/img/concept-art/screens/week-2-thrall-company.jpg`, notes in concept-art.md "The end-of-week screen (2)".
