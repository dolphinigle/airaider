# Offline merc art

After production, follow the [private source archive handoff](../../../tools/art-archive/README.md) for completed sets, including holds. Restore original PNGs before a replay.

`mapping.json` maps the race and gender, top skill, and canonical primary archetype to one look ID. The race keys use the art spelling `catkin`, and skill keys use lowercase with hyphens. `looks.json` contains the concept and its source references. The E-0450 table builder generates both files. `installed.json` lists verified sets that can be used in the game. Asset bases are relative to the public asset root.

Combat uses `style-mapping.json` to share six slots per race, gender and fighting style within the unit's actual combat class. Each style row stores the six concept IDs, the current archetype assignment digits and the original three-slot assignment digits. A null ID points to the style's stock set. Pending art can show a compatible installed look from the same style. The archived E-0450 combat rows and E-0473 concepts keep their source identities.

Designer-approved playtest art can extend a style beyond its six generated options. Keep its concept in `looks.json` with `designerApproved: true`, `sixLook: false`, its race, gender, skill and style, and the eligible `archetypes`. The builder retains that concept, appends its ID after the six options and assigns those archetypes to it. Existing option IDs and original fallback assignments remain intact. Also add its written look to the live inspiration pool in `v5/src/unitart/data/pools.json`, and retain the exact source art and approval record when publishing the installed set.

Approved work looks extend their skill's five options with `styleLook: false` and the same approval and identity fields. Both catalog builders retain these extra concepts and reapply their declared archetypes in `mapping.json`. Original work concept IDs remain intact. The builders preserve approved look text outside the generated splash-scene pass; the delivered `.spec.json` retains the exact selected art's source specification.

For a work-art promotion, run `v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts --approved-work-only` from the repository root. This reapplies only the approved work archetypes in `mapping.json`; it leaves the concept catalog and combat mappings unchanged.

Rebuild the six-look catalog from the repository root with `v5/node_modules/.bin/tsx experiments/E-0473-*/build-style-table.ts`. The builder retains all six IDs and stored work choices. E-0487's tracked face corrections distinguish reused facial identities while retaining their original complexion, fur or scale colors. Specific visual affinities match eligible archetypes to suitable concepts. The current preparation renderer selects building-work motion and equipment handling from the authored kit.

## Splash concept columns

Follow the [original merc splash writing and review procedure](../merc-looks/splashes.md). Write a freeform plan and action per new ID in `splash-directions.json`. Plan by race and gender, then review the same job across all tables. Keep the separate sprite poses and earlier prepared requests intact.

[D-1103 point 1649 and E-0552](../../../experiments/E-0552-vary-unit-splash-locations-independently-of-occupation/README.md) separate the location from the job. The shared `location-pool.mjs` deals compatible venues to new IDs. The catalog builder checks `splashScene.location` and vignette text for repeated venues within a group. Write the pose without fixing a place unless the action depends on it. Keep necessary props, such as a smith’s anvil. Existing settings stay fixed. Run `node v6/tools/merc-looks/build-splashes.mjs --check` before preparing a new batch.

Each `looks.json` row has its authored splash pose in `action` and a separate `vignette` with the place and objects around the figure. D-1273 uses this field to paint a complete opaque scene to the edges of the splash panel. A small prop or setting can anchor the scene. Optional `splashScene` metadata records a revised work or combat phase and framing posture. The preparer passes the two columns to `poses.splash` and `vignette`; the sprite cells continue to use their own pose and gear fields.

All vignette descriptions are proposals for future fresh art, including stock, published, and designer-approved looks. Keep those exact source images and prepared specs. The table-only regeneration command `node v6/tools/merc-looks/build-splashes.mjs` updates the concept file without changing mappings, scheduling image requests, or replacing an export. Add `--check` to verify a deterministic rebuild. E-0501's `audit-scenes.py` builds the full table CSV and per-ID provenance report.

## Produce one new look

Run from the repository root. Use a fresh versioned work directory for each approved first attempt. The production preparation uses the inset layout and keeps the authored splash pose separate from its vignette. [D-1258](../../../docs/decisions/D-1258-fresh-offline-unit-art-uses-inset-layouts-and-one-source-bou.md) records the procedure.

```sh
v5/node_modules/.bin/tsx v6/tools/merc-looks/prepare.ts LOOK_ID WORK_DIR --inset-layout
```

