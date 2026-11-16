# Brief: the thrall poses (E-0359, step 2 of 3)

Step 1, the thrall tables, is done: `table/<race>-<gender>.json`. Read this experiment's `brief.md` for who the thralls are. You fill the pose writer's half of one race's thrall specs, both genders (21 + 21), in `specs/<race>-<gender>.json`. `build-specs.py` made one skeleton per table row in the shape of E-0358's thrall specs. Each spec becomes two images on the OpenAI image model:

- a splash with four faces, from E-0358 `thrall.mjs`'s `thrallPrompt`;
- a 14-box sprite sheet drawn from that splash, from its `sheetPrompt`.

Every word you write is drawn. **Make no image or API calls**; a later step generates the images.

## Read first, in full

1. **`experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md`: the binding rules.** Read all of it. Everything there applies to thralls: one cell per narrow box, the weapon (here the job piece) named and placed in every box, faces right, feet named, the same clothes in every pose but hurt, opaque where it counts, the human-race face and body lines, the bulge phrase, adults only, tongue-out at most one pose, fur and furry hair, and pose by pose.
2. **`experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/writer-brief.md`**, with its "Lessons from the first tables", and E-0213's README Result section. These cover the same job for the mercs, and the repeats to avoid.
3. **`experiments/E-0213-.../work-redo/brief.md`**: each work trade's real job in its building.
4. **E-0358** (`experiments/E-0358-*/`): `thrall-specs.json` (the `new: true` rows with a `sheet`), `notes.json` (`_sheets`), `cold-read-sheets.md` and `thrall.mjs`. These are the approved thrall samples, their sheets and what the image checks found. The designer approved the look but said the poses **"should be more dynamic"**. That is your main job here.
5. `experiments/E-0358-*/temperaments.json`: the face guide per temperament.
6. Decisions `docs/decisions/D-0861-*` to `D-0865-*`.

## The fields

The skeleton carries the table row: `name`, `details` (the keepsake), `clothes` (the rags, then `; restraints: …` or `; no restraints`), `gear` (the job piece), `colors`, `personality`, `expression`, `persona` (the temperament, "Hardy toiler" for Masochistic) and `temperament`/`weight`. `_sheet` holds the row's sheet fields for you (look, body_note, body hair, bulge, before, rag cut, the dealt pieces and collar). It is not sent to the model.

You write:

- **`body`**: the build line from `_sheet.body`, as an adult. Human rows add `_sheet.body_note`, and a Northern man adds his body hair as it says. Furry men get "furry chest" or "scaled chest"; women and ears-only men keep human skin with ears, tail or horns.
- **`face`**: it opens with `_sheet.look`. A human row keeps its opener "a <people> face:" and its skin. Add "a mature face".
- **`clothes`**: keep the table's words. Add only these:
  - the bulge phrase, word for word, right after the lower garment on a `large` man: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape";
  - SFW covers the rules ask for;
  - "with nothing hanging from it" on a rope or cord belt of a `large` man.

  List any change in your report.
- **`splash`**, **`faces`** (`neutral`, `happy`, `serious`, `shocked`), **`posture`** (only for a low splash), and the **`sheet`** slots: `idle`, `windup`, `attack`, `hurt`, `victory`, `serious`, `leisure`, `rest {pose, a, b}`, `work {trade, pose, a, b}`, `walkA`, `walkB`.

## Dynamic (the designer: "i think poses should be more dynamic")

E-0358's sample poses were mostly standing still with the job piece held. Give every pose motion and weight:

- **Splash:** a moment in action, never just standing and holding.
  - The Defiant wrench their chains apart, teeth gritted.
  - A hauler heaves a sack up mid-stride, a cook flicks the ladle mid-stir, a miner swings the pick back.
  - A dancer spins on one foot as the ankle chain allows; a Charmer looks back over one shoulder mid-turn.
  - A Menacing one leans in with a slow smile, pulling the chain taut.
  - A Fearful one shrinks back with the job piece clutched up as a shield.

  Plant heavy builds wide and let lean builds twist. Keep the motion across the panel or to the side, the whole body in view and the face to the viewer. A `large` man's front stays in view: legs apart, nothing held across the hips, no tucked leap.
