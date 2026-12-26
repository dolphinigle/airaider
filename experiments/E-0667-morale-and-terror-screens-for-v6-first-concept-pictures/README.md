---
id: E-0667
title: Morale and Terror screens for v6: first concept pictures
date: 2026-12-25
status: done
type: lab
question: What do the Morale and the Terror screen look like in v6, readable at a glance with fifty people?
verdict: On light paper, every good of every need by tier with the locked ones behind an eye button, who is held back first at the right; accepted as concept art. # one line, filled in when done: the answer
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

**Verdict on round 1 (point 2495): C, on paper,** with every good and the locked ones.

**Round 2: working screens on paper** (`mock/play/mood.html`, hashes `#morale`, `#morale-late`, `#morale-start`, `#terror`, `#terror-late`, `#terror-start`). Same page, version `1798209443-e9fa` (`page2.py`).
- **Every item of v5's needs** (`items.mts`: 10 a need for mercs, 7 for Rooms, 14 for a thrall's need), in columns by tier under the tiers' colours. States: on, some (amber, "10/20"), off (crossed circle), out of stock (red stripes, 0), locked (pale, dashed, padlock). A need without its building shows a padlock on the building.
- **The eye button** hides what is locked, the plates grow; its number is how many are locked.
- **A press on a good:** its v6 name, building, tier, stock, what it gives; everyone, nobody, or face by face, and what newcomers get (v5's access modes). Locked: go to the building, or build it. All numbers follow at once.
- **Right:** who is held back first, with the bar and what is missing (turns green when a change is enough), then everybody by level.
- **Terror:** Control against Defiance as a printed tug of war (`prompts/band.txt`) with the three guard places, the share as a bar in percent.
- *Claude's:* +2 an item for a merc, +3 for a thrall (v5 +2, +3.3); the company's numbers follow from the goods; v5's spending level of a good is left out (v6: the building's gold level); the drawings (`compose2.py`): a tavern evening, a prison yard, at 20% strength.
- **Checks:** `mock/look.cjs` (six companies, shown and hidden: nothing sticks out or touches; the numbers move), `mock/contrast.cjs` (worst 4.6 to 1, on the small level numbers). Haiku: 7 to 8 of 10; on and out looked alike on Terror (now striped), the popup covered the people (now it opens to the left).

**Round 3: carved woodcuts behind both** (point 2526: "excellent ... the background image should be woodchip style"): Morale has E-0669's tavern (`dr-w-mood.png`), Terror a prison yard (`prompts/w-yard.txt`, `raw/pics/w-yard.png`, $0.044), in place of the two line drawings; nothing else changed. Checks run again: nothing sticks out or touches, contrast at worst 4.6 to 1. Page version `1798214579-a3ea`.

**Round 4: plain paper under the goods** (points 2537, 2544): they show greyed-out ones, so the woodcut stands behind the top row only (`prompts/w-tavern2.txt`, `w-yard2.txt`, two rows a sheet set end to end; brown, 17%). The other place is the empty space under the people when the company is small (point 2548: borders or empty spaces only); `mock/empty.cjs` finds it touching no good, need or person in all twelve views. The held-back people are horizontal cards, so each row has its wood carving (point 2545). Nothing sticks out in all twelve views; contrast at worst 6.2 to 1.

**Round 5: drawn from the working screens** (point 2552, "looks good. draw concept art them"; `mock/refs.cjs`, `prompts/r2-*.txt`, `jobs6.txt`, $0.19): `r2-morale`, `r2-terror`, every row, good and number where the working screen has it. Haiku: all numbers, names, goods and padlocks as in the working screens, woodcuts only at the top and bottom right, 8 of 10 each. On the page's first tab, version `1798215132-d5d4`. **Accepted (point 2555)** and saved as `screens/mood-1-morale.jpg`, `mood-2-terror.jpg`.

**All concept art on one page** (`allart.py`; `numbers.json` keeps each picture's number for good, `paper.json` says which have paper): https://claude.ai/artifact/TMR6JUZEBENpSXS2tiygnA (slug `d56753d1-5ede-41e1-8d94-5ef395ad72a7`, version `1798209457-deb5`). Pictures drawn before the figures' style was settled, or replaced since, are on its Older tab: the Sky Isles, the first whole forts, the first rooms and the Hold's details.

**Round 6, room for tiers V and VI** (point 2638): `mood.html#morale-5`, `#morale-6`, `#terror-5`, `#terror-6`; `morale-late` and `terror-late` (all at IV) now show V too. The column V comes with the first building at IV, VI with the first at V; the first try narrowed the people at the right; since point 2639 they keep their width and Morale's goods stand in two rows a need from V on, flat, picture and number side by side, 130 x 55 px with five tiers, 111 x 55 with six (Terror 94 px in two rows, as always). The goods in V and VI are stand-ins (the need's own tier 4 goods), two a need: none are designed. `look.cjs` clean in all ten. **Accepted (point 2650).** Page: the tab "Tiers V and VI"; Haiku: the needs stay apart, everything readable, 7 to 7.5 of 10 against 8 for four tiers.

## Verdict

Accepted (point 2555): the working screens and the two pictures drawn from them. **Lesson:** settle the screen as a working one with all the real content first, then have it painted from its screenshot with every number and state spelled out: both came right at the first try ($0.19), while the free first pictures left out most of the goods.
