# Offline merc art

`mapping.json` maps the race and gender, top skill, and canonical primary archetype to one look ID. The race keys use the art spelling `catkin`, and skill keys use lowercase with hyphens. `looks.json` contains the concept and its source references. The E-0450 table builder generates both files. `installed.json` lists verified sets that can be used in the game. Asset bases are relative to the public asset root.

Combat uses `style-mapping.json` to share six slots per race, gender and fighting style within the unit's actual combat class. Each style row stores the six concept IDs, the current archetype assignment digits and the original three-slot assignment digits. A null ID points to the style's stock set. Pending art can show a compatible installed look from the same style. The archived E-0450 combat rows and E-0473 concepts keep their source identities.

Designer-approved playtest art can extend a style beyond its six generated options. Keep its concept in `looks.json` with `designerApproved: true`, `sixLook: false`, its race, gender, skill and style, and the eligible `archetypes`. The builder retains that concept, appends its ID after the six options and assigns those archetypes to it. Existing option IDs and original fallback assignments remain intact. Also add its written look to the live inspiration pool in `v5/src/unitart/data/pools.json`, and retain the exact source art and approval record when publishing the installed set.

Approved work looks extend their skill's five options with `styleLook: false` and the same approval and identity fields. Both catalog builders retain these extra concepts and reapply their declared archetypes in `mapping.json`. Original work concept IDs remain intact. The builders preserve approved look text outside the generated splash-scene pass; the delivered `.spec.json` retains the exact selected art's source specification.

For a work-art promotion, run `v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts --approved-work-only` from the repository root. This reapplies only the approved work archetypes in `mapping.json`; it leaves the concept catalog and combat mappings unchanged.

Rebuild the six-look catalog from the repository root with `v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts`. The builder retains all six IDs and stored work choices. E-0487's tracked face corrections distinguish reused facial identities while retaining their original complexion, fur or scale colors. Specific visual affinities match eligible archetypes to suitable concepts. The current preparation renderer selects building-work motion and equipment handling from the authored kit.

## Splash concept columns

Each `looks.json` row has its authored splash pose in `action` and a separate `vignette` with the place and objects around the figure. Most vignettes use a painted room or outdoor fragment that reaches close to the splash edge and fades to transparency. The short `a small …` proposals use a compact setting. Optional `splashScene` metadata records a revised work or combat phase and framing posture. The preparer passes the two columns to `poses.splash` and `vignette`; the sprite cells continue to use their own pose and gear fields.

All vignette descriptions are proposals for future fresh art, including stock, published, and designer-approved looks. Keep those exact source images and prepared specs. The table-only regeneration command `node v6/tools/merc-looks/build-splashes.mjs` updates the concept file without changing mappings, scheduling image requests, or replacing an export. Add `--check` to verify a deterministic rebuild. E-0501's `audit-scenes.py` builds the full table CSV and per-ID provenance report.

## Produce one new look

Run from the repository root. Use a separate work directory for each look and keep native PNG sources under E-0450's shared `raw` directory.

```sh
v5/node_modules/.bin/tsx v6/tools/merc-looks/prepare.ts LOOK_ID WORK_DIR
```

Give the Sol image tool the prepared painted splash prompt with transparency enabled. Save the original image as `splash.png`. For the opaque magenta sprite sheet, attach `template.png` first and the generated `splash.png` second. Give Sol the prepared sheet prompt verbatim with transparency disabled and save the native result as `sheet.png`. E-0450's `draw-pair.sh` runs this pair on the Codex subscription.

```sh
python3 v6/tools/merc-looks/sprite_review.py WORK_DIR
python3 v6/tools/merc-looks/install.py --install-look LOOK_ID WORK_DIR
```

