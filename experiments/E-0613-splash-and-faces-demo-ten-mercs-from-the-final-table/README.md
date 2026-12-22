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

Running.
