# Offline thrall art

> **The design rules for merc and thrall art are in [docs/design/unit-art.md](../../../docs/design/unit-art.md)** (the rules for every picture: [art.md](../../../docs/design/art.md); D-1103 point 1689). This page describes the tools and files of the earlier tables, before the complete regeneration of 2026-12-17.

After production, follow the [private source archive handoff](../../../tools/art-archive/README.md) for completed sets, including holds. Restore original PNGs before a replay.

[D-1253](../../../docs/decisions/D-1253-five-shared-thrall-looks-per-race-gender-and-skill-mapped-ac.md) gives each race, gender and top skill five shared looks. Combat classes share their looks across styles. The disposition table maps all thirty dispositions, including the Dangerous → Violent alias. [Schema](schema.md) documents the written concept, fourteen poses, restraints and stock source references. [E-0497](../../../experiments/E-0497-five-shared-thrall-concepts-and-pose-tables-with-thirty-disp/README.md) covers the table audit and pilot.

Designer-picked live art can add a shared option after the five authored looks. Retain its exact art and spec, add its record to `looks.json` with `designerApproved: true` and `approvedDispositions`, and register delivered files in `../merc-looks/installed.json`. The builder preserves these additions after auditing the original five; it validates their disposition/restraint eligibility and keeps every original option. The runtime uses only the selected disposition's installed set, falling back to the existing stock art when it is unavailable. Preserve the look in the live inspiration pool as well (D-1103 point 1369).

## Splash concept columns

The splash rules (the moment, the place apart from the job, the full painted scene, the location check): [unit-art.md](../../../docs/design/unit-art.md) sections 6 and 9.

## Prepare and inspect

Run from the repository root. Give every fresh look and its replacements separate work directories.

```sh
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts --audit
v5/node_modules/.bin/tsx v6/tools/thrall-looks/prepare.ts LOOK_ID WORK_DIR --inset-thrall-gear
```

The fresh production profile uses the inset layout and `thrall-gear-v1`. The written outfit, carried kit and restraints govern the sheet. The preparer writes the full splash and sheet prompts, authored concept, resolved spec, original-size template, SHA-256 manifest and word counts. A rerun verifies that directory's exact prepared inputs and returns. For a stock row, use the original set and source named in its record. Frozen jobs keep their original preparation profile and exact prepared bytes.

**Before drawing a fresh splash**, inspect the actual `splash-prompt.txt`. It must specify a square 1024 × 1024 (1:1) combined canvas, a painted 768 × 1024 (3:4) left panel, one cyan separator at 75% and four portraits in the right 256 pixels. Check for the shared [15° turn toward image left](../../../docs/design/unit-art.md#7-the-faces-picture-stage) in the portrait column (pt 1806). Trial the active worker before bulk generation. Check the native aspect ratio, divider and exported card crop in code before drawing a sheet. Hold mismatches and keep the original. A saved prompt can predate this rule. Preserve it and prepare a fresh version for corrected draws. [Offline splash dimensions](../../../docs/design/unit-art.md#offline-splash-dimensions).

Use the prepared prompts verbatim. New combined splash and portrait requests use native transparency (D-1103 point 1787). E-0450’s `draw-pair.sh` requests alpha for the PNG. Preserve face transparency and export the full painted left panel opaque. Keep the existing geometry and face checks. Previously prepared magenta portrait requests retain their original capture mode and both PNGs, hashes and proof. Attach the prepared template first and the admitted splash second for the opaque sheet. The sheet carries the fourteen authored cell descriptions, the accepted sprite ink and effects lines, and the magenta Background line last. Retain `splash.png` and the native `sheet.png`, with prompt, reference and attempt receipts.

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
