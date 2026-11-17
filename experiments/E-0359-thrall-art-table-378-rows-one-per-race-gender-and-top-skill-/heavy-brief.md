# Brief: the heavy-restraint redo (E-0359, D-0913)

The thrall set is drawn and in the game. The designer has asked for the heavy-restraint thralls to be redone: heavier, more varied restraints, with fewer iron balls and ankle chains. `redeal-heavy.py` has already dealt the new restraints into the tables and specs for 57 rows. **You rewrite those rows' poses so that every box carries the new restraints.** Make no image or API calls.

## Read first

1. `experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md`, in full: the binding pose rules.
2. This experiment's `pose-brief.md`, in full: the thrall pose rules and the E-0354 image lessons.
3. `docs/decisions/D-0913-*.md`: what the designer asked for, in their words.
4. The approved tests, the model for your work: `raw/t6-northerner-man.spec.json` (key `nature`, the rye farmer: a wrist stock, harness, collar with a broken leash chain, fetters and ball), plus `specs/wolfkin-man.json` key `magic` and `specs/catkin-man.json` key `cooking`. Read how each box names every piece.

## Your rows

`redo-heavy.json` lists every row to redo, with its `main` piece (the signature restraint), its other `pieces`, and flags for `loincloth`, `over_shirt`, `scars` and `moved_up`. The same note sits on each spec as `_redo`. Do only the rows of your own tables.

In each row the script has already set:
- `clothes`: the rags, then `; restraints: ` and the dealt restraints, word for word;
- `body`: whip scars added where `scars` is true;
- `weight`: `heavy`.

Leave `clothes` exactly as it is. You rewrite:
- **`splash`**;
- **every `sheet` slot**: `idle`, `windup`, `attack`, `hurt`, `victory`, `serious`, `leisure`, `rest {pose, a, b}`, `work {trade, pose, a, b}`, `walkA`, `walkB`;
- **`gear`**, only if the restraint makes the old way of holding the job piece impossible (e.g. "a sack of seed grain slung on a rope across his back" for a man whose wrists are in a stock);
- **`faces`**, only where a face names something that is gone.

Keep the person, the keepsake, the job piece and the temperament. The designer wants the poses lively, but a heavy row moves within its restraints. Moving inside the restraint is the motion: straining, hauling, shoving with the stock, swinging the yoke.

## Name every piece in every box

The image model drops pieces when a thrall carries several (tests t4 to t6), so:

- **The signature piece is named in every box** of splash and sheet (`spec-check.py` errors otherwise).
- **The other pieces are named in every box too:** the collar, the leash chain, the ankle chain or ball, the cuffs.

Keep each box short by naming each piece in three or four words: "the wrists locked in the stock", "the ankle chain short", "the iron ball by his right foot".

## How each signature piece moves the body

- **Harness**, in three cuts. Say the cut in the splash and in idle, so it draws as dealt:
  - X: crossing straps meeting at a ring;
  - one diagonal strap, shoulder to hip;
  - shoulder harness: straps over both shoulders down to iron arm bands.

  The arms are free, but chained or tied wrists move together if the row has them.
- **Over the shirt** (`over_shirt`): the harness is worn over the rag shirt. In hurt, the shirt bursts open under the harness and the harness stays on.
- **Collar chained to the wrists:** the hands never rise above the chest. Victory and attack stay at chest height. A pose may pull the chain taut, but nothing grabs the collar.
- **Wrist stock:** both hands stick out of the plank together in every box and never come free. In t5 and t6 the leisure box freed a hand, so write leisure as something done with both locked hands. The plank can be swung, shoved and leaned on. The job piece is held in both locked hands, or is slung on the body.
- **Neck-and-wrist stock:** the plank rests on the shoulders, with the head through the middle and the hands beside the head. The hands cannot reach the job piece, so the job piece is slung, strapped on, or set down by the feet. The attack is a ram or a sweep with the plank, or a shoulder charge. Walk and rest keep the plank level. Write it so the plank stays inside the box: no wider than the shoulders plus a hand on each side.
- **Torso chain:** the upper arms are pinned to the sides and the forearms are free. Motion comes from the elbows down, the hips and the legs.
- **Yoke:** short, no wider than the shoulders, with each wrist chained to one end. The hands reach the chest, no higher. The attack is a twisting swing of the yoke's end, or a shoulder ram.
- **Bracers:** wide iron forearm bracers joined by a short chain. The two hands move together, and the attack can use the bracers as a club.
- **Bar:** the wrists are held a forearm apart by a rigid bar. Both hands stay on the bar or on the job piece together.
- **Legs:**
  - fetters: short steps, no leaps or wide lunges (t3 and t5 stretched the chain in the attack, so plant the feet a short pace apart and get the reach from the arms and torso);
  - hobble rope: the same short steps;
  - wooden block: name it by the foot;
  - trailing broken chain: it trails behind on the ground.

## Clothes cases

- **Loincloth rows** (`loincloth`): a snug jockstrap-style loincloth. Keep the legs together or the knees drawn up together in rest and wind-up. It never tears; in hurt write "the loincloth still tied and whole". A large-bulge row keeps the hips square to the viewer in the splash.
- **Women:** the hurt rules in `pose-brief.md` apply. The top and the skirt or shorts stay whole over the bust and hips.
- **Scars** (`scars`): name "the old whip scars" in the splash and in one or two boxes where the shoulders show. They are pale and healed: no blood, no welts.

## Check and report

- From the repo root, run `python3 experiments/E-0359-thrall-art-table-378-rows-one-per-race-gender-and-top-skill-/spec-check.py <table> ...` until your tables show **0 errors**. Read the warnings and fix the real ones.
- Write only your own tables' spec files. Do not edit tables, scripts or briefs; report any problem instead.
- Edit the JSON with a small Python script that loads the file, changes your rows and writes it back with `indent=1, ensure_ascii=False`. Keep helper scripts in `raw/heavy-<group>/` (gitignored).
- Report briefly: rows done, errors left (0), any `gear` change, and anything unresolved.
