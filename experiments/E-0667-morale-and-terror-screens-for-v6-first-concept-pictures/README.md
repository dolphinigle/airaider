---
id: E-0667
title: Morale and Terror screens for v6: first concept pictures
date: 2026-12-25
status: running
type: lab
question: What do the Morale and the Terror screen look like in v6, readable at a glance with fifty people?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103): "background drawing dont bother its another session. ok do morale and terror. as usual start with initial concept arts".

## Setup

**What v5's two screens carry** (`screens/Needs.tsx`; points 1082, 1087, 1291, 1392, 1405, 1418, 1491, 1529):
- *The company:* average Morale now and after this week; where it comes from, one part a need, then traits, relics, moods, penalties (a need unmet, Prestige short).
- *Each need* (Food, Drink, Hygiene, Clothing, Medicine, Entertainment, Quarters) with its building; each item on, partly, off or still to come, its goods and what it gives; who draws a good (everyone, nobody, custom) and its spending level.
- *Each merc:* Morale now and after, what the next two levels need; first of all the ones whose XP is full and whose Morale is short.
- *Terror:* the same for thralls with three needs (Food, Discipline, Wellbeing), and Control against the thralls' Defiance: short, every thrall's Terror falls by that share.
- v6 (point 1784): Control comes from three places: the Torture Room, the Whipping Yard, the Guard Post.

**The example** (`facts.py`, sums asserted): 20 mercs at Lv 6 to 12 in a T3 fort, Morale 50 to 52, four held back; 14 thralls at Lv 5 to 8, Terror 35 to 33, Control 51 against Defiance 64 (a fifth lost, -8), three held back. Level needs and Defiance are v5's tables, the goods v5's item lists, +2 an item for a merc and +3 for a thrall (v5: +2 and +3.3).

`compose.py` writes the prompts and `jobs.txt`; `api.py` draws (GPT Image 2.6 Sunburst High); `page.py` builds `raw/page`.

## Result

**Round 1,** six pictures. Morale: `r1-a` the seven needs as seven rooms of the fort; `r1-b` a stair of levels, everybody on their step; `r1-c` the unit page's light paper with a woodcut; `r1-d` the company in the hall, their mood on their faces. Terror: `r1-e` rooms, Control against Defiance as a chain; `r1-f` paper, with a tug of war.
Page: https://claude.ai/artifact/JxHrWgfgreqRKdfMoDPQmd (slug `9163a6a8-0af3-47ac-af5e-2d0a718d8b48`, version `1798208431-0f0d`). First try, $0.50. Waiting for the designer's pick.

Haiku: every number, name, good and padlock right in all six. Marks: A 6 (small plates, busy), B 8, C 8, D 5 (crowded); Terror rooms 7, Terror paper 8.
- **To mend on the picked one:** "-8" beside 51 against 64 reads as a wrong subtraction; the rule is a share, so show 80%. In C the Morale gauge runs past the tick at 12 a little too far, and one "+2" is yellow. In D two bubbles hang over the wrong people (Claude's prompt described Ilyra and Renji wrongly), invented "+2" to "+4" chips stand over the heads, and three small figures look young.
