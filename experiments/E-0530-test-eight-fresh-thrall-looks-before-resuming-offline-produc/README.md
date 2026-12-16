---
id: E-0530
title: Test eight fresh thrall looks before resuming offline production
date: 2026-12-15
status: done
type: lab
question: Does the current obvious-defects procedure yield a good enough eight-look thrall pilot to reopen bulk production?
verdict: Eight sets drawn, five archived, four installed and verified. Bulk uses a new background check before vision.
decisions: [D-1270]
commit:
---

## Question

Can the updated D-1266 procedure produce usable thrall sets while keeping clear visible defects and clipping on hold? The designer, verbatim: "only clips or obvious mistakes shouldnt pass???" / "ok go ahead and test. if it looks good, go ahead and do the thrall image work."

## Setup

Freeze eight untouched first-attempt thrall looks and their exact prompts, runtime and review policy. Use the E-0508 supervised receipt workflow with disjoint workers and one publisher. Run source and delivery code gates, then one combined subscription Luna-medium review per eligible sheet. Paid API budget is zero. Keep all original art, role outcomes and review receipts.

## Result

The service started Dec 15 at 10:02:44 UTC (17:02:44 WIB). Source requests ran from 10:02:46 to 10:08:04 UTC. The final native admission was at 10:09:31 UTC and the finish receipt at 10:10:44 UTC (17:10:44 WIB). All 16 source requests returned native PNGs. There were seven combined Luna-medium requests and seven saved responses, including one malformed response. No read was repeated. The pilot used the existing Codex subscription and cost **$0.00 in paid API charges**. The preflight account-wide usage meter was 25% used. It does not isolate pilot subscription usage.

| Look | Pipeline outcome | Game installation |
| --- | --- | --- |
| Catkin woman Cooking-5 | Verified and archived. The later code audit found a retained magenta patch in Leisure. | Excluded |
| Dragonkin man Crafting-2 | Sprite hold. Work B measured 84.1% of idle in the native report and its standing landmarks did not clear the gate. | Held |
| Orc woman Artistry-3 | Native hold. Celebrate touched its cell edge, so the look stopped before vision. | Held |
| Easterner man Tailoring-3 | Sprite hold. The saved response was invalid JSON. | Held |
| Elf woman Mining-3 | Verified and archived | Installed |
| Westerner man Doctor-4 | Verified and archived | Installed |
| Wolfkin woman Alchemy-5 | Verified and archived | Installed |
| Southerner man Smithing-4 | Verified and archived | Installed |

Six usable responses had no obvious-defect flags. Portrait and splash visual review remain pending. The production receipt records five archived deliveries of 21 files each. Four installed on Dec 15 at 17:15:25 WIB with media commit `bccdf194455b578c98361e8d8bcf604da3a53542` and registry commit `e8a2bf9fa9146c86dfcc97b9bd80f50d02e4ef72`. All 84 runtime files matched their delivery hashes. The game selected the correct IDs and installed bases for all 11 mapped disposition entries. Capture SHA-256 `3e78a9a8f4d483e1828a71dcc283ce34e967449b4afa3165e272aedcc5f3d261`, the terminal receipt, exact archived deliveries and combined review evidence are under E-0508/raw/fresh-thrall-pilot-v1/.

The post-run code audit covered 112 sprite exports from all eight looks. Catkin Leisure alone had strict retained-key hits: 515 fully opaque pixels by the E-0462 detector. The native replay found a corresponding 405-pixel component bounded by a dark ring that the pocket keyer skipped at its 400-pixel cap. The broad hue signal also appeared in unrelated exports. A scratch, in-memory cap probe cleared the leisure residue with changes confined to that native cell. The probe supplies evidence for a gate and did not change the source, deliveries or reviews. See [audit_pilot_magenta.py](audit_pilot_magenta.py) and raw/magenta-residual-audit/.

From the repository root, reproduce the code-only audit with the frozen pilot retained:

```sh
python3 -B experiments/E-0530-*/audit_pilot_magenta.py \
  "$(realpath experiments/E-0508-*/raw)/fresh-thrall-pilot-v1" \
  "$(realpath experiments/E-0530-*/raw)/magenta-residual-audit/replay.json"
```

## Verdict

Proceed under D-1270. The four installed sets cover four different trades and both the middle and heavy categories of gear. The early holds came from separate size, edge and response checks. The new production gate checks final sprite exports for retained background before their first combined review. Its chosen threshold is 64 connected pixels with alpha at least 250 matching the strict E-0462 detector. Replaying all 112 sprites caught only the Catkin Leisure defect. Keep ambiguous patches on hold. Preserve the Catkin source and archived receipt, exclude its delivery from game installation, and keep the other three holds. This pilot authorizes no repeat review and records no bulk launch.

## Handoff between services

**Dec 16 update.** D-1273 and [E-0538](../E-0538-switch-new-unit-splashes-to-edge-to-edge-painted-scenes/README.md) supersede the bulk v1 through v3 services. Keep all three stopped and disabled. The publisher and monitors now follow the same cohort under v4.

