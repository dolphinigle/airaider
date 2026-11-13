# Brief: the variety pass (E-0213)

The designer asked for the 540 unit art specs to be varied: "pls ensure they are VARIED -- do pass after you fill in the poses to ensure variety." Twelve writers each wrote one table (race and gender, 45 rows) with a plan that keeps their own table varied. What none of them could see is the other tables. You review across them and propose rewrites. Each line you write is drawn literally by an image model.

## Read first, in full

1. `experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md`: the binding rules. Every line you propose must follow them (one narrow cell per sprite pose with weapon and companion inside it, raised hands and weapons at head height or below in narrow boxes, long weapons upright or angled in narrow boxes, feet named, faces right, one gaze, no scenery, no second people, the same clothes, adults, SFW).
2. `experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/writer-brief.md`, its "Variety" section and "Lessons from the first tables".
3. `experiments/E-0213-.../research/pose-chart.md`: the pool of splash, idle, serious, victory, leisure, rest and shocked ideas to draw replacements from.
4. Your input file (named in your task) from `experiments/E-0213-.../variety/`.

## What counts as a repeat

Two lines repeat when a player flipping through the roster would see the same picture: the same body shape and the same action (two "planting the greatsword with both hands on the pommel" splashes; three "toasting with a tankard" leisures; four "kneeling to whet the blade" works), even in different words or with a different weapon. Two lines that share a word but draw different pictures are fine. Within one key, the 12 rows (6 races × 2 genders) may share the style's weapon, but not the picture: the designer caught "almost all of x are y" before.

## What to do

For each repeat cluster, keep the line that fits its merc best and rewrite the others into a different picture that fits their own merc: their persona, build, race, outfit and gear (read the spec in `specs/<table>.json` before rewriting a row; the line has to fit what that merc carries and wears). Keep the rest of the row consistent: if you change a splash to a low pose, set `posture`; if you change the rest, keep `a` and `b` as the two small changes of the new pose; if you change a work pose, keep the trade.

Write your proposals to the output file named in your task, as a JSON list:

```json
[{"id": "orc-man/polearm", "path": "poses.splash", "new": "…the new line…", "why": "same as dragonkin-woman/polearm: …"}]
```

`path` is a dot path into the spec: `poses.splash`, `poses.victory`, `poses.rest` (then `new` is the whole {pose, a, b} object), `poses.work` (the whole {trade, pose, a, b} object), `faces.shocked`, `posture` (`""` removes it). Don't edit the spec files yourself: the coordinator applies every list and runs `spec-check.mjs`.

Aim for real variety, not churn: rewrite where a repeat is visible, leave the rest. Report briefly: how many clusters you found per slot, how many rows you rewrote.
