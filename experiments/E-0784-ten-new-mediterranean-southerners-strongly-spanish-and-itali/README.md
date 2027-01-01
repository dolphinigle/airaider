---
id: E-0784
title: Ten new Mediterranean Southerners, strongly Spanish and Italian: how the heritage feels
date: 2027-01-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does a Southern human drawn as plainly Spanish or Italian feel right to the designer?
verdict: yes, all ten are accepted and join the Southern table  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 points 4295, 4296: no new Polynesian looks; the designer wants ten new Mediterranean entries for the Southern table, at least one bara, to see how it feels. The finished cast has 143 Mediterranean people already (69 women, 74 men), mostly of harbour, olive, wine and stone trades; these ten lean on dance, carnival, bullring, volcano, serenade.

## Setup

`pilot/lines.json`: the ten plans, by Claude. `draw_new.py` (from E-0763 `draw_pilot.py`) writes the full rows, then pose and place, then the prompts; `run.sh` runs it all and draws on Codex (`draw.sh`); `look.py` is Haiku's look. Five women (voluptuous, slender, toned, curvy, mature), five men (two bara, hunk, slender, mature).

## Result

Ten splashes, `raw/pics`, 1 January 2027, on https://claude.ai/artifact/Kye5gpjYdusQ7N9wdJg7BV#mediterranean. Three drawn again (first tries in `raw/pics/old`): a church cross in the distance behind the dancer and the bullring swordsman, a doubtful third arm on the wine grower. Haiku passes all ten now.

*Learned:* a Spanish town in the open brings a church tower with a cross by itself. Close the place in (courtyard walls, arena stands), which says what to draw and needs no ban.

## Verdict

Accepted (D-1103 point 4299: "all good except: mail room").

## Next

The ten join the Southern table (rows in `pilot/rows.json`, splash lines in `pilot/splash.json`), then faces, sprite sheets, backgrounds and names as for E-0763. The prompts of the three drawn again were mended by hand: `draw_new.py prompts` would put the old words back.
