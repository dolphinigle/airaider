---
id: E-0758
title: The sound system of v6: every kind of sound the content needs, and one burn for all weapons against one for each
date: 2026-12-30
status: running
type: lab
question: Which closed lists let every sound of the content be put together, and does an element need its own sound for each kind of blow?
verdict:
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (point 3918): is the list of weapons exhaustive, what are ALL the kinds of sound the content needs, and does a burning sword sound like a burning hammer? Then a whole system, "properly" designed and reviewed, because the code and the one Haiku pass stand on it.

## Setup

| File | What it does |
|---|---|
| `wish.py` | Haiku says freely what 1,382 things taken by chance should sound like (seed 58, 93 calls, $0.16) -> `raw/wish/` |
| `lists1.py`, `fit1.py` | the first lists, and Haiku choosing from them for 960 other things (seed 59, $0.13) -> `raw/fit/` |
| `lists.py`, `fit.py` | the lists as proposed, mended after two reviews; run `python3 -B fit.py fit2 60`: 680 more things -> `raw/fit2/`. `python3 lists.py` counts what must be recorded |
| `want.txt`, `fetch.py`, `look.py`, `demo.py` | the library recordings of the demo, their bursts, the mixes -> `raw/demo.json` |
| `system.md` | the system as proposed |
| `system.py` | the page's tab "The system"; E-0757 `page.py` builds the page |

The page, tabs Demo and The system: https://claude.ai/artifact/NPi2mm6FmUbRP1L5c5mNq5

## Result

- **The 18 weapon words are not exhaustive.** One in five free wishes for an attack found only a near word; "blunt" covers hammers, ladles, books, buckets, drums.
- **Combining beats a longer list:** the first 320 attacks used 103 different pairs of blow and material, out of 18 + 21 words.
- **"Other: ..." proves nothing.** Haiku wrote it for under 1% of the things even where the list was wrong. Only a reader who held the free wishes against the lists found the gaps (an Opus reader, 230 wishes: about nine in ten can be said).
- **What the two readers found, mended in `lists.py`:** a sword's metal would have clanged on skin; a wooden bow made arrows of wood; every act on every material would have been about 400 recordings; a curio had no voice; no sound of a try that fails (empty in 95 of 120, the texts have none); armour was lost under "flesh"; "pick" meant two things.
- **The second try, 680 things:** all seven shots with bow or crossbow land as metal, armour comes before skin, nothing left empty. Loose spellings ("plain" for "plain feet", 14 of 60) need a check in code.
- **The designer heard A and B (point 3920):** several fires, each shared by several blows. Now five for each element, and the demo plays 20 projectiles and spells made of the same layers (`demo.py`, page tab Demo).
- **Effects and ambience asked apart, 140 pictures of people** (`fit.py`, set picture, seed 61, `raw/fit3/`; 3 of 10 calls failed on the answer's form): no mix-up in the answers read; 12 had something sounding by itself beside the person (bees, a kettle, an ember).
- **To record:** about 550 sounds.

- **An act and a material for each picture was a poor answer** (the designer, point 3922): "throw, food" loses what is heard. `sounds.py` has 135 finished sounds by plain names, and `one2.py` asks for one of them: on four people every answer reads as the sound itself (cough drops: "crunching hard food"). Still open there: "work" is left silent too easily (syrup stirred: nothing), it sometimes answers for a picture nobody asked about, and `system.md` still has the old way for pictures and curios.

## Next

The designer: the magic and projectiles by ear; the lists as a whole; and that the full pass picks from these lists instead of wishing freely (point 3904), with its own word when none fits. Then sound.md is rewritten to it, and the pilot of about ten of each kind runs (B40).
