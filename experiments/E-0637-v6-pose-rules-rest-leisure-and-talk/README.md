---
id: E-0637
title: v6 pose rules, rest, leisure and talk
date: 2026-12-23
status: done
type: lab
question: Do short guidelines for rest, leisure and talk give pictures that read at a glance and fit every place they play in?
verdict: "Yes: approved by the designer; rest uses what they carry or find on the road and needs the widest cell, an Effects line keeps comic marks out."
decisions: [D-1103]
commit: 2bc5f7918
---

## Question

Idle and work are approved (E-0635). The same method for the next three. A rest that needs a bed or a fire drawn, a leisure that does not read, or a talk that needs a second person would change the guidelines.

## Setup

- `rules.md`: rest suits a campfire, a bed, the infirmary and a cell, so only small things of their own; leisure is their own pleasure, played in the tavern and the mess; talk is one person mid-sentence (D-1103 point 2121; the concept art).
- `poses.py write`: one Opus low call for E-0635's twelve units, one sentence of 12 to 20 words a picture. `draw 6`: two units a sheet, 1024 x 1008, cells as wide as the real sheet's, Codex subscription. The clothes line is new ("as open or as closed as in the splash"), for the archer's robe.

## Result

- First writing (`draft1/`): sentences fit their people, but the smith lay flat (wider than her cell) and all twelve sat for leisure. Two places of the brief changed ("sitting, propped up or curled up", "on their feet or sitting, whichever is more like them"); second writing: nobody flat, five of twelve sit for leisure and the other seven lines do not say sitting.
- Four drawings of the sheets, 62 to 96 seconds a sheet. What each showed:
  1. **Comic marks nobody asked for** on nearly every sheet: sleep Zs, yellow speech dashes, sparkles, steam (`page/loose.py` lists free-floating pieces: about 45). "The space around the heads is plain magenta" did not remove them (sheet 4 had them again); the tested Effects line of E-0462, short and naming these marks, did (3 pieces left: a wood shaving, and the elementalist's own flame twice).
  2. **The archer's shirt**: "open white wrap shirt" and "as open or as closed as in the splash" were read both ways; the splash's own words ("open to the waist over his bare chest") hold: open wherever the chest shows, covered by bow, arm or tail elsewhere (Haiku, six pictures). So `who` says how the garment is worn.
  3. **A resting body is wider than a standing one**: in equal cells five of twelve rests ran into the side (`page/edge.py`). The rest cell is now the widest: 340, leisure 238, talk 270 of the real sheet's 1280, the figure the same size; idle and sad would have 432 left between them. The layout picture alone was ignored on five of six sheets (equal thirds drawn); with the sentence "the left cell is the widest ... keep the cyan lines exactly where the layout has them" two of three sheets had the lines exactly there and the third part way.
  4. Sheets 1, 4 and 5 are drawn with that sentence, 2, 3 and 6 without it. Left: the overseer's leisure touches the left side for about 30 pixels, the butcher slightly.
- Artifact, tab "Rest, leisure, talk": [Sprite poses](https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A).

- The designer (point 2138): the smith against an anvil block is not realistic on a quest or in her room; the rest are fine. The brief now allows only what they carry on the road and asks how the person would really sit or sleep. Only the smith's rest was written and drawn again (asleep under her cape, hugging her hammer); all other pictures are unchanged.

## Verdict

Approved by the designer (point 2141: "otherwise its pretty good"). Rest may also use what they would find on the way, such as a stump; the brief says so now, the twelve pictures stay. Next: E-0638, the four feelings.
