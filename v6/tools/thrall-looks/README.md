# Offline thrall art

[D-1253](../../../docs/decisions/D-1253-five-shared-thrall-looks-per-race-gender-and-skill-mapped-ac.md) gives each race, gender and top skill five shared looks. Combat classes share their looks across styles. The disposition table maps all thirty dispositions, including the Dangerous → Violent alias. [Schema](schema.md) documents the written concept, fourteen poses, restraints and stock source references. [E-0497](../../../experiments/E-0497-five-shared-thrall-concepts-and-pose-tables-with-thirty-disp/README.md) covers the table audit and pilot.

Designer-picked live art can add a shared option after the five authored looks. Retain its exact art and spec, add its record to `looks.json` with `designerApproved: true` and `approvedDispositions`, and register delivered files in `../merc-looks/installed.json`. The builder preserves these additions after auditing the original five; it validates their disposition/restraint eligibility and keeps every original option. The runtime uses only the selected disposition's installed set, falling back to the existing stock art when it is unavailable. Preserve the look in the live inspiration pool as well (D-1103 point 1369).

## Splash concept columns

The catalog stores `splash` for the character's pose and `vignette` for their surroundings. Work and combat actions appear alongside the existing personal poses. The scenery varies from a few small objects to broad painted fragments with a transparent rim. Vignette proposals on retained stock and pilot looks carry no change to their original specs, images or receipts. Build and check the catalog with `node v6/tools/thrall-looks/build-table.mjs` and `--check`; E-0501's audit exports both splash columns and retained-art status.

## Prepare and inspect

Run from the repository root. Give every fresh look and its replacements separate work directories.

```sh
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts --audit
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts LOOK_ID WORK_DIR
```

The preparer writes the full splash and sheet prompts, authored concept, resolved spec, original-size template, SHA-256 manifest and word counts. A rerun verifies that directory's exact prepared inputs and returns. For a stock row, use the original set and source named in its record.

The painted splash uses transparent output and includes four faces. Attach the prepared template first and its native splash second for the opaque sheet. The sheet carries the fourteen authored cell descriptions, the accepted sprite ink and effects lines, and the magenta Background line last. Retain the native results as `splash.png` and `sheet.png`, with prompt, reference and attempt receipts.

## Check and review

```sh
python3 v6/tools/thrall-looks/thrall_review.py prepare WORK_DIR
python3 v6/tools/thrall-looks/thrall_review.py read WORK_DIR
python3 v6/tools/thrall-looks/thrall_review.py verify WORK_DIR
```

The prepare stage checks native modes, keying, layout, alpha, delivery geometry and motion through the shared cutter. It produces the exact sprite strip, height ruler and effects boards. A native splash and its crop with alpha endpoints 0 and 254 can yield a separate exact WebP that raises 254 to 255. The first crop and native PNG stay with the derivation receipt. Every other export retains its bytes. The read stage uses the saved code evidence and makes one subscription Luna-medium request for height, effects anchors and sprite quality, including functional restraints and effect-free sprite ink. It preserves the exact request and answer. The verify stage checks the nineteen reviewed exports and FX sidecar. Visual review of the splash and faces stays pending.

## Bounded pilot

The E-0497 runner covers Wolfkin man Cooking and Dragonkin woman Magic. It freezes five IDs and thirty disposition assignments for each group and reuses eligible stock. It stages at most ten fresh looks, twenty source requests and ten combined reviews. It uses the known Node 22 and Codex CLI with ChatGPT subscription login. The ordinary prepare action invokes no models. Review the complete pilot prompts and plan before launching its one-shot run.

```sh
python3 experiments/E-0497-*/pilot.py prepare
python3 experiments/E-0497-*/pilot.py run --plan-sha256 REVIEWED_HASH
python3 experiments/E-0497-*/pilot.py status
python3 experiments/E-0497-*/pilot-gallery.py NEW_GALLERY_DIR
```

The E-0497 raw store keeps role requests and outcomes and account-wide start and end window readings. The run stops on a usage refusal or an indeterminate attempt. Held looks stay in the pilot gallery with their status and disposition assignments. The gallery copies the exact sprite strip attached to the combined review and the delivered splash and face WebPs into a local bundle. The code-only `pilot-preflight.py` runs the actual cut and evidence path on retained source files with a recorded answer in place of a provider call.
