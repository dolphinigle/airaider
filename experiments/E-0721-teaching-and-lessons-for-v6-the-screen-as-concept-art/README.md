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

**`teach-1`, turned down (point 3410): "thats really not functional. pls start by thinkign what player wants".** Haiku: every word and number right, everybody grown, nothing covered or cut off. Weak: nothing shows that the flag can be moved; it is not said who is pupil and who teacher; the Morale face at step 9 explains itself only to who knows it.

### What the player wants (*Claude's*, shown to the designer)

One pupil at a time in each building, a lesson 1 to 4 weeks, so the place is the scarce thing and the screen is opened again and again. The player comes with:
1. "I need somebody who can do this": a good, a quest check or a loan asks a level, or the only one who has it is away. Starts from a skill.
2. "This one lags behind": a new recruit or a favourite. Starts from a person.
3. "The place is empty, what is worth it?" Starts from nothing; wants the best few.
4. "What does it cost me?" Which work stops, and for how long.
5. "Is it still running, and can I change it?"
The teacher is hardly a choice: the game fills in a good one, the player swaps them.

### The mock (point 3417: one menu, both buildings), waiting for the designer

`python3 mock/pack.py` builds `raw/play/` (code: `mock/play/`; people, faces and icons from E-0720's mock); `node mock/shot.cjs raw/play raw/shots mock/steps.json` shoots and measures ten states. All *Claude's* design:

- **Everybody in rows like the Roster;** each skill shows its level and how far a lesson could take it (6 > 11), faint when nobody can take it further (hover says why). The best lesson of a person is green, and the list is in order of what is most worth it: gain in work a week, their main skill x 3, a fighting skill x 2.
- **A skill pressed** lists only that skill, who would end highest first, each with weeks and teacher.
- **A press on any of them fills in the whole lesson:** goal, teacher, weeks, whose work stops. The teacher taken first goes furthest, then is quickest, then has no job, then is the least skilled. Teacher and goal can be changed. On opening, the best lesson for a free building is already filled in.
- **The two buildings top right:** who learns, how far, weeks; free; or "Not built yet". One pupil each; at tier III a second teacher for the same pupil, for another skill.
- **Captives** in the same list: Make a thrall, Win over.
- *Stand-ins:* recruits' Morale and thralls' low Terror raised to about 47, as in a well-fed company; Terror's level table filled in by eye above and below the known rows; the 7-people company at tier I.

## Next

The designer's word on the mock; then it is painted whole, and the end of a lesson goes into the end of week screen (point 3386).
