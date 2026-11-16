# Brief: write the unit art specs (poses) for one human table (E-0354)

This is step 2 of 3 for the four human races' unit art. Step 1, the character tables, is done: `table/<race>-<gender>.json`. You fill the pose writer's half of one table's 45 specs (one race and gender), in `specs/<race>-<gender>.json`. Each spec becomes two images on the OpenAI image model: a splash with four faces, then a 14-box sprite sheet drawn from the splash. E-0206 `prompt-final.mjs` builds both prompts from the spec. The images are generated straight from your text, so every word you write is what gets drawn. **No image or API calls**; a later step generates them.

## Read first, in full

1. **E-0213's writer brief** (`experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/writer-brief.md`). It describes the same job for the earlier 540 specs: what to fill, the helper fields (`_kit`, `_companion`, `_beast`, `_flushed`), the variety plan (`_plan`), the check, and "Lessons from the first tables". **Every rule there applies.** Where this brief differs (the paths, the bulge, the human-race fields), this brief wins. Read everything that brief lists, except that the table is now this experiment's `table/` and the bulge rule is D-0838, not D-0588.
2. **`experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md`**: **the binding rules**, updated for this round (the human races, the bulge, body hair). Read all of it.
3. **E-0213's README Result section.** It lists the lessons of the variety pass and the image checks: what repeated at scale, and what drew wrong.
4. **`experiments/E-0213-.../work-redo/brief.md`**: the real job of each work trade in its building. Work is the trade's job, not exercise, reading for oneself, or upkeep of one's own weapon.
5. **This experiment's `brief.md`**: the table rules. Above all, read the race's section for what its people look like and wear.
6. **E-0213's finished specs for the same keys** (`experiments/E-0213-.../specs/<race>-<gender>.json` for elf, orc, catkin, wolfkin and dragonkin, also copied into this experiment's `specs/`). Your race must take its own pictures, not theirs. A cross-race variety reviewer compares each key's 18 rows (9 races × 2 genders) after you.

## Your files

Your specs file holds one skeleton per table row (`build-skeletons.py`). The `_sheet` block carries the row's sheet fields for you: `heritage`, `skin`, `look`, `body_note`, `dress`, `bulge`, `body_hair` (Northern men only), persona, twist and family. It is not sent to the model.

A few rows start from one of the 8 sample specs the designer reviewed (`_sample`). Keep their poses, and bring their text in line with the final table row and the current rules.

## What is new for the human races

- **`face` opens with `look`**, which begins "a <people> face:" ("a Nordic face:", "a Korean face:", "a Polynesian islander face:"). `prompt-final.mjs` copies that opener into the subject as the merc's people ("an attractive slavic frost countess, a Slavic woman, with ..."). So the opener must be a people the image model knows, never a role ("a desert-dweller face" is wrong; "a Bedouin desert face" is right). Keep the look's features and skin colour.
- **`body` carries `body_note`**: the build phrase from `_sheet.body`, then the skin on the bare body in words ("a broad sun-browned chest", "pale freckled shoulders"). The skin colour is said in both `face` and `body`. The designer: "the looks / body / somewhere for human also should indicate their skin color / race".
- **Body hair:**
  - **Northern men:** body hair only as `_sheet.body_hair` says. `standard` is thick chest and body hair; `light` is a light dusting or a trail; `no` is no hair words at all.
  - **Western, Eastern and Southern men:** no body-hair words at all, neither hairy nor smooth. The image model decides.
  - Beards are separate and fine for everyone.
- **The bulge (D-0838; men):** `_sheet.bulge` is `none` or `large`.
  - **Large:** `clothes` carries the fixed phrase word for word, right after the lower garment: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape".
  - **None:** no bulge words at all.
  - **Nothing covers the front on a large man:** no apron, tabard, flap or sash end, and a belt is "with nothing hanging from it".
  - **His splash keeps the front in view:** legs apart, no tucked leap or crossed legs, no raised knee, nothing held across the hips.
  - The phrase is for the splash only; the sprite prompt strips it, so write it exactly.
- **Dress and heritage:** a merc in another culture's dress keeps their own people's looks.
- **Tall headgear and back ornaments** (hussar wings, a tall kokoshnik or crown, a banner on the back) cross the top line of the narrow sprite boxes. Keep them at most a hand above the head; if the table makes one taller, shorten it in `clothes` and say so in your report.
- **No second figure by wording** (found by the writers): "the foe", "the enemy", "his opponent" in a pose can draw an enemy in the box (say "to the right"); a work pose naming another person ("a recruit's sleeve") draws that person; "stiletto" alone draws a shoe ("stiletto dagger").
- **Clothes fixes for SFW** (an opaque underskirt under sheer cloth, shorts under a high slit, a bodice under a clingy top, a short skirt over tight breeches) go in `clothes`, as the rules ask. List each one in your report so the table can be synced.

## Variety

Plan each table before writing (`_plan`, as in E-0213). Then go wider than E-0213 did, using the lessons in its README:
- 11 of 12 bow idles were one pose.
- Most rests were eating.
- Fire mages all made the same fire stream.
- Roguery attacks were all a dagger lunge.
- The same blown kiss, bow or curtsy came up again and again.
- The same white-circle-eyes shocked face, and the same "Hah?!", came up again and again.
- The square feet-apart, hand-on-hip idle opened most idles.

Before you settle a key, read the other races' specs for that key and pick a different picture. If the same race's other gender is already written, your row on a key also takes a different picture from theirs.

## Check

From the repo root, run `node experiments/E-0354-*/spec-check.mjs <race>-<gender>` until your table shows 0 errors. Read the warnings and fix the real ones. Then read your files against the rules yourself, for what code can't see:
- one cell per narrow pose, with the weapon and any animal inside it;
- one gaze;
- the same clothes in every pose but hurt;
- facing right;
- no second people and no scenery;
- adults only, SFW, and opaque structural covers where they count.

Keep your helper scripts in `raw/pose-<race>-<gender>/` (gitignored), your own folder. Write only your one specs file. Other writers work on other tables at the same time.

## Report

Keep it short: rows written, errors left (should be 0), and anything you could not resolve, or a sheet problem you noticed (say what it is; don't change the table). The files are the result.
