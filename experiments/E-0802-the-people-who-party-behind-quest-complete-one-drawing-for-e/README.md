---
id: E-0802
title: The people who party behind Quest Complete: one drawing for each race, gender and fighting style or work skill
date: 2027-01-02
status: running
type: lab
question: Can every race, gender and style have its own partying person behind Quest Complete, in the accepted woodcut look?
verdict:
decisions: []
commit:
---

## Question

The designer's order: D-1103 point 4487. Today 36 people party there, two for each race and gender (E-0791). If six new people a sheet don't come out as clean and alike in style as those, the sheets get fewer people.

## Setup

- `write.py`: one Opus writer in one conversation, a race a turn, writes `party.json`: 810 rows, one for each (race, gender, style) that exists in `v6/content/units/looks.jsonl`. It sees the races' art rules, the kit of the styles, every archetype's "Who" and the liked samples of E-0791. Code only checks (length, archetype's gender, no pink or violet, no young ones).
- Then a fresh reader, then 135 sheets of six on Codex (about 135 calls), on flat magenta as E-0800's treasures, cut, looked at by Haiku.
- Runs only while nobody measures lag: unit `airaider-party-write` (CPUWeight 10).

## Result

None yet. Paused on 2 January at 13:11 for the quiet hour of build 0.6.4, in its first race.

## Next

Start `write.py` again after the quiet hour; draw two sheets first and show them with the table, then the rest.
