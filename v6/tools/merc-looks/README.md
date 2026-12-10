# Offline merc art

`mapping.json` maps the race and gender, top skill, and canonical primary archetype to one look ID. The race keys use the art spelling `catkin`, and skill keys use lowercase with hyphens. `looks.json` contains the concept and its source references. The E-0450 table builder generates both files. `installed.json` lists verified sets that can be used in the game. Asset bases are relative to the public asset root.

## Produce one new look

Run from the repository root. Use a separate work directory for each look and keep native PNG sources under E-0450's shared `raw` directory.

```sh
v5/node_modules/.bin/tsx v6/tools/merc-looks/prepare.ts LOOK_ID WORK_DIR
```

Give the Sol image tool the prepared painted splash prompt with transparency enabled. Save the original image as `splash.png`. For the opaque magenta sprite sheet, attach `template.png` first and the generated `splash.png` second. Give Sol the prepared sheet prompt verbatim with transparency disabled and save the native result as `sheet.png`. E-0450's `draw-pair.sh` runs this pair on the Codex subscription.

```sh
python3 v6/tools/merc-looks/cut.py WORK_DIR
python3 v6/tools/merc-looks/cut.py WORK_DIR --vision
python3 v6/tools/merc-looks/review.py WORK_DIR
python3 v6/tools/merc-looks/install.py --install-look LOOK_ID WORK_DIR
```

The native cut applies the live magenta keyer before checking cyan separators, frame boundaries, scale and alpha. It also reads archived sheets drawn with native alpha. It preserves the input PNGs and records any removed near-transparent canvas or guide pixels. A wide or tall pose can reduce the common canvas scale for all sprites. The registry stores the effective canvas height as `drawnCm` and the authored height as `cm` so the game can compensate. The second run calibrates height and effects with Luna medium using the Codex subscription. The numeric range for authored standing frames is 90–110% of idle. A sole standing-height hold adds exact-crop rulers to the same delivered Luna review. It clears only when the complete measured head-to-ground ratio interval is inside the same range, the body remains in scale and grounded, and every other check passes. The report keeps the original pixel-height flags and the measured ratio bounds. Seated, kneeling, and crouched poses use the same cut scale and are checked for grounding and body proportions in the delivered review. Legacy raw layout diagnostics remain in past reports. With `--recheck-legacy-scale`, review.py can re-evaluate a hold caused only by the old standing-height question, using the original source checkpoint and previously reviewed asset hashes. The new report retains the original verdict in its audit trail. The game-size review checks the actual sprites, A/B movement, body-scale consistency and grounding, splash, faces and traceable outfit. Publication checks reviewed asset hashes and effect-sidecar sizes, then updates the registry after all assets are present. Any partial file installation can be retried with identical bytes.

The existing stock files stay at their existing paths. `install.py --check-stock` verifies the mapped source exports and effects sidecars. `--install-stock` also registers every passing stock row.

By default, fresh game assets live in `~/airaider-assets/v6/merc-looks`. The publisher creates `v5/public/img/units/shared` as a link to that store. The other clones use the same link. Vite falls back to the stock look if the shared files are unavailable. `--public` and `--registry` support verification against a different asset root and registry.

The motion precheck compares game-size A/B frames at common ground with a one-pixel horizontal torso adjustment. It records silhouette and visible painted change. Only pairs under both near-duplicate bounds are held mechanically. Larger differences can come from cloth or texture, so the delivered review still checks purposeful movement in each pair.

For a completed look held by the former upright check on an authored lowered work pose, run `python3 v6/tools/merc-looks/reconcile_lowered_work.py DRAW_DIR` to list eligible matches. Add `--install` to publish the exact reviewed files. The script checks the original source checkpoint, recorded visual verdict and asset hashes. It leaves first-attempt reports, assets and result markers in place and writes a separate reconciliation record.

## Repair only approved poses

For one idle-B repair, put the provider PNG at `repair/idle-b/replacement.png` inside the original look directory and run `python3 v6/tools/merc-looks/repair.py LOOK_DIR NATIVE_PNG --install`. The repair keeps the calibrated idle-A ground and scale, updates idle B and its effects only, and runs a fresh delivered review before publication.

For a compact multi-pose patch, place the one provider PNG at `repair/<patch-id>/replacement.png` with `patch.json` beside it, and add `--patch PATCH_JSON` to that command. The manifest names the recorded triage plan and maps approved roles to non-overlapping native pixel boxes in left, top, right, bottom order with exclusive right and bottom. Keep transparent space between poses. The assembler verifies the original plan hashes and complete set, uses a common scale registered to the retained pose geometry, and refreshes only the repaired FX frames and dependent arcs. A failed review holds the assembled patch. The first-attempt source, reports, and unaffected exports are retained.
