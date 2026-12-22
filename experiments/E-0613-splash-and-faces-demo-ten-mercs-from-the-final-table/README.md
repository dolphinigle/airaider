---
id: E-0613
title: Splash and faces demo, ten mercs from the final table
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do splashes written to the agreed mix (50% big movement, 40% attitude, 10% quiet), one short pose sentence each, please the designer on ten mercs of the final table?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The key decisions for the merc splash are made (D-1103 points 1953, 1954, 1958, 1966). The designer: "i think you should demo this. create 10 merc splashes with this distribution from the table. then ill see if its fine in the artifact". If they are fine, the method goes to a whole table; if not, the rule they miss changes first. Mercs only: how thralls show their disposition gets its own pilot.

## Setup

1. `pick.py`: ten mercs at random (seed 20261222): ten different tables covering all nine races, five men and five women, six fighters and four workers, no archetype twice. Large-bulge men left out, as in E-0564's samples. -> `pick.json`
2. `splash.py write`: one Opus low call reads all ten and plans them side by side. It chooses who gets which kind of pose from the mix, starting from the person; the E-0213 pose chart's 57 splash ideas are there to show the range. Per person: plan, kind, one pose sentence (12 to 22 words: what they are doing, the expression, where they look), a plain place, the outfit, kit and look in short, four faces. -> `lines.json`
3. The prompt is put together by E-0564's `lean()`: the square picture, the four faces turned 15 degrees, Clean Cel B. "Dynamic action shot:" opens only the big movements. -> `prompts/`
4. `draw.sh`: the Codex subscription, one try each. No vision read (point 1954).

Page: the "Splash" tab of claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM (built by E-0564 `build_armour.py`).

## Result

**The words.** The writer chose 5 big movements, 4 attitudes and 1 quiet; 2 of 10 in a low pose, 7 of 10 looking at the viewer. The moments came from the person: the net-launcher inventor knocked over by her own shot, the arms trader thrusting out a sword while looking away, the bear handler with the bear asleep on his lap. Prompts are 341 to 396 words with the faces and the fixed blocks.

**The pictures.** 10 of 10 drawn on the first try, 83 to 200 seconds each. By code only: 1254 px square, the painted scene solid (alpha 220 or more everywhere); two of ten (the dragonkin and the elf) have a pale, half-clear background behind the faces where it should be fully clear. No vision read, so nobody but the designer has looked at them.

**Draw script fault, fixed:** parallel `draw.sh` calls rewrote one shared helper file, so one picture was never asked for.

## Round 2

The designer (pt 1971): attitude and quiet are good; none of the five big movements showed work. True: four were fighters, and the one worker leapt over a wave.

- `pick2.py` -> `pick2.json`: five new movements, three of them workers at trades with a big movement in them (one a smith), two fighters, plus one bara man (bulge none) for the attitude group.
- `splash.py write 2` -> `lines2.json`: the writer's system text now says a worker in big movement does the trade itself. The first try still had the bath-salt maker "leap for joy"; "never leaping, cheering or posing with the goods" was added and all six written again. Five movements, one attitude, one low pose, four of six at the viewer.
- Page: the "Splash" tab, new five on top, the first five at the bottom.

All six drawn on the first try, 87 to 194 seconds; scenes solid, the background behind the faces clear (code check only, no vision read). Waiting for the designer's look.

**Faces to the viewer (pt 1973).** The designer wants most of them facing the viewer, naming the smith and the cook. Their pose sentence now ends "face turned to the viewer, eyes on the viewer", nothing else changed, and both are redrawn (the earlier pictures: `raw/pics/round2/`). The writer's text asks for about nine in ten, at work too.
