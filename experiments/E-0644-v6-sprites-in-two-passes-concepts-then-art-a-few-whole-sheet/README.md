---
id: E-0644
title: v6 sprites in two passes: concepts, then art, a few whole sheets
date: 2026-12-24
status: running
type: lab
question: Do two passes (a few-word concept for each pose, then the sentence the painter draws from) give poses as good as the approved one-pass ones?
verdict:
decisions: [D-1103]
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

**The overspec check** (the designer: "ok looks good. pls do checks that the prompts arent overspeccing"). They were:

- The writer filled the 20-word ceiling: 88% of the sentences at 19 words or more, and it listed limbs ("knees together", "both hands", "mouth open") although told the painter works them out: 2.6 body parts a sentence, 2.0 in the approved twelve.
- `art-lean.md`: "Then stop", a part of the body only when the idea is about it, 8 to 16 words, most about 12. The same concepts came back at the lengths printed by the check below.
- Drawn on three characters: **A** (`lean1-`) lean sentences; **B** (`lean2-`) also the fixed text without its repeats (753 to 586 words for the brawler). Haiku against the concepts, pictures whose idea does not show: before 6, A 3, B 4 (two of B's are only that the prisoner is a silhouette, which is asked for). The walk changes legs on all nine.
- The cells' sides are still touched, the dragonkin's wings most. Not a matter of words.
- One sheet (`lean1-` brawler) was refused once as violence and drawn on a second try with the same words.
- **Claude's pick: B.** Page tab "Leaner words". The designer's look is awaited.

## Next

The pilot of 10 to 20 mercenaries (the designer asks after the compact). Use `concept.md`, `art-lean.md` and the trimmed fixed text (`CUTS` in `two.py`, the `lean2-` prompts); put the new ids in `UNITS`, fighters in `WORK` with their building (pt 2183), and keep these six files under another name first (`concept.json`, `art.json`, `art-lean.json`). Leave out characters in `/mnt/work/airaider-bulge/pics` that folder 3 still redraws. Winged characters a little smaller on the layout: proposed, not tried.
