---
id: E-0635
title: v6 pose rules, idle and work: drafted from the concept art, tried on ten units
date: 2026-12-23
status: done
type: lab
question: Do pose rules taken from the concept art give idles and work pairs that read at a glance and fit the real sheet?
verdict: "Yes: approved by the designer after five rounds; middle-length lines, station only, adult silhouettes, work B the action finished."
decisions: [D-1103]
commit: 6800033e6
---

## Question

The v6 pose rules start from the concept art, not from v5 (D-1103 point 2118). The designer (point 2125): "lets go back to sprite design". Idle and work are on screen most, so they come first. A writer who cannot follow the rules, or pictures whose job does not read, would change them.

## Setup

- `rules.md`: the draft rules, read from the accepted concept art (the work sprite sheet and the quest curios). `poses.py write`: one Opus low call poses ten units from the E-0564 table (five races, seven trades, a fighter with a trade, a gladiator; six mercs, four thralls).
- `poses.py prompts`, `draw 5`: two units a sheet, five sheets on the Codex subscription, 1280 x 1008 asked. The work cells are 1.4 times the idle's width: the shape they would have in the real 14-frame sheet if angry, surprised and celebrate give up spare width (220, 220, 220, 310, 310 of 1280 instead of five times 250).
- Page: [Sprite poses: idle and work](https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A). Pictures in `/mnt/work/airaider-splash/pages/pose1/`.

## Result

- The first writing gave sparks, dust and a chain to a wall: two lines added to the rules, written again.
- First drawing: a Haiku reader found eight of the ten idles turned to the viewer, not right (the splashes, used as references, look at the viewer). The rule and the prompt now say it outright; all five sheets drawn again.
- Second drawing, two Haiku readers: every job reads (10 of 10), A and B differ clearly and the station keeps its place in all ten, same person and clothes, no extra or missing limbs. Six of ten idles look right; the smith, the cook, the alchemist and the gladiator still look at the viewer. Everything fits its cell.
- Small faults: the scribe's quill overlaps his beard; the gladiator's idle shows one hatchet clearly, not both.

### Round 2 (point 2129)

- The designer on round 1: guidelines, not force; idle from the person and the splash; weapon absent or put away; silhouettes stay; a fighter's work is a different job; try a backdrop. `rules.md` rewritten; the writer now also gets the splash pose and faces; round 1's rules, lines and prompts are in `round1/`.
- Twelve units (five combat mercs, one combat thrall, who got the job of laborer from the game's list), each work pair drawn twice from the same words: `sheet-Na` with the station only, `sheet-Nb` with one low piece of the workplace behind. Twelve sheets, 78 to 90 seconds each.
- Two Haiku readers: with the station only the person and the movement stand out more in all twelve; with the backdrop the job is easier to recognise in most. The trade already reads without it, except the wig seller for one reader. The backdrop keeps its place between A and B in eleven of twelve; the gladiator's woodpile grows.
- Faults: the archer's kimono opens in work B in both versions; the paladin's silhouettes move between A and B.
- *Claude's* view: station only. The fort's room pictures already show the workplace behind the worker, and a backdrop would double it.

### Round 3: no backdrop, lean prompts (point 2131)

- The prompt guide (prompts.md, art.md sections 3 and 5, unit-art.md section 6) held against round 2: pose lines of 24 to 30 words against the agreed 12 to 22; hands, elbows, fangs and gaze directed; the station said twice and the outfit again beside its splash; ban lists. All broken.
- Now: `rules.md` 569 to about 240 words, positive; the writer gives one plain sentence for the idle, one for the work, and the two ends in a few words; the look comes from the splash. The whole prompt for two units went from about 605 to about 410 words, of which the poses from about 160 to about 75.
- A zero-context Opus reader (D-1214) on the first lean writing: five of twelve work pairs were two different actions, not one movement that can loop. Fixed in the brief ("the same hands on the same thing", "b leads back to a"), written again: all twelve loop.

- Six sheets drawn, 64 to 91 seconds. A Haiku reader: every job reads; ten of twelve pairs are clearly two ends of one movement, two are weaker (the pit champion's scales, the dragonkin's saw); stations stay in place; no extra or missing limb seen (the dragonkin's arms could not be confirmed). Small drifts: the archer's robe opens more in work B, the butcher's haunch turns to slices.

### Round 4: middle length, adult silhouettes (point 2132)

- One full sentence of 12 to 20 words a picture, with the mood and one touch of their own; about 20 words of recognisable looks. First writing used similes and unseeable touches ("whispering its doom"); a line "every word is something the eye can see" removed most (two similes remain). Silhouettes: a fixed line per second person (grown adult, the worker's gender, full build, as tall as the worker).
- Six sheets, 62 to 94 seconds. Two Haiku readers on the eight silhouettes: all adult, all the right gender; one noted that the shield recruit is slim and squatting, the least certain of them. A third on the twelve rows: every job reads, all pairs are two ends of one movement (the wig seller's and the scribe's milder), no limb faults.
- Faults: a grey placeholder box left beside the archer's stool; the prompt line about the box is reworded, not drawn again yet. The butcher works with his giant war cleaver, not a kitchen one.
- Pictures of rounds 3 and 4 are tabs of the same artifact.

### Round 5: work B is the action finished (point 2133)

- The designer: the carpenter is weird (his pair ran backwards: saw driven down, then pulled out), and a grey block stands by the shortbow guardian. The brief now says the first work picture starts the action and the second is the same action finished. The writer wrote the work again for the two backward pairs only (carpenter: a wood plane from his belly to the plank's far end; pit champion: the pinch held high, then dropped in the pan); the other ten keep their words.
- The station box is out of the layout picture (rewording the prompt alone was never tested). Sheets 4 and 6 drawn again, 71 and 63 seconds; the other four sheets are round 4's, drawn with the old layout.
- Haiku check of the four redrawn characters: all four pairs read as the action finished, no grey block, nothing cut off, no limb faults, the recruit reads as a grown woman. Still open: the archer's robe is closed in work A and open in work B (every round so far).

## Verdict

Idle and work approved by the designer after round 5: "ok looks fine" (2026-12-23). The rules are `rules.md`, the prompts `poses.py`. The layout picture is shown on the artifact's Layout tab.

## Next

Rest, leisure and talk: E-0637. After the approval one line of the drawing prompt changed, for the archer's robe ("the clothes as open or as closed as in the splash"), and sheet 6 was drawn again with it; the result is in E-0637.
