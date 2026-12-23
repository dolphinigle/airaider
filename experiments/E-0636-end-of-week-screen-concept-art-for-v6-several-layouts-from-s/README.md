---
id: E-0636
title: End-of-week screen concept art for v6: several layouts from scratch
date: 2026-12-23
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which end-of-week screen, designed from scratch, tells the player what matters about the week and nothing else?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2130): v5's end-of-week screen is bad, much of its information is not useful, design several options from scratch. A layout the designer picks, and a short list of what it shows, settles it.

## Setup

What a week can produce is read from v5 (`v5/src/engine/types/core.ts` WeekReport, `week/topics.ts`); its layout is not used. The screen sits between the quest's reward screen and the next week's paper (ui-ai.md, "The weekly path"), so it repeats neither. A survey of how other games end a turn (`research-week-end.md`), then one picture an option on the Codex sub (E-0633's `draw.sh`), drawn over the accepted fort and rarity finals, read by Haiku, shown on a new tab of the Quest concept art page.

## Result

**Survey** (`research-week-end.md`, an Opus web survey of 25 games; most screen layouts are from the agent's memory and marked so): what earns a place is a named person changed, something fixable next week, Prestige nearing its prize, one rare event, net gold; not every good, skill XP, output per building or averages. One view that fills itself in over 2 to 3 seconds, no pages to click.

### Round 1: five designs, one week's facts

`make-r1.py` (a zero-context Opus reader's 13 points fixed first), `draw-r1.sh`, `page-r1.py`; page tab "End of week, round 1"; `samples/`. **R1A** night over the fort, the news in the rooms; **R1B** the evening in the Mess Hall; **R1C** the company's cards, the changed ones risen; **R1D** the star of the week; **R1E** a strip of four painted moments. The same facts in all: four level-ups, one held back by Morale, one hurt, one newcomer, a faction gift, gold, Prestige toward the next prize, two goods about to run out, two or three lines. Claude's cut of v5's list, told to the designer in chat, no ruling yet.

A Haiku check: every word and number right in all five, all seven people by their own facts, all adults who can be made out. Trouble is easy to miss in A, B and E (one red mark); D's red-edged row reads best; A's top-centre shield may hold crossed swords.

### Round 2: nothing the paper already tells (pt 2134)

The designer: "pls read the newspaper first. this should not overlap (too much) with it". The paper's small news (E-0553 `small.py`) already tells who joined, gifts, ties, buildings, the hurt and healed and the quest; its PLAIN list leaves out ordinary level-ups, gold, Morale and things to fix. So the newcomer, the gift and the injury went, with **B** (too near the paper's moment of the week, sprites in a room) and **E** (too near its story pictures). `make-r2.py`, `draw-r2.sh`, `page-r2.py`: **R2F** the ones who grew, a splash panel each; **R2F1** the same in a quiet week, one level-up; **R2C** the company's cards cut down; **R2A** night over the fort cut down; **R2G** pay day. No zero-context reader this round.

Haiku: every quoted word right (G has an extra "Pay Day" title), all adults; A's glow and amber notes came out weak; the "to fix" list is small in F, C and G. The designer: "none of them feels informative?" (pt 2135). The content goes to the designer as a list before round 3 is drawn.

## Verdict

## Next
