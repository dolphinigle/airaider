---
id: E-0211
title: Skill icons: 21 skills in the goods and attribute icon style
date: 2026-11-13
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the E-0205 keyed-sheet recipe on gpt-image-2.5-sunburst, through the Batch API, give all 21 skills an icon that sits beside the attribute and goods icons and reads at 20 and 40 px?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-13, verbatim: "also use gpt 2.5 to generate good looking icons for the skills"

Skills are shown as emoji glyphs today (`SKILL_GLYPH`, `BATTLE_GLYPH`), except the four combat classes, which have E-0205 pictures under their old names. The attributes and goods already have keyed PNG icons (E-0205, E-0198). An icon fails if it is unreadable at 20 px, draws the wrong thing, keeps a magenta fringe after the cut, or clashes with an attribute or goods icon (the same picture for two meanings).

## Setup

- `gen-icons.mjs submit a,b,c`: one Batch API job (D-0581) with three `/v1/images/generations` requests, `gpt-image-2.5-sunburst` at low, 1024x1024, PNG. Each request is E-0205's icon prompt word for word (pure magenta ground, 3x3 grid, thick dark outline, chunky shapes, cel shading, no text), with nine icon lines. The prompts are saved as `prompts/prompt-<sheet>.txt`.
- Sheet a: Melee, Ranged, Magic, Spirit, Nature, Athletics, Mining, Cooking, Crafting. Sheet b: Tailoring, Survival, Artistry, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery. Sheet c: Animal Handling, Doctor, Alchemy, then six second takes with a different picture (Magic, Spirit, Negotiation, Lore, Intimidation, Roguery), so the hard ones have a choice at no extra call.
- Pictures were picked to stay clear of the attribute icons (STR arm, DEX dagger, CON heart and shield, INT open book, CHA mask) and the goods (parchment scroll, red potion, iron tools): Artistry is a palette (its emoji is a mask, CHA's picture), Lore an owl on a closed tome, Alchemy a green flask on a burner, Crafting a saw (no hammer, Smithing has it).
- `gen-icons.mjs poll <tag>` saves the sheets, logs each request's usage and cost (half the sync price) to `cost.json`, and cuts each sheet with `cut.py` (E-0205's, unchanged) to 256 px transparent PNGs.
- `measure.py` checks every cut icon (size, corner and border alpha, leftover magenta, bounding-box centre) and draws `samples/icons-small.png`: each icon at 20 and 40 px on dark, cream and checker.
- `gui.mjs`: the GUI look on the test Vite (5199, AI off, `/ai/` aborted), on the `goods-save.ts` save (seed 7, week 31).

## Result

- Batch `batch_6af73fc1e0008190bb1cbccd12028296` (tag `r1794588608022`, three requests) was submitted 2026-11-13 16:50 UTC. At 45.7 minutes it was still `in_progress` with 0 of 3 done, so the wait stopped there as briefed (no direct-call fallback). E-0206's batch came back in 22 minutes; this one did not.
- No image yet, so no cost is logged (`cost.json` is written when the poll saves the sheets). Expected: three low 1024 sheets at about $0.004 each at the batch price.
- To resume: `node gen-icons.mjs poll r1794588608022` (it saves the sheets, logs the cost and cuts them), then `python3 measure.py raw/icons`.
- The GUI wiring (`SkillIcon`) is built and typechecks in the `ui/skill-icons` worktree, not yet committed: it waits for the icon files.

## Verdict

Open: the batch had not come back in 45 minutes.
