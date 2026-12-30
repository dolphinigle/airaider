---
id: E-0763
title: 328 new characters for the weak spots of the cast: 246 mercs and 82 thralls
date: 2026-12-30
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can new characters, one a group, fill the 328 weakest groups of the cast without lowering its quality or its mix?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0762 found groups where many personalities have no picture that suits them. D-1103 point 3994: 246 new mercs and 82 new combat thralls, one for each of the worst groups, "make sure quality isnt lowered at all, includinv variety check, body type check, etc." It fails if the new ones do not suit whom they are made for, repeat somebody, or move the shares.

## Setup

Add only (point 3802): nobody finished changes. The instructions: unit-art.md (quoted whole to the writer, without the bulge lines: those men are listed for the designer), tables.md, body-types.md. The writer is Opus at medium, the readers Opus at low, code only counts.

1. `plan.py`: the places (E-0762 `weak.json`, worst first) and how many of each body and clothing family a table brings. Bodies: the locked shares for each gender as a whole, shared out by each race's own lean; clothes: the mix the finished cast has.
2. `new.py draft TABLE`: one line a person. The writer sees everybody in the table, the same job in the other eight races, and for whom the person is made.
3. `new.py review TABLE`: a side by side read against the whole table. `new.py cross man|woman`, then once more with `2`: all nine races, by job, by archetype, and all new ones together.
4. `new.py grade`: the grader of E-0762, who sees only nature, face and clothes: does the new one read as the personality it is for, and is the group better off? Under 3 of 4 is written again (`weak`).
5. `new.py check`: every count, over all tables. Then the page, then the designer. Only after the yes: the rows in full, then the art concepts, then the pictures.

## The pilot splashes (point 4000)

Four of the 328, drawn before the table is approved, on the designer's word: `pilot/lines.json` (their lines, locked: `new.py` never rewrites them). `python3 -B draw_pilot.py rows | splash | prompts`, then `./draw.sh ID` (Codex subscription). It writes the full rows, the moment and the prompt the way E-0758 `new10.py` and E-0707 did. Pictures: `raw/pics`; shown on the tab "Pilot splashes" of the page of E-0762 (`newtab.py`, `pilot()`). Haiku: no broken limb, no text, nobody childlike; the slender wolfkin woman came out fuller than slender and looks past the viewer. The designer: "looks fine" (point 4005); all four stay.

## Result

Running.

## Verdict

## Next
