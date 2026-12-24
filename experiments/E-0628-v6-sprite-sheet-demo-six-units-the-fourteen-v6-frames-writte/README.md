---
id: E-0628
title: v6 sprite sheet demo: six units, the fourteen v6 frames written by an Opus writer and drawn from their splashes
date: 2026-12-23
status: abandoned
type: lab
question: Does one Opus low writer, given each unit's table row and splash line, write fourteen v6 sprite poses that draw into good Shaded Mini G sheets from the unit's splash?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-23, while the splashes draw (E-0626, E-0627): "can we start designing how we want to draw the sprites?" Settled already (unit-art.md section 8): the fourteen v6 frames (idle, sad, leisure, rest, talk | angry, surprised, celebrate, work A, work B | walk A, walk B, wind-up, attack), Shaded Mini G, the E-0206 pose rules, the splash as the reference picture, the work props of the trade's building (D-1276), no bulge words in the sheet. Open: who writes the fourteen poses for 5,482 looks and how, and the sad pose (no rule yet). This demo is the first v6 sheet ever drawn, the way E-0613 was for the splash.

## Setup

- `sheet.py write`: one Opus low call (the E-0564 writer, `P.ask`) for six units; the brief is `SYSTEM` in `sheet.py`, a short form of E-0206 `pose-writer-rules.md` with the v6 frames. Input per unit: the table row (name, twist, personality, expression, body, job, work) and its splash line (look, out without bulge words, restraints, kit). Output: `who` (the identity line), `props` (work props), and the twelve written frames (walk A and B stay stock). `poses.json`.
- **Sad, a draft rule of mine:** standing, shoulders and head down, eyes down, in the person's own way; the weapon hangs low or is planted; never seated, so it reads apart from rest (section 8's note).
- `sheet.py prompts`: E-0608's `orcG.txt` sheet prompt with the v6 frame names and the writer's lines; input 1 the E-0608 template, input 2 the unit's splash cut at its cyan line (`raw/inputs/`).
- `sheet.py draw 2`: the Codex subscription, 2 at once beside E-0626 and E-0627.
- The six: wolfkin-man/two-handed-heavy-2 (maul berserker, merc fighter), elf-woman/mining-1 (miner, merc worker), dragonkin-man/bow-1 (archer), easterner-woman/dual-wield-2 (twin sabres), catkin-woman/thrall-magic-2 (combat thrall in collar, cuffs and fetters), orc-man/thrall-cooking-1 (cook thrall, iron collar).
- No zero-context reader before drawing (a demo to show the designer; the bulk run gets one).

## Result

All six drawn (76 to 83 s each, 1413 × 1113). E-0608's game cutter (`cut.sh`, v5 `cut.py`, no vision) finds 14 of 14 frames on all six; flags only the outer cyan border (known from E-0586/E-0608 sheets) and, on the wolfkin, a stray row line. Page for the designer: [v6 sprite sheets: demo](https://claude.ai/artifact/2pv8Noqh4QiTAEQjyAMLom) (slug `0ec9d62d-97fd-4ba0-847e-32afb437cef4`; `page.py`): each sheet beside its splash, the writer's lines folded under it.
- The writer: one call, all six valid at once. Thralls name every restraint piece in every line (the catkin's 12 lines all open with the same restraint clause). The fighters' work frames come from the row's `work` (the wolfkin breaks a boulder with a sledgehammer, the dragonkin archer plucks a duck at a stump, the sabre woman wrings linen over a bath tub).

## Verdict

Stopped by the designer (2026-12-23) before a look: "ok nvm this is the wrong session for this". Its pose rules were v5 legacy: v6 poses are not designed yet, and their starting point is the concept arts (the designer). Kept as a working demo of the sheet pipeline from a splash, not a design.

## Next

None here: v6 sprite design is another session's. (Was: the designer's look; then the writer in batches per table (the splash method: batches side by side, told what is taken, `alike` and `count`).)
