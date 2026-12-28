---
id: E-0721
title: "Teaching and lessons for v6: the screen as concept art"
date: 2026-12-28
status: running
type: lab
question: What does the screen look like on which the player picks who learns, what, and from whom?
verdict:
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

**`teach-1`, waiting for the designer.** Haiku: every word and number right, everybody grown, nothing covered or cut off. Weak: nothing shows that the flag can be moved; it is not said who is pupil and who teacher; the Morale face at step 9 explains itself only to who knows it.

## Next

The designer's word on it. Then the other states: a lesson running, a captive (make a thrall, win over), a second teacher at tier III, choosing another pupil, nobody who can teach.
