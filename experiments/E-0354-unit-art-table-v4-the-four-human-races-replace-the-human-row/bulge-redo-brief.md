# Brief: the bulge on 48 men of the other races (E-0354, D-0838)

The elf, orc, catkin, wolfkin and dragonkin men were drawn in E-0213 under the old bulge rule (D-0588: a subtle bulge, often under a hanging flap). D-0838 now gives a third of each table's bara, musclegut and bear men, plus two hunks, a `large` bulge with one fixed phrase. The designer: "youl have to retroactively also fix the existing races by adding bulges. the ones that have bulges will have to get their images redone later", and "the sprite should change too if splash changed because sprite is made based ont eh spaslh".

You revise only the 48 specs marked `_bulge_redo`, in `specs/elf-man.json`, `orc-man.json`, `catkin-man.json`, `wolfkin-man.json` and `dragonkin-man.json` (in this folder). Their splash and sheet are redrawn later from your text. **Every other spec in those files stays exactly as it is**: its image is final. The wolfkin greatsword vanguard (two-handed heavy) is large but keeps his image, so he is not marked and you don't touch him.

## Read first

- `experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md` in full, above all the bulge rule and its measured lessons.
- `docs/decisions/D-0838-*.md`.
- Each row's line in `table/<race>-man.json` (this folder), the character sheet.

## For each marked spec

1. **`clothes`:**
   - Remove every old bulge word ("a subtle bulge at the crotch", "full at the front", "pushed out round and full" and the like).
   - Put the fixed phrase word for word right after the lower garment: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape".
   - Clear the front: no apron, tabard, flap, front panel, sash end, faulds or tassets over the crotch. A belt is "with nothing hanging from it".
   - Keep everything else about the outfit, so the merc still reads as the same character.
   - If the lower garment can't show it (a robe, a kilt, a long tunic, a skirt of armor, very baggy trousers), change it to the nearest fitted one: fitted trousers or breeches, a loincloth, a breechclout, or chaps over shorts.
   - Measured: clear on wool trousers and on chaps over shorts. The designer's favourite was the orc smith's low-slung work trousers on a rope belt. It came out faint on very baggy trousers and on skin-tight shiny leather.
2. **`poses.splash`:** the front stays in view. Legs apart, the weapon beside the body, not across the hips. No tucked-legs leap, crossed legs or raised knee. Change the splash only if it hides the front, and then keep its energy and idea.
3. **The other poses:** change a line only where it names a garment you removed (a hurt line tearing the apron, an idle hooking a thumb in the sash). Sprite poses keep their moves. The sheet is redrawn from the new splash, and the sprite prompt strips the bulge phrase by itself.
4. **Body hair:** leave whatever the spec says.
5. Mark what you changed. Append to the spec a `_bulge_done` line: what changed in clothes and in which poses.

If the table row's `clothing` differs from the spec's `clothes` beyond the bulge words, the spec is the newer text: keep the spec's outfit.

## Check

From the repo root: `node experiments/E-0354-*/spec-check.mjs elf-man orc-man catkin-man wolfkin-man dragonkin-man`. Your 48 rows must show 0 errors. Unmarked rows may show old warnings or errors from before; leave those rows alone. Then confirm you changed nothing outside the 48 marked specs, for example with a diff against `experiments/E-0213-*/specs/<table>.json`.

Write only those five files. No API or image calls, no commits.

## Report

Keep it short:
- how many specs you changed in clothes only, and how many also in the splash or other poses;
- every lower garment you had to change, with the row;
- anything you could not resolve.