- **Sheet:** keep the weight shifted and the body leaning or turned in each box.
  - Idle sways or tests the chain.
  - Victory is a real reaction for this temperament: the Defiant shake the chain at the sky, the Cheerful hop as the fetters allow, the Docile beam with the load held up, the Schemer palms a coin.
  - Leisure and rest are this person's own stolen moment, not a pose for the viewer.
  - Work is the trade's real job, in mid-motion.
  - The attack fights with what a thrall has: the job piece swung or thrown, the wrist chain whipped out, a shove, or the old magic leaking out. It is the signature move of this person, to the right, ending inside the wide box.
- **Vary across the table and against E-0358.** No two splashes in your two tables should read alike. The stand-with-the-thing-held-in-front idle should be rare.

## The restraints move the body (keep it in every box)

- **Chained wrists, rope-bound wrists, cuffs tied together:** the two hands move together in every box, never more than a forearm apart, and "chained hands" or "bound hands" is named in each pose. A one-handed action still brings the other hand along on its chain. The attack and the wind-up keep both hands on the job piece or the chain. E-0358's rower lost his wrist chain in the attack box; the line must keep it ("the wrist chain taut between his fists").
- **Fettered ankles:** short steps, the feet "a short pace apart as the ankle chain allows". No leaps, no wide lunges, no high kicks. The walk lines carry it (E-0358 `sheet.walkA` and `walkB` show the thrall walk; write both for every row).
- **A ball on a chain, or a wooden ankle block:** name where it is in every box, by the foot.
- **A collar:** it stays loose and low in every box, as `clothes` says. No pose grabs it, pulls it or holds it.
- **No restraints:** move freely; the temperament carries the pose.
- **Broken chains:** the snapped links trail from the wrists or the collar and swing with the motion. They suit a Defiant victory.
- **Props:** a chain staked to an iron ring in the ground at their feet, a ball, a block. These go only in sheet poses, never the splash (D-0861), and stay compact inside the cell.

## Temperament in the pose and face, not the clothes (D-0861)

Fill `faces` from `temperaments.json`'s guide for the row's temperament, made this person's own. Then carry the same mood through every sheet box.

- **Defiant** is angry everywhere: a glare, a mocking sneer as "happy", a snarl (D-0865). They may strain against the chains in idle or serious.
- **Menacing** is calm and tests the chain slowly.
- **Shy** glances away.
- **Devoted** offers the job piece.
- **Masochistic** is glad of the hard work, grinning under the load, **never aroused**. No blush, panting or flushed words on these rows.

Vary the shocked faces (pose-writer rules).

## Hurt

Hit from the right, a short step back as the chains allow. **The rags tear here and only here.**

- **Men:** the rag shirt bursts open on the chest; on a bare-chested man the rope belt, cords and keepsake cord tear, and more tears go on the trouser legs. A loincloth or low-slung trousers' rope belt "still tied".
- **Women:** tears on the sleeves, hem, midriff and thighs; the top and the skirt or shorts stay whole over the bust and hips.
- The restraints stay on and whole. There are no wounds, blood or bruises.

## Work

- **Work-skill row:** `work.trade` is the row's own skill. Do that trade's real job (E-0213 `work-redo/brief.md`).
- **Combat-class row** (Melee, Ranged, Magic, Spirit): pick the work trade that fits its job piece and `before` line. The trade is one of the 17 work skills, named as in `deal.json` (e.g. "Crafting" for a Ranged thrall fletching shafts, "Alchemy" for a Magic thrall charging a flask). The job piece is the tool, or the one small object of the trade.

Name the tool and the object in both `a` and `b`.

## Check

From the repo root, run `python3 experiments/E-0359-*/spec-check.py <race>-<gender> ...` until both of your tables show 0 errors. Read the warnings and fix the real ones. Then read your specs against the rules yourself, for what code can't see:

- one cell per narrow pose;
- the chained hands together and the fettered steps short in every box;
- one gaze per box, facing right;
- no second people and no scenery;
- the same rags and restraints in every box but hurt;
- adults only and safe for work;
- dynamic, varied poses.

Keep helper scripts in `raw/pose-<race>/` (gitignored). Write only your two specs files; other writers work on other races at the same time. Do not edit the tables, the brief or the check; report a table problem instead.

## Report

Keep it short:

- rows written and errors left (should be 0);
- the clothes changes;
- your three most dynamic splashes;
- anything unresolved.
