---
id: E-0473
title: Battle looks per fighting style: three per race gender and style
date: 2026-12-07
status: running
type: lab
question: Can every (race and gender, fighting style) get three shared looks, one per temperament cluster, drawn with E-0450's Codex pipeline and checked by Haiku?
verdict:
decisions: [D-1235]
commit:
---

## Question

The designer, after point 1204 matched fighters to looks drawn for their style: "currently, for combat styles, it did NOT create merc images per combat style, instead it was just per skill, when it was creating more images per combainato of (merc, skill, gender) to distinctuigsh between archetypes. i want you to fix that by designing, then generating images for the combat skills PER combat style, i.e., (merc, combat style, gender), and several per so it is spread across archetypes. do check the instructions / prompts used by the codex session, it produced good quality imaegs so just use that. [...] rmb to use cheap vision model for image checking."

E-0450 gave each (race and gender, battle skill) seven looks, which came out as about one per style: every archetype of a style wore the same picture. The question is whether three per style, each style's archetypes spread over them, can be designed from E-0450's rules and drawn at E-0450's quality with Haiku as the checker.

## Design

- **Three looks per (race and gender, style)**, 28 styles per table (Natural weapons for wolfkin, catkin and dragonkin, Beast form for the rest, D-0580): 1,512 battle looks. Each style keeps its E-0354 look (the E-0450 ID where E-0450 registered it, else the per-style stock set) and E-0450's fresh sling (Throwing) and hand crossbow (Crossbow). **972 fresh looks** fill the rest.
- **One per temperament cluster.** The seven E-0450 battle groups fold into three clusters: loud (Bold, Showy), calm (Steady, Careful, Gentle), dark (Guarded, Uncanny). A style's fresh looks take the clusters its kept looks leave empty, so the three looks read as three different temperaments.
- **Briefs** ([style-seeds.mjs](style-seeds.mjs)): per style six seeds in E-0450's shape (two per cluster: title, signature garment, weapon, splash action, palette, a camp chore for the work pair), my draft. A fresh look takes one of its cluster's two by hash. Beast form seeds carry their own change-in-the-wind-up and fully-changed attack lines (the E-0354 beast-form pattern).
- **Race, body and dress** come from E-0450's per-table rules in [build-style-table.ts](build-style-table.ts), apportioned over each table's 54 new rows: the E-0354 body quota, a third of the heavy men and the hunk share with the large bulge, the clothing quota with battle cuts first and no family twice in one style, heritage, face icon, own or neighbouring dress trim, local material. Every existing E-0450 look is unchanged (the build asserts the 2,034 old rows are byte-equal).
- **Archetypes**: E-0450's persona matcher assigns every current archetype (150, the berserker included) to one of the style's three looks; each look gets at least one. `v6/tools/merc-looks/style-mapping.json` stores it compactly (129 KB): the archetype list once, then per style its three IDs and one digit per archetype.
- **Strikes**: a fighter's wind-up and attack come from a small table per weapon kind (heavy, melee, shield, dual, unarmed, claws, bow, gun, thrown, caster, companion), two variants each, naming the look's main weapon. The roster's lines were tagged too broadly (a fire mage drew a throwing wind-up).

## Setup

- Build the table: `v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts` (rewrites its own rows in `looks.json`, writes `style-mapping.json` and [style-audit.json](style-audit.json)).
- **Prompts are Codex's**: `v6/tools/merc-looks/prepare.ts` and `prompts.ts` as E-0450 ran them. v5's live sprite prompt has since moved to magenta sheets with no effects (points 1057, 1077) and the splash lost its ink line; the offline cutter keys on real alpha, so `offline-v5-prompts.ts` freezes v5's prompts.ts at 0f0609de9. Re-preparing an E-0450 production look (`northerner-man/cooking-4`) reproduces its archived splash and sheet prompts byte for byte. prepare.ts also gets back `addBulge` (point 1093 removed it from v5's build for player looks; the table art keeps it).
- **Drawing** is E-0450's `production.py` with explicit look IDs: `draw-pair.sh` on the Codex subscription (Sol, built-in image tool, transparent), then the cut, the height-and-effects read, the game-size review and the install.
- **Every image check on Haiku**: `AIRAIDER_VISION=haiku` sends `tools/art_vision.py` reads (the review) to Haiku through the claude CLI, and the v5 cutter's height and effects reads take their own Haiku path; `height.py` and `install.py` accept a Haiku read. Luna stays the default when the variable is unset.
- The designer's 2026-12-05 stop of E-0450's work-skill queue stays: its pause file is kept as `raw/draws/pause.designer-stop-2026-12-05.json` (the pending order is in `designer-stop-checkpoint.json`), and only explicit cohorts of E-0473 IDs run.
- Game: `v5/src/unitart/shared.ts` reads a fighter's style row first; an undrawn look falls back to the per-style stock set until it installs.

## Result

Pilot running.

## Verdict

## Next
