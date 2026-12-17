# Offline thrall art

After production, follow the [private source archive handoff](../../../tools/art-archive/README.md) for completed sets, including holds. Restore original PNGs before a replay.

[D-1253](../../../docs/decisions/D-1253-five-shared-thrall-looks-per-race-gender-and-skill-mapped-ac.md) gives each race, gender and top skill five shared looks. Combat classes share their looks across styles. The disposition table maps all thirty dispositions, including the Dangerous → Violent alias. [Schema](schema.md) documents the written concept, fourteen poses, restraints and stock source references. [E-0497](../../../experiments/E-0497-five-shared-thrall-concepts-and-pose-tables-with-thirty-disp/README.md) covers the table audit and pilot.

Designer-picked live art can add a shared option after the five authored looks. Retain its exact art and spec, add its record to `looks.json` with `designerApproved: true` and `approvedDispositions`, and register delivered files in `../merc-looks/installed.json`. The builder preserves these additions after auditing the original five; it validates their disposition/restraint eligibility and keeps every original option. The runtime uses only the selected disposition's installed set, falling back to the existing stock art when it is unavailable. Preserve the look in the live inspiration pool as well (D-1103 point 1369).

## Splash concept columns

Follow the [original merc splash writing and review procedure](../merc-looks/splashes.md). Write a freeform plan and action per new ID in `splash-directions.json`. Plan by race and gender, then review the same job across all tables. Keep the separate sprite poses and earlier prepared requests intact.

The catalog stores `splash` for the character's pose and `vignette` for their surroundings. Work and combat actions appear alongside the existing personal poses. D-1273 uses the objects and setting to paint a complete opaque scene to all edges of the splash panel. Vignette proposals on retained stock and pilot looks carry no change to their original specs, images or receipts. Build and check the catalog with `node v6/tools/thrall-looks/build-table.mjs` and `--check`; E-0501's audit exports both splash columns and retained-art status.

For the 283 untouched combat looks in the arena correction, the top combat skill supplies the gladiator work poses and carried equipment (D-1103 points 1518–1519). The gladiator role is independent of the splash location. Dull dyes apply to the rags, and skin, fur and scales retain their vivid natural colors. The builder applies the fixed cohort after auditing the original assignments and before adding approved live art. Stock swatches come from the retained palette record so proposal-table recolors carry forward only to future art.

[E-0550](../../../experiments/E-0550-dark-fantasy-designs-for-undrawn-recovery-looks/README.md) changes only 210 undelivered designs. After the arena pass, the builder applies `dark-arena.json` and `dark-work.json` by exact ID. Each record gives one visible outfit detail on the existing clothes and a setting for the full painting. Keep the setting separate from the pose. The same clothing appears on the sheet. The setting belongs only on the splash. Do not extend this list by reassessing live availability or replacing a captured request.

[E-0552](../../../experiments/E-0552-vary-unit-splash-locations-independently-of-occupation/README.md) stages 49 unprepared gladiators from `gladiator-locations.json`. Match the action to the location. Keep movement limits and the original expression. The final checker counts distinct places within groups and across each combat class. New IDs use the shared location dealer in `../merc-looks/location-pool.mjs`. Rebuilds preserve previous locations. Run `node v6/tools/thrall-looks/build-table.mjs --check` for the catalog and `v5/node_modules/.bin/tsx experiments/E-0552-*/check-scenes.mts` for the rollout.

## Prepare and inspect

Run from the repository root. Give every fresh look and its replacements separate work directories.

```sh
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts --audit
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts LOOK_ID WORK_DIR --inset-thrall-gear
```

The fresh production profile uses the inset layout and `thrall-gear-v1`. The written outfit, carried kit and restraints govern the sheet. The preparer writes the full splash and sheet prompts, authored concept, resolved spec, original-size template, SHA-256 manifest and word counts. A rerun verifies that directory's exact prepared inputs and returns. For a stock row, use the original set and source named in its record. Frozen jobs keep their original preparation profile and exact prepared bytes.

