---
id: E-0629
title: Catkin men, each given the cat that suits him
date: 2026-12-23
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the catkin men move to the approved mix of cats with every cat fitting the man, not picked at random?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The catkin men's mix is approved (D-1103 point 2092). The designer on how to get there: "i think you should not pick them randomly. instead, have an agent asked to change and make sure the species "make sense" too for the descriptions. e.g., warriors probably want the cooler ones".

## Setup

- `men.txt`: all 304 men, one a line (job, archetype, story, build, clothes, the cat he was, drawn or not). One Opus agent reads them side by side and casts every cat: `cast.json` {id: cat, coat, why}. Code only counts.
- `recast.py count|write|check|save`: Opus low writes the new cat into the table line and the splash line of the men who change; everything else about them stays.
- E-0620 `write.py`: the prompt said "a furry anthro cat" of every catkin man; it now names his own cat from `cast.json`.
- Then about ten drawn for the designer, before the rest. The large-bulge men belong to the folder 3 session (E-0627), which redraws its own.

## Result

- **Cast (168 of 304 men change, 136 stay):** orange tiger 58, lion 58, white tiger 43, black panther 34, other tigers 32, snow leopard 31, house cat 24, leopard or jaguar 15, lynx, puma or cheetah 9. No job has one cat three times. Fighters: two house cats of 114 (a baker with two swords, a juggling clown). *Claude* changed one of the agent's choices: draconic-2, a black panther in a black suit, is a white tiger.
- **Written:** 168 table rows and splash lines; no old cat left in any line (a lynx spirit and a leopard-print pair of trunks are meant), no name twice. The prompt names the cat for every man.
- **Redraws:** 92 of the 168 had a picture, 59 in E-0626 and 33 large-bulge men in E-0627 (`cast.json` with `drawn.json`). Fit came before saving pictures, so ten more than the 82 first said.
- Ten samples are drawn first; the men stay in `paused.txt` until the designer has looked.