The cutter keys the opaque sprite sheet, fits every pose to the same game canvas scale, and checks native separators, delivered alpha, and motion. Legacy native-alpha sheets remain readable. The combined Luna medium subscription read gives the idle height landmarks, effects anchors, and delivered sprite review. The effects views label every 0–10 grid line and give the wide attack its own row. Publication holds an attack whose head, chest, ground, or primary strike anchor fails the sprite mask. The game uses the resulting `drawnCm` to show the authored height while the exact reviewed WebPs stay fixed. The publisher records splash and portrait visual review as pending. Their code integrity checks still run. Native PNGs, prepared inputs, the prompt, and the read receipt stay with the work. Resume reuses the receipt when the inputs, export bytes, preview images, and policy hashes match.

The standing-height range is 90–110% of idle. A sole standing-height hold adds exact-crop rulers to the combined review. It clears only when the complete measured ratio interval is inside the range and every other check passes. The report retains the original height flags and the measured ratio bounds. Legacy `cut.py --vision` and `review.py` remain available for archived jobs and approved repairs. Publication verifies hashes and effects-sidecar sizes. A partial install can be retried with identical bytes.

The existing stock files stay at their existing paths. `install.py --check-stock` verifies the mapped source exports and effects sidecars. `--install-stock` also registers every passing stock row.

By default, fresh game assets live in `~/airaider/assets/v6/merc-looks`. The publisher creates `v5/public/img/units/shared` as a link to that store. The other clones use the same link. Vite falls back to the stock look if the shared files are unavailable. `--public` and `--registry` support verification against a different asset root and registry.

The E-0450 checkpoint verifies the recorded sprite review and matches the canonical game files to it. It pushes those media paths to the assets repository before publishing their registry entries on game main. Unrelated staged work stays staged. A blocked media push leaves the registry checkpoint pending while generation continues.

The motion precheck compares game-size A/B frames at common ground with a one-pixel horizontal torso adjustment. It records silhouette and visible painted change. Only pairs under both near-duplicate bounds are held mechanically. Larger differences can come from cloth or texture, so the delivered review still checks purposeful movement in each pair.

For a completed look held by the former upright check on an authored lowered work pose, run `python3 v6/tools/merc-looks/reconcile_lowered_work.py DRAW_DIR` to list eligible matches. Add `--install` to publish the exact reviewed files. The script checks the original source checkpoint, recorded visual verdict and asset hashes. It leaves first-attempt reports, assets and result markers in place and writes a separate reconciliation record.

## Corrected instructions and retained sources

E-0487 corrects future concept and sprite instructions. Existing art and prepared inputs remain unchanged. A complete work directory makes `prepare.ts` preserve its saved inputs, so a restart can reuse an earlier prompt. After the designer explicitly requests regeneration, prepare approved replacements in fresh version-specific directories and retain the original sources, prompts and receipts. Use the per-ID changed-role and prompt-hash evidence to select sprite-only or splash-and-sprite work. A text change does not prove the older picture failed. See [the regeneration handover](../../../experiments/E-0487-correct-combat-merc-concepts-and-pose-handling-before-regene/regeneration-handover.md).

## Repair only approved poses

For one idle-B repair, put the provider PNG at `repair/idle-b/replacement.png` inside the original look directory and run `python3 v6/tools/merc-looks/repair.py LOOK_DIR NATIVE_PNG --install`. The repair keeps the calibrated idle-A ground and scale, updates idle B and its effects only, and runs a fresh delivered review before publication.

For a compact multi-pose patch, place the one provider PNG at `repair/<patch-id>/replacement.png` with `patch.json` beside it, and add `--patch PATCH_JSON` to that command. The manifest names the recorded triage plan and maps approved roles to non-overlapping native pixel boxes in left, top, right, bottom order with exclusive right and bottom. Keep transparent space between poses. The assembler verifies the original plan hashes and complete set, uses a common scale registered to the retained pose geometry, and refreshes only the repaired FX frames and dependent arcs. A failed review holds the assembled patch. The first-attempt source, reports, and unaffected exports are retained.
