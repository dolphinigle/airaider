# Offline merc art

`mapping.json` maps the race and gender, top skill, and canonical primary archetype to one look ID. The race keys use the art spelling `catkin`, and skill keys use lowercase with hyphens. `looks.json` contains the concept and its source references. The E-0450 table builder generates both files. `installed.json` lists verified sets that can be used in the game. Asset bases are relative to the public asset root.

## Produce one new look

Run from the repository root. Use a separate work directory for each look and keep native PNG sources under E-0450's shared `raw` directory.

```sh
v5/node_modules/.bin/tsx v6/tools/merc-looks/prepare.ts LOOK_ID WORK_DIR
```

Give the Sol image tool the prepared splash prompt with transparency enabled. Save the original image as `splash.png`. For the sheet, attach `template.png` first and the generated `splash.png` second. Give Sol the prepared sheet prompt verbatim with transparency enabled and save the native result as `sheet.png`. E-0450's `draw-pair.sh` runs this pair on the Codex subscription.

```sh
python3 v6/tools/merc-looks/cut.py WORK_DIR
python3 v6/tools/merc-looks/cut.py WORK_DIR --vision
python3 v6/tools/merc-looks/review.py WORK_DIR
python3 v6/tools/merc-looks/install.py --install-look LOOK_ID WORK_DIR
```

The native cut checks the cyan separators, frame boundaries, scale and alpha. It preserves the input PNGs and records any removed near-transparent canvas or guide pixels. A wide or tall pose can reduce the common canvas scale for all sprites. The registry stores the effective canvas height as `drawnCm` and the authored height as `cm` so the game can compensate. The second run calibrates height and effects with Luna medium using the Codex subscription. Raw layout diagnostics remain in the report. Whole silhouettes and standing scale are still required on the cut strip. The game-size review checks the actual sprites, A/B movement, splash, faces and traceable outfit. Publication checks reviewed asset hashes and effect-sidecar sizes, then updates the registry after all assets are present. Any partial file installation can be retried with identical bytes.

The existing stock files stay at their existing paths. `install.py --check-stock` verifies the mapped source exports and effects sidecars. `--install-stock` also registers every passing stock row.

By default, fresh game assets live in `~/airaider-assets/v6/merc-looks`. The publisher creates `v5/public/img/units/shared` as a link to that store. The other clones use the same link. Vite falls back to the stock look if the shared files are unavailable. `--public` and `--registry` support verification against a different asset root and registry.