**Before drawing a fresh splash**, inspect the actual `splash-prompt.txt`. It must specify a square 1024 × 1024 (1:1) combined canvas, a painted 768 × 1024 (3:4) left panel, one cyan separator at 75% and four portraits in the right 256 pixels. Trial the active worker before bulk generation. Check the native aspect ratio, divider and exported card crop in code before drawing a sheet. Hold mismatches and keep the original. A saved prompt can predate this rule. Preserve it and prepare a fresh version for corrected draws. [Offline splash dimensions](../../../docs/design/unit-art.md#offline-splash-dimensions).

Use the prepared prompts verbatim. New event-style requests ending with a magenta portrait Background line use opaque capture. E-0450's `draw-pair.sh` calls E-0557's `draw-opaque.sh` to keep `splash.opaque-v1.png` intact, key only the right column into `splash.png` and record both hashes in `splash.opaque-v1.proof.json`. Keep both PNGs, the proof and the input and source checksums. Run the existing geometry and face checks before continuing. Preserve earlier alpha requests and their original source format. Attach the prepared template first and the admitted splash second for the opaque sheet. The sheet carries the fourteen authored cell descriptions, the accepted sprite ink and effects lines, and the magenta Background line last. Retain `splash.png` and the native `sheet.png`, with prompt, reference and attempt receipts.

Fresh collar descriptions vary between "loose" and neutral collar wording (D-1267). Both forms keep the collar at the collarbones with space at the throat (D-0863). Use the catalog wording in the outfit, with the authored materials, restraint pieces and functional limits. The builder alternates the wording within groups. Saved inputs and retained art keep their original versions.

## Check and review

```sh
python3 v6/tools/thrall-looks/thrall_review.py prepare WORK_DIR
python3 v6/tools/thrall-looks/thrall_review.py read WORK_DIR
python3 v6/tools/thrall-looks/thrall_review.py verify WORK_DIR
```

After the sheet is admitted and its exact hash is bound to the successful source outcome, save the sheet-hash-bound `native-edge-policy.json` described in the [shared merc procedure](../merc-looks/README.md#produce-one-new-look). The fresh production controller writes that marker automatically.

The prepare stage checks native modes, keying, layout, alpha, delivery geometry and motion through the shared cutter. It stages the actual larger clean sprite view and its layout sidecar, an idle ruler, the numbered effects boards including the cropped attack, and a standing ruler board when needed. A native splash crop with alpha endpoints 0 and 254 can yield a separate exact WebP that raises 254 to 255. Its original crop and native PNG stay with the derivation receipt. Every other export retains its bytes.

Fresh jobs default to `obvious-defects-v1` (D-1266), the same visual threshold used for mercs. The five categories cover obviously malformed anatomy or an impossible pose, clipping through the figure or its clothing or held gear, missing or corrupted sprites, unmistakably wrong character, and SFW violations. Minor pose, clothing and kit differences pass. Identical sprites across distinct required actions still hold in code. Subtle A/B differences pass. The authored gear and restraints govern source preparation. One combined subscription Luna-medium request returns visual findings, height and anchors. Report the exact frame and visible reason for clear defects and null when clear or uncertain. Frozen jobs retain their recorded profile, including `thrall-authored-v1`, and their original receipts. Visual review of splash and faces remains pending. The verify stage binds all nineteen reviewed WebPs, the FX sidecar and the spec. Publish passing media before a registry or verified-index entry.

## Archived bounded pilot

The E-0497 runner covers Wolfkin man Cooking and Dragonkin woman Magic. It freezes five IDs and thirty disposition assignments for each group and reuses eligible stock. It stages at most ten fresh looks, twenty source requests and ten combined reviews. It uses the known Node 22 and Codex CLI with ChatGPT subscription login. The ordinary prepare action invokes no models. Review the complete pilot prompts and plan before launching its one-shot run.

```sh
python3 experiments/E-0497-*/pilot.py prepare
python3 experiments/E-0497-*/pilot.py run --plan-sha256 REVIEWED_HASH
python3 experiments/E-0497-*/pilot.py status
python3 experiments/E-0497-*/pilot-gallery.py NEW_GALLERY_DIR
```

The E-0497 raw store keeps role requests and outcomes and account-wide start and end window readings. The run stops on a usage refusal or an indeterminate attempt. Held looks stay in the pilot gallery with their status and disposition assignments. The gallery copies the exact sprite strip attached to the combined review and the delivered splash and face WebPs into a local bundle. The code-only `pilot-preflight.py` runs the actual cut and evidence path on retained source files with a recorded answer in place of a provider call.
