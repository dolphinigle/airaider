---
id: E-0638
title: v6 pose rules, sad, angry, surprised and celebrate
date: 2026-12-23
status: done
type: lab
question: Do short guidelines for sad, angry, surprised and celebrate give pictures that read at a glance, each in the person's own way?
verdict: The four feelings approved on the fourth drawing; the whole body acts the feeling, from a dealt pool of researched ideas; my own fixed rules had made them all alike
decisions: [D-1103]
commit:
---

## Question

Idle, work, rest, leisure and talk are approved (E-0635, E-0637). The same method for the four feelings. A surprised that reads as only a hit or only a shock, a sad that looks like rest, or feelings that look alike across people would change the guidelines.

## Setup

- `rules.md`, from points 2045, 2054, 2055 and 2121: sad stands; angry at a glance in their own way; surprised is one picture for a blow and a shock, clothes torn, safe for work; celebrate is any joy.
- `poses.py write`: one Opus low call for the same twelve units; `torn` says what tears. `draw 6`: two units a sheet, four cells a row, 1216 x 1008, Codex subscription.

## Result

- **Writing.** First (`draft1/`): the reason was in the picture (a burnt fritter, a snapped blade), three sads knelt or sat, nearly everyone dropped something when surprised. The brief: the feeling without its reason, sad stands, what they carry stays with them.
- **Surprised took three drawings.** Haiku readers who saw no words: "flung back, arms wide" read as startled in 12 of 12 and struck in none; "the body bends around a blow, one arm comes in" still startled; with **one eye squeezed shut** and "struck by a blow and surprised, still holding what they carry" seven of twelve read as struck or both, three as startled, two as bracing. The arms coming in also ended most of the trouble with the narrow cell. Tears: "two or three big pieces that show from far away" show on 12 of 12 (before, 7 of 12); chest and hips covered.
- **Sad, angry, celebrate** read at a glance; no limb faults, no comic marks.
- **Widths** (`page/edge.py`): sad has room to spare; angry and celebrate still touch a side now and then, with the figure 7% smaller (placeholder 1.4) and weapons upright. To settle on the full sheet: sad can give width, or the figures get a little smaller.
- Artifact, first tab: [Sprite poses](https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A).

**Fourth drawing, from the pose research (E-0639).** The designer on the third: "the poses are kinda boring. i think you want to do the research again, live a hero, fire emblem heroes, etc for inspiration about what poses we can use for all the expressions". The brief (`rules.md`) no longer says that sad stands or that the weapon stays in the hands; it asks for the whole body to act the feeling, a silhouette that tells it, the full range from loud to quiet, and one idea a picture. The writer is dealt 30 of the 60 ideas for each feeling. Three lines changed by hand (two leaned on underwear or slipping trousers, one gave the reason away). Haiku, blind: feelings read right, no limb faults; torn clothes on 12 of 12, small on two; ten of twelve read as hit or shocked, the hatchet fighter and the paladin as fighting on, which is Fire Emblem's commonest damage pose. The third drawing's brief is in `draft4/`.

## Verdict

Approved (point 2158): "yes so so so much better". Rules in `docs/design/unit-art.md` section 8. Left for the full sheet: angry, celebrate and surprised now use the whole cell and touch its sides now and then; widths to settle there.