E-0508's new pilot uses `airaider-e0508-thrall-pilot-v1.service` with the capture, status and work directory under `raw/fresh-thrall-pilot-v1/`. E-0506's verified-index.json is a receipt for archived media. The playable set needs a second step through [install_thralls.py](install_thralls.py). Save its cumulative publication result at `work/installation.json` with verified IDs, media_commit and registry_commit. Use that path as the independent monitor's installation setting. The archive, installation and monitor must agree on the same cohort.

The bulk service `airaider-e0508-thrall-production-v1.service` started at 17:14:57 WIB. The frozen inputs and status are in E-0508/raw/fresh-thrall-production-v1. Capture `905dcb747cfbaa7dc76ac50f27845d331cec03f91d775bc038c31e9ff2ec11d4` binds 1,439 untouched IDs disjoint from the eight trial IDs, catalog revision `804bfb8816cf331c8690c4c3d7ac4226df539c5b`, four disjoint slots, the obvious-defects review and the retained background check. Subscription ceiling for bulk is 2,878 source calls and 1,439 first combined reads, with zero paid API calls. Use [thrall-rollout.py](../E-0508-improve-first-attempt-unit-art-layout-measurement-and-export/thrall-rollout.py) for this frozen procedure. Keep every source and receipt. The trial and production trees are separate.

The first two automated batches reached main in registry commits `8bbee0bd9` and `c5179b790`, with cumulative media through `16fbd422`. All 504 files for these 24 looks matched the delivery hashes. Both `sharedLookId` and `installedLook` selected the expected look for all 177 assigned dispositions across the 24 sets. The four pilot sets also passed again (84 files, 11 choices). For this check use the inverse of `ART_RACE` in `v5/src/engine/roster/body.ts` when constructing the unit. The catalog calls the race `catkin` and the game trait calls it `catfolk`. No extra vision calls were made.

The two-minute monitor, hourly report and [game publisher](publish-thralls.py) all use `~/.config/airaider/e0530-thrall-monitor.json`. The runner reports the archive count. Check `work/installation.json` for actual installed IDs and both Git commits. The game publisher batches 12 verified looks and flushes the remainder at completion. A resumed session can read the current evidence from the project root.

```sh
systemctl --user show airaider-e0508-thrall-production-v4.service -p ActiveState -p NRestarts
journalctl --user -u airaider-e0508-thrall-production-v4.service -u airaider-e0530-thrall-publisher.service -n 12 --no-pager
head -22 ~/.local/state/airaider/e0530-thrall-fast.json
head -22 ~/.local/state/airaider/e0530-thrall-hourly.json
```

Continue the existing controller. A source or review with an uncertain outcome stays held. Wait for an official quota reset when recorded. A new controller must be disjoint from all admitted work. At completion follow [the art archive handoff](../../tools/art-archive/README.md).

The Dec 16 cold Git tree scan hit the five-minute command limit before the registry commit. The installer now gives local checkpoint commands 20 minutes by default and the user unit 45 minutes for the whole batch. Keep the normal receipt checks and retries. E-0536 uses the same local command allowance. A media push alone does not prove game installation.

## Bulk result

The E-0538 v4 capture completed on Dec 16. Its finished receipt records 1,439 looks and 2,407 source requests. All 676 verified looks were installed in addition to the four pilot installations. The remaining 763 comprise 470 source holds, one ambiguous source, 88 native holds and 204 sprite holds. Each of the 880 eligible sheets had one Luna request. The other 559 looks had none. Keep the original evidence for E-0536.

## Catalog correction for future combat sets

D-1103 points 1518 and 1519 already gave combat thralls arena work and scoped dull colors to their rags. The shared offline builder had still selected unrelated work. The four combat candidates in the initial draft roster were replaced before drawing. The frozen pilot uses cooking, crafting, artistry, tailoring, mining, medicine, alchemy and smithing, with eight races, four women, four men and two of each of the four gear weights.

The untouched inventory identified exactly 283 eligible combat rows across 71 groups, comprising 71 Melee, 72 Ranged, 68 Magic and 72 Spirit. Their IDs are pinned in combat-arena-ids.json. Work A/B now use the actual top combat skill. Each skill has four arena drills with matching kit, gesture, splash and vignette. A separate input preserves historical stock palettes across table rebuilds. No new gameplay categories or assignment changes.

The checked canonical catalog SHA-256 is `e6a8d4a8c44a8c893f5931916567a51f6e3994b9a268f387db5499ea9de16662`. The other 1,615 rows, including stock, approved and previously drawn looks and all eight pilot entries, remained byte-identical. Builder check, mapping and E-0497 audit comparisons passed. Full text renders under raw/combat-thrall-correction include 566 prompts. A fresh Luna text reader flagged ambiguous casting, thrown-item and carry wording in the drafts. The final renders clarify those actions. Word ranges changed from 668–851 to 695–862 for splash and 1,062–1,682 to 1,053–1,622 for sheets. No art was regenerated.
