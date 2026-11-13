# Brief: write the unit art specs for one table (E-0213)

You fill the pose writer's half of 45 unit art specs: one E-0208 table (one race and gender), in `experiments/E-0213-.../specs/<race>-<gender>.json`. Each spec becomes two images on the OpenAI image model: a splash with four faces, then a 14-box sprite sheet drawn from the splash (E-0206 `prompt-final.mjs` builds both prompts from the spec). The images are generated straight from your text, so every word you write is what gets drawn.

## Read first, in full

1. `experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md`: **the binding rules.** Every pose line you write must follow them. Read all of it, twice if needed.
2. `experiments/E-0206-.../prompt-final.mjs`: `SPEC_FIELDS` (what each field is), then `splashFacesPrompt` and `spritePrompt` (how your text lands in the prompt, so you don't repeat what the template already says).
3. `experiments/E-0211-unit-art-pose-trial-8-mercs-from-the-e-0208-table-posed-unde/trial-specs.json`: 8 finished specs, the worked examples the designer approved ("all looks pretty good"). Match their density and concreteness.
4. `experiments/E-0213-.../research/pose-chart.md`: the pose chart from Live A Hero, NIKKE and other games. Draw on it for variety.
5. `experiments/E-0213-.../research/furry-hair.md` (furry men tables only): hair on furry men.
6. `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`: the art rules (hot but SFW, adults only).
7. `docs/decisions/D-0588-*.md`: the bulge rule (men's tables).
8. Your table's rows: `experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/table/<race>-<gender>.json` (the character sheet: persona, twist, outfit, gear, companion, work trade, transform).

## What to fill

Each spec in your file was copied from its table row. Keep the table's `name`, `gear`, `colors`, `personality`, `expression`, `height_cm`, `transform` and `skill` as they are. Fill:

- `body`: the build in one adult phrase, from `_sheet.body` and the persona (see the trial specs; furry men put "furry" on the muscle words, dragonkin men "scaled").
- `face`: hair or fur, skin, eyes, the features that make the face theirs. Furry men: a lighter muzzle and chest color, and hair where `furry-hair.md` recommends it.
- `details`: one or two small marks.
- `persona`: an archetype word or two, from `_sheet.archetype_family` and the twist.
- `posture`: only when the splash is kneeling, crouching or sitting.
- `faces`: always `shocked`, in this merc's own manner (vary across the table: about a third cartoonish, Ryekie-style; the rest flustered, indignant, frozen stiff...). Add `neutral`, `happy` or `serious` where this merc's look differs from the default, and all four when the expression is a look they always wear (a blush).
- `poses`: every slot (splash, idle, windup, attack, hurt, victory, serious, leisure, rest {pose,a,b}, work {trade,pose,a,b}). `work.trade` is the sheet's work skill as a readable name ("Animal handling").
- `clothes`: keep the table's outfit, but men's tables rewrite the bulge phrase under D-0588 (fullness on heavy, loose or stiff cloth; a flap or panel over tight or thin cloth). Fix any shoulder carry or worn wording the rules forbid. Change nothing else.
- Helper fields for the checker (never sent to the model): `_kit` = list of the nouns of what they carry that must appear in every pose (["maul"], ["crossbow"], [] for bare hands); `_companion` = the companion's noun if the sheet gives one ("wolverine"); `_beast` = the beast form's noun on a Beast form row ("wolf-beast"); `_flushed: true` only when the merc's flush is a look that never leaves (the E-0211 commandant), which makes the checker demand it in every pose and face. A blush the expression mentions in passing is the splash's look only.

The 8 trial rows (`_trial`) are done: keep them, only bring them under the 2026-11-14 rules (the bulge line, hair, an effect above the head, a missing `_kit`).

## Variety (the designer: "pls ensure they are VARIED")

Before writing, plan the table: for each slot, give the 45 rows 45 different ideas. Write the plan as `_plan` at the top of the file (an object: slot -> list of "key: idea" lines), then the specs. Within the table:

- No two splashes read alike: spread leaps, lunges, twists, crouches, sitting, floating, power stances, weapon planted with hands stacked, looking over a raised weapon, back-to-back with a companion... fit each to the build (heavy plant wide, lean twist and leap). Use the chart.
- Leisure: 45 different off-duty moments from what this merc likes. No hobby twice.
- Rest: spread the kinds (sitting and catching breath, eating something specific, sipping, dozing against the weapon, curled up, cross-legged meditation...). Never the same food or drink twice.
- Victory: 45 different win poses in character (not all fist pumps or weapon raises; raised hands stay at head height or below).
- Serious, idle: different stances and holds per merc.
- Work: rows sharing a trade do it with different motions (one smith hammers, another quenches, another grinds an edge).
- Shocked faces: mixed, as above.

The other tables are written in parallel by other writers; a cross-table reviewer checks each key's 12 rows afterwards, so lean into your race's own take (a catkin's leisure is not an orc's).

## Check

Run `node experiments/E-0213-.../spec-check.mjs <race>-<gender>` from the repo root until it prints 0 errors for your table. Read the warnings and fix the real ones. Then read your file against the rules yourself, for what code can't see: one cell per narrow pose with the weapon and animal inside it, one gaze, the same clothes everywhere but hurt, faces right, no second people, no scenery, adults. Keep the JSON valid (`python3 -c "import json;json.load(open(...))"`).

## Report

Short: the table, rows written, errors left (should be 0), anything you could not resolve or a sheet problem you noticed (say what, don't change the table). The file is the result.

## Lessons from the first tables

- A companion, summoned spirit or puppet stays at most tiger-sized and never reads as a second person (a life-size marionette in a man's coat does). If the sheet gives a bigger one, place a smaller version close to the merc and list it in your report.
- In narrow boxes (everything but splash and attack) a long weapon is never held level, the wind-up included: upright or angled.
- A row with no real weapon still needs an attack that reads: a thrown tool, a swung prop, a burst from the trade's own kit.
- When the sheet's expression names something the outfit lacks (a veil, glasses), put it in `face` rather than dropping it.
- Keep your helper scripts in a scratch folder of your own with a unique name (two writers once shared a script path and wrote rows into each other's file), and check before each save that it writes only your table's file.
- Postures repeat across the set even when the activity varies: in the first six tables 99 of 270 rests (37%) were cross-legged. Keep cross-legged to at most 1 in 6 rests and 1 in 8 leisure poses. Spread the sitting and resting shapes: seiza on the heels, legs stretched out and crossed at the ankle, one knee up with an arm on it, sitting on the shield, a pack or the upturned weapon case, a deep squat, leaning back on both hands, lying curled on one side, sitting sideways with the legs folded, standing leaning on the upright weapon, sprawled back against the companion.
