---
id: E-0563
title: The first full unit table: Orc men, about 255 merc looks, with the real builder and the section 9 checker
date: 2026-12-18
status: planned           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the ruled table rules (unit-art.md sections 2, 5, 9, 12), run as one builder over a whole race and gender table, give about 255 Orc man merc looks that pass every section 9 target at group and table level?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0562 piloted the rules on four groups (36 looks); the designer: "ok looks good now" (D-1103 point 1719). The next step (unit-art.md section 2 rule 11) is one full race and gender table with a real builder and the section 9 code checker, for the designer's read. A table where the targets only hold by hand edits, or where the cross-group reader finds "the same picture" across the 45 groups, changes the rules before the other 17 tables are written.

**Prepared 2026-12-17, not run:** the designer: "dont run it though, token low. will run tmr when token reset". Starts only when the designer says go.

**Why Orc men** (*Claude's* pick, the designer may change it): the pilot's merc fighter group was Orc man, so its round-2 group is a known-good yardstick inside the table; the men's bodies (bara, musclegut, bear, chubby) exercise the bulge rule and the body mix. The human races' heritage and dress rules and the women's lusty share are tested by the next table.

## Setup (the plan)

- **Groups:** 17 work skills x 5 (Intimidation gets 2 or 3 more: the race's 5 extra split men and women, D-1265) + 28 fighting styles x 6 = about 255 looks in 45 groups (unit-art.md section 2 "Groups and counts").
- **Builder `build.py`** in this folder, one file, steps as subcommands, grown from E-0562 `pilot2.py` (its deal, restraint and prompt functions):
  1. `deal`: code deals every look's inputs for the whole table at once (section 2 rule 3, section 9 targets): lead archetypes from `v5/src/engine/data/archetypes.json` (the men's 144, each leading 2 to 5 times), body from E-0354 `quotas-v4.json`, clothing family, moment, place from `docs/design/places.json` (no place twice), hour and weather, bulge, weapon variant left to the writer.
  2. `write`: one Opus call per group, medium effort (pt 1707), E-0553 `llm.py ask()`, system prompt = unit-art.md sections 2 to 7 and 9 word for word; each call gets the siblings written so far. Two calls at a time (machine limits).
  3. `check`: the section 9 checker, every count target at group and table level, plus the word rules of sections 3 to 5; prints a pass/fail table.
  4. `read`: the audit reader and the picture reader, Opus low (pt 1707), across the table.
  5. `render` + `zread`: the rendered splash prompts; the zero-context reader, Opus low (pt 1720); its notes applied before any drawing.
- **Not in this run:** the sheet poses, the mapping and the drawing (after the designer's read; section 2 rule 11). A small sample gallery (a few splashes on the Codex subscription) only if the designer asks.
- **Show:** the table on the E-0562 page as a new tab (one artifact, tabs), with the checker's table.

## Result

## Verdict

## Next
