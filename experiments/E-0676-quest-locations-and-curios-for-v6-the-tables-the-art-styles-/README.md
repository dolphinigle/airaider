---
id: E-0676
title: "Quest locations and curios for v6: the tables, the art styles and three sample places"
date: 2026-12-26
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which tables, which art styles and how many rooms and curios do v6's quest locations need, and does one row turn into a good picture?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim: "your next task is to design locations and curios. pls check the concept arts, then create a document first with what is the proposed tables, artstyles, etc, with 2-3 samples" / "put the concept arts there too".

**WHERE IT STANDS:** the proposal is with the designer (point 2654): https://claude.ai/artifact/HKJerZxoKLMWabwHxcFNET (slug `84207c3a-1d56-4dc3-828e-1b8d3cf58ec0`). Everything below is Claude's draft until they accept it. Asked: 8 rooms and 12 curios a place? New names for the 130 newer places, new rooms and curios for all 360? The two styles?

## Setup

- `places.py`: the three samples in the proposed tables (the necropolis; the pass stockade; the red kilns, today "The red potters' row"). `check.py`: each of the 13 gives covered, skills, lengths.
- `prompts.py`: a row -> its prompt (`-rN` room N, `-cN` its two curios before and after, `-pN` a person curio as a man and a woman). `draw.sh ID`: one picture on the Codex subscription.
- `stage.py`: cuts a sheet, stands the curio and three Shaded Mini G sprites (E-0608) in the room. `look.py`: Haiku looks. `build.py` -> `raw/page/`; `check.cjs`: three widths.

## The proposal

- **Read before writing it:** the variety review in [location-coverage.md](../../docs/design/location-coverage.md), place-art.md (principle 8: a location is a walk; one landmark; the lair the peak), E-0398's brief, the quest concept art (pts 1918 to 1959), "all curios will be rewritten" (pt 2119).
- **Kept:** all 360 places (E-0673's 34,226 quest texts stand on them), who lives where, land, weather, the 13 gives, two states a curio.
- **Places:** plain name, one plain sentence, one landmark of its own seen from every outdoor room, two signs of the holder in a few rooms only.
- **Rooms, 8:** six with their own two curios (one prize, one danger or help), one for fights, one for the boss. The longest quest is three fights and three curios, six rooms, so it always fits. When a danger's room is the prize's, another danger is dealt.
- **Curios, 12:** big and known at a glance, the skill obvious from the picture, one to three skills each with what the merc does, one of the poses the sprites have. People as a man and a woman (FT-034); objects once.
- **Numbers:** 2,880 rooms and 4,320 curios (today 4,364 and 4,571); 2,520 sheets of four; 5,400 pictures, about 12 hours at the relics' 460 an hour.
- **Styles:** rooms Clean Cel B, sky transparent; curios Shaded Mini G, transparent. A merc is nearly half the picture high (Haiku measured 45 to 51% on three accepted concepts; v5 had 40%).

## Result

15 pictures wanted, 19 drawn (57 to 78 s each, no refusal), 1 redrawn for size and 4 for faults.
- Sheets: no pixel on any cut line in six of six; every before and after read as the same thing; every person an adult, dressed, the same person twice.
- Stages: 7 to 8 of 10 for beauty from Haiku; every curio named rightly; nothing floats.
- Faults and what fixed them: a grave robber "asleep" drew a gravestone with a cross ("nothing else around"); the horn cut by the top edge twice ("whole, with clear sky above it"); fake letters on a sign ("every sign and board is blank").
- Three rooms of one place (the horn, twice; the kiln, twice; the dome, twice) carry the same landmark by words alone, not one design: how alike they look is for the designer to judge.

## Next

The designer's word. Then: names and landmarks for all 360, shown; rooms and curios, one writer an enemy's ten places, a second reader; ten places drawn as a pilot; the rest.
