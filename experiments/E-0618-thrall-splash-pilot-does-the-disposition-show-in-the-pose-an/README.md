---
id: E-0618
title: "Thrall splash pilot: does the disposition show in the pose and face"
date: 2026-12-22
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: With the merc splash method and the disposition leading, does a player read each thrall's disposition from the pose and the face?
verdict: Fine as drawn. The designer: "looks fine"; showing the disposition is not a strict need, the writer's freedom is best (pt 2003).
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 1954: a thrall's disposition must show in the face and pose; how is open. Point 1992: pilot it now. If the pictures of different dispositions look like one another, the brief changes before any thrall table is written.

## Setup

1. `pick.py`: one thrall for each of the 28 dispositions in the E-0564 table, at random; no archetype twice, no job twice before all are used. Large-bulge men and looks drawn before are left out. The 16 to draw: the 12 dispositions with the biggest shares and four captivity ones; 8 men, 8 women, 16 tables, all nine races. -> `pick.json`
2. `thrall.py write`: one Opus low call plans all 28 side by side. The merc brief (E-0613, E-0614) with a thrall part (Claude's, for the designer to judge): the disposition leads, in the body first and then the face; the viewer is the one who runs the hold, and how a thrall meets that look is the disposition; close dispositions told apart; Defiant angry in action with the work tool, never straining at a wall chain (D-0908 to D-0910); restraints worn as the table gives them. No mix is given: the writer chooses each kind and pose freely (pt 1983). `dispositions.json`: the game's own words for each. -> `lines.json`
3. `thrall.py prompts`, `draw.sh`: E-0564 `lean()` with the cutout wording (pt 1988), the Codex subscription, one try each.
4. A blind test on the words: a cheap model reads each pose, place and faces without the disposition and names it from the list of 28.

## Result

**The words.** 28 of 28 in one call (115 s): 13 attitudes, 8 quiet, 7 big movements; 9 low; 22 at the viewer. Far calmer than the mercs' 52/39/9, chosen freely: the weary, meek and broken do not leap. By hand: the Defiant elf's wrists are locked in a stock, so "brandishing the roster board" became "clenched in one locked hand". Poses in the merc chart that read as flirting were taken out of the ideas.

**The blind test** (`blind.json`). A Haiku that read only pose, place and faces named 22 of 28 dispositions on its first reading, 25 once each could be used only once. The six first misses are neighbours: Willing (read as Cheerful survivor), Unruffled (Charmer), Masochistic (Earnest worker), Docile (Enduring), Enduring (Cold), Blind loyalty (Perfectly trained). This tests the words, not the pictures.

**The pictures.** 16 drawn. The first try (`prompts-1/`, `raw/pics/`), with point 1988's last line, had clear faces but the scene shrunk inside a clear frame of 1 to 28 px. With both halves said in the last line (pt 1997), all 16 redraws and two mercs of E-0614 have the scene to every edge (`frame.py`) and clear space behind every face (`alpha.py`). No vision read. The nine merc redraws of E-0614 (`raw/picsb`) keep that thin frame; they are samples, and the full run draws them with the new line.

**The designer: "looks fine. \"telling disposition from picture\" isnt a strict necessity ... igving them freedom is best" (pt 2003).** The brief's "the disposition leads" part goes; next is E-0619.
