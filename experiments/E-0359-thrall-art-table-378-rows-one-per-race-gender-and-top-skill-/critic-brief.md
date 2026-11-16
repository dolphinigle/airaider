# Brief: fresh critic read of the thrall tables, one gender (E-0359)

You review the 9 thrall tables of one gender (`table/<race>-<gender>.json`, 189 rows) with fresh eyes. The writers followed `brief.md`. Read it first, in full, along with decisions D-0861 to D-0865 and D-0870, and `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`.

Hunt for what `check.py` can't see, then fix it in place:

- **Adults only.** Look for faces or builds that would draw young: stacked soft cues (slight, shy, big eyes, plain smock), childlike words. Give those rows angular, mature faces and adult builds.
- **The race reads from the words alone.**
  - A human row names its people, its features and its skin.
  - Northern and Western hair palettes stay apart.
  - Southern rows never have black skin and carry no religious cue.
  - Each non-human race matches its merc table's look: fur, scales, ears and tails, and furry men only where `furry` says so.
- **No fetish reading** in rags, restraints, keepsake, job piece or expression, taken one at a time and together (E-0358: a ringed collar on a winking charmer in a deep neckline leaned wrong). The reversal appeal is fine.
- **Temperament** lives in the face and the personality, never in the clothes.
- **Rags follow `rags_cut`.** They are whole, never torn. They are undyed, and the keepsake is the one coloured thing.
- **D-0862:** no row is the merc on the same key of the same table in other clothes. Compare with `experiments/E-0354-*/table/<t>.json`.
- **Within a table,** the 21 people read apart: hair, face, build and keepsake colour. Across races, flag only exact repeats; similarity is loosened (D-0870).
- **The job piece** fits the job and the cell, and carries no real weapon. The keepsake is small, from the old life, in its old colour.
- **The restraints** match the dealt pieces and collar, in the house wording. Watch for a chain on a light row and for leather.

Do not change the dealt fields, except by moving a whole bundle as `brief.md` allows. Run `python3 experiments/E-0359-*/check.py <tables>` after your edits until every table is ok.

Write your changes to `critic-<gender>.json`: an object `{ "<id>": "what changed and why" }`. Report how many rows changed and the three worst finds. Edit only your gender's nine tables and your critic file, and commit nothing.
