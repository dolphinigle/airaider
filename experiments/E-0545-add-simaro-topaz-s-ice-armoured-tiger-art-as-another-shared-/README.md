---
id: E-0545
title: Add Simaro Topaz's ice-armoured tiger art as another shared look
date: 2026-12-16
status: done
type: playtest
question: Can Simaro's newest art join the catfolk male frost mage looks with the exact files and concept kept?
verdict: Added as a seventh frost mage look for catfolk men, files unchanged, concept in both inspiration tables; the steps are now one tool.
decisions: [D-1103]
commit: 703a684c5
---

## Question

The designer, verbatim: "simaro topaz art", right after Blidger's (E-0544): the same "add" (D-1103 points 1369, 1625).

## Setup

Source: the newest of his five sets, `m53-mxqbhsr6` (sprites started 2026-12-16 23:00). The steps of E-0544 `promote.py` are now a tool, `v6/tools/merc-looks/add_played.py` (a merc with a fighting style), with `check-played.mjs` for the browser check:

`python3 v6/tools/merc-looks/add_played.py m53-mxqbhsr6 E-0545 --name "Simaro Topaz" --archetypes "silent protector,laid-back" --group Steady --clothing armored --subtype "sleeveless conjured ice plate"`, then `node scripts/even-looks.mjs` in v5/. No picture, text or vision calls.

## Result

- `catkin-man/frost-magic-7`, 190 cm, a fully painted splash. Files byte-identical; sources in raw/. Assets commit `13874b5a0`.
- For his own archetypes, silent protector and laid-back, plus its even share: 20 archetypes, the other six pictures 20 or 21. Only the catfolk male Frost group changed.
- The source's check flag stays recorded: the walk, windup and attack frames touch their edge. No frame was looked at for this.
- The 27 shared-look and dealing tests pass, and the browser check shows the look for both archetypes with all 19 pictures. Typecheck and the full suite were not run (data and tool files only).

## Verdict

The ice-armoured tiger is another shared option; the six earlier ones are kept.