**Before drawing a fresh splash**, inspect the actual `splash-prompt.txt`. It must specify a square 1024 × 1024 (1:1) combined canvas, a painted 768 × 1024 (3:4) left panel, one cyan separator at 75% and four portraits in the right 256 pixels. Trial the active worker before bulk generation. Check the native aspect ratio, divider and exported card crop in code before drawing a sheet. Hold mismatches and keep the original. A saved prompt can predate this rule. Preserve it and prepare a fresh version for corrected draws. [Offline splash dimensions](../../../docs/design/unit-art.md#offline-splash-dimensions).

Use the prepared prompts verbatim. New event-style requests ending with a magenta portrait Background line use opaque capture. E-0450's `draw-pair.sh` calls E-0557's `draw-opaque.sh` to keep `splash.opaque-v1.png` intact, key only the right column into `splash.png` and record both hashes in `splash.opaque-v1.proof.json`. Keep both PNGs, the proof and the input and source checksums. Run the existing geometry and face checks before continuing. Preserve earlier alpha requests and their original source format. For the opaque magenta sprite sheet, attach `template.png` first and the admitted `splash.png` second. Retain the original `sheet.png`, prepared inputs, ordered reference hashes and both source receipts. E-0450's `draw-pair.sh` runs each source role on the Codex subscription.

After the sheet is admitted and its hash matches the successful source outcome, save `native-edge-policy.json` in the same work directory. The fresh production controller writes this marker automatically. For a manual approved run with a saved outcome, the following command creates it once.

```sh
python3 - WORK_DIR <<'PYCODE'
from hashlib import sha256
import json
from pathlib import Path
import sys

work = Path(sys.argv[1])
sheet = sha256((work / 'sheet.png').read_bytes()).hexdigest()
outcome = json.loads((work / 'sheet-outcome.json').read_text())
if outcome['returncode'] or outcome['sha256']['sheet.png'] != sheet:
    raise SystemExit('The sheet must match its successful native draw receipt.')
policy = {'policy': 'registered-divider-blend-v1', 'sheet_sha256': sheet}
with (work / 'native-edge-policy.json').open('x') as output:
    json.dump(policy, output, indent=2)
    output.write('\n')
PYCODE
```

The cutter proves local blend against the registered cyan divider and the magenta background before removing qualifying artifacts from its working raster. The report binds the marker, native sheet hash and each removal. Retain the source PNG byte for byte. Native edge, clipping, alpha and motion checks still gate the delivered art.

```sh
python3 v6/tools/merc-looks/sprite_review.py WORK_DIR --prepare-only
python3 v6/tools/merc-looks/sprite_review.py WORK_DIR
python3 v6/tools/merc-looks/install.py --install-look LOOK_ID WORK_DIR
```

The first command checks the native images and the exact nineteen delivery WebPs in code and prepares the combined review attachments. Resolve code holds before proceeding. The combined subscription Luna-medium request uses the larger, ungridded `sprite-visual.png` for visual findings, the idle ruler for height, and the numbered effects boards for anchor measurements. The attack uses its own cropped board with coordinates mapped back to the full canvas. The optional standing board uses each flagged pose's native ruler. The visual layout sidecar binds the exact delivered sprite hashes and review crop. The receipt binds those bytes, attachment order, prompt and response. Fresh jobs default to `obvious-defects-v1` (D-1266). Its five visual categories cover obviously malformed anatomy or an impossible pose, clipping through the figure or its clothing or held gear, missing or corrupted sprites, unmistakably wrong character, and SFW violations. Report the exact frame and visible reason for each clear defect. Use null when clear or uncertain. Minor pose, clothing and kit differences pass. Identical sprites across distinct required actions still hold in code. Subtle A/B differences pass. Each version gets one combined image read. Visual review of the splash and portraits stays pending.

The standing-height range is 90–110% of idle. A sole standing-height hold clears only when the complete measured ratio interval is inside that range and every other check passes. The report retains the original size flags and measured bounds. The game uses `drawnCm` with the reviewed WebPs to show the authored height. Publish passing media before its registry row.

Frozen older jobs keep their existing preparation profile, source bytes and receipt format. Resume reuses a saved read when the exact inputs, delivery assets, attachments and policy hashes match. Legacy native-alpha inputs, `cut.py --vision` and `review.py` remain available for archived jobs and approved repairs.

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
