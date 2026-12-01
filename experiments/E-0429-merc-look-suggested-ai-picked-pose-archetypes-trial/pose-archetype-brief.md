# Brief: pose archetypes per slot (E-0429)

The game (airaider, a fantasy merc-company game) draws each merc's art from a written spec: one pose line per slot. The designer's new rule (D-1209): for each pose slot the engine deals the merc **several pose archetypes** chosen by the merc's personality archetype (examples he gave: "arms crossed", "hand on hip"), and a cheap AI (gpt-6-luna) either builds the merc's pose line on one of them or writes its own that fits the merc's lore. You write the archetype list: new game content, so make it good.

## Read first, in full
1. `experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md` (every pose must obey it: one narrow cell per pose, only the attack spans two; feet named; the carried weapon placed; raised things at head height or below in narrow boxes; faces right; same clothes except hurt; tongue-out rare; adults only; hot but SFW).
2. `experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/research/pose-chart.md` (named pose options per slot from Live A Hero, NIKKE, Granblue, Arknights and more).
3. Your slots' dumps in `experiments/E-0429-merc-look-suggested-ai-picked-pose-archetypes-trial/raw/dump/` — lines actually written in 810 accepted specs. Each line starts `[temperament | table family | kit K | gender race]`.

## What to make
Cluster what was actually written (plus the chart's good ideas that the specs under-use) into **8 to 15 archetypes per slot** (work: 3 to 6 per trade). An archetype is a reusable pose idea, not one merc's line:
- `id`: kebab-case, unique within the slot.
- `name`: the short name a player would read, 2 to 7 words: "arms crossed, weight on one leg", "weapon planted, hands stacked on it", "looking back over the shoulder".
- `line`: one pose line of 14 to 26 words that a writer adapts: names the stance and feet, where the hands are, where "the weapon" (or "the focus", "the companion", "the tool") is, the look. Generic nouns, never a specific weapon name, so it fits any kit it is tagged with. It must pass the pose rules for its box.
- `temperaments`: 2 to 6 of these 20 v5 temperaments it suits best: Devoted, Docile, Enduring, Unruffled, Captured noble, Earnest worker, Cheerful survivor, Defiant, Shy, Dramatic, Cold, Fearful, Resentful, Charmer, Menacing, Obsessive, Masochistic, Schemer, Resigned, Serene. Or `["any"]` for a neutral one (at most 3 per slot). Spread so that every temperament has at least 2 archetypes per slot.
- `kits`: the kits it works with, from: melee (one-handed blade, axe or mace), heavy (two-handers and polearms), shield, dual, unarmed (fists, claws, beast form), bow (bows and crossbows), gun, thrown, caster (staff, wand, charm, beads, orb, any magic focus), companion (an animal companion), tool (a non-fighter carrying a work tool), or `["any"]`. Make sure every kit has at least 3 archetypes in idle, windup, attack, serious and splash.
- `count`: about how many of the dumped lines it covers (0 for a chart idea not in the dump).

Keep the archetypes apart from each other (the point is variety: E-0213 found 11 of 12 bow idles one pose, most rests eating). Rest archetypes include their A/B loop (`line` ends "A: ... / B: ..."). Work archetypes per trade are real jobs of that trade's building (the trade headings in work.txt; E-0213 `work-redo/brief.md` has the job list) and include "A: ... / B: ..." (the two ends of the motion, both naming the tool and the object). Faces: one short expression line each (8 to 16 words); vary the shocked faces (cartoonish ones too: big white circle eyes, squiggle mouth, huge sweat drop).

## Output
Write ONE JSON file (path given in your task) shaped `{"<slot>": [ {id, name, line, temperaments, kits, count}, ... ], ...}`; for work, `{"work": {"<Trade>": [ ... ]}}` with kits omitted. Validate it parses (`python3 -c 'import json;json.load(open(...))'`). Do not write anywhere else. Do not look at any image file. Report back in under 150 words: counts per slot and anything you were unsure of.
