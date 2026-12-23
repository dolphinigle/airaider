---
id: E-0644
title: v6 sprites in two passes: concepts, then art, a few whole sheets
date: 2026-12-24
status: running
type: lab
question: Do two passes (a few-word concept for each pose, then the sentence the painter draws from) give poses as good as the approved one-pass ones?
verdict:
decisions: []
commit:
---

## Question

Point 2179 asks for two passes. The twelve approved characters (E-0640) were written in one. If the two-pass sheets look duller or odder than those, one pass stays.

## Setup

Six new characters, four mercenaries and two thralls (`UNITS` in `two.py`); two fighters work where point 2183 puts them (Pillory Hall, Watchtower).

- `concept.md`: pass 1, ten concepts of 3 to 8 words, with ideas dealt from E-0639's pools. `sent-concept.txt` is the whole message.
- `art.md`: pass 2, twelve sentences of 12 to 20 words, and who, torn, other, carry, swing, grip. `sent-art.txt`.
- Opus low, one call a pass for all six (36 s and 102 s). Walk lines are the settled wording (point 2190).
- `python3 -B two.py concept | art | prompts | draw 6`; the picture work folder is `/mnt/work/airaider-splash/pages/pose5` (`cut.py`, `page16.py`).

## Result

The designer's look is awaited: artifact "Sprite poses" (AtwfpcjwkNTqdPjmhq4p8A), tabs "The plan" and "Six new samples".

- **All six sheets came on the first try** (74 to 85 s each, six at once). Haiku against the written lines: every picture shows its line, no extra limbs, the weapon stays in its hand, and the walk changes legs on six of six.
- **Fault: figures touch the side of their cell.** The dragonkin's vast wings do it in most pictures; the elf's ear trumpet (angry) and the brawler's sword tip (wind-up) are clipped. Six new characters show it more than the twelve did.
- The dragonkin's sheet came with a cyan frame round the outside; `page/cut.py` now drops the outer 6 pixels.
- **Walk joins both passes** (the designer: "need walk too"). Pass 1 has an eleventh concept, `walk`: what they carry and in which hand, or what free hands do. Pass 2 puts it into the settled wording of the two steps. For these six the walk concept is the carry line pass 2 had written, copied back, so the sheets still match.
