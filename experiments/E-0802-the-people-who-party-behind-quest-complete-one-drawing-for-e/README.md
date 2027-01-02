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

2 January: the table is written, 810 rows, all 165 archetypes used, none more than 7 times, about $4. A fresh reader read it all: 83 rows with a fault, written again (`read.json`, put in). Patterns the reader named and that stay: food or drink on the weapon in about 60 of 252 weapon rows, about 73 people hug something, about 40 have something sitting on the head. The crop stays at the thighs as in the accepted E-0791, as the paper strip hides the legs.

## Next

After build 0.6.4 is up: sheets 001 and 002 (`python3 draw.py --sheets 001,002`, allowed as a pilot), cut, Haiku, a page with the table; after the designer's yes `approved` in `art-table.json` and the other 133 sheets.
