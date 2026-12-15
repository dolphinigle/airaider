---
id: E-0530
title: Test eight fresh thrall looks before resuming offline production
date: 2026-12-15
status: done
type: lab
question: Does the current obvious-defects procedure yield a good enough eight-look thrall pilot to reopen bulk production?
verdict: Eight attempts finished, five archived and four eligible to install. Add a retained-key gate before bulk review.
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
| Elf woman Mining-3 | Verified and archived | Eligible |
| Westerner man Doctor-4 | Verified and archived | Eligible |
| Wolfkin woman Alchemy-5 | Verified and archived | Eligible |
| Southerner man Smithing-4 | Verified and archived | Eligible |

Six usable responses had no obvious-defect flags. Portrait and splash visual review remain pending. The production receipt records five archived deliveries of 21 files each. Four qualify for installation. No installation receipt was present at filing. Capture SHA-256 `3e78a9a8f4d483e1828a71dcc283ce34e967449b4afa3165e272aedcc5f3d261`, the terminal receipt, exact archived deliveries and combined review evidence are under E-0508/raw/fresh-thrall-pilot-v1/.

The post-run code audit covered 112 sprite exports from all eight looks. Catkin Leisure alone had strict retained-key hits: 515 fully opaque pixels by the E-0462 detector. The native replay found a corresponding 405-pixel component bounded by a dark ring that the pocket keyer skipped at its 400-pixel cap. The broad hue signal also appeared in unrelated exports. A scratch, in-memory cap probe cleared the leisure residue with changes confined to that native cell. The probe supplies evidence for a gate and did not change the source, deliveries or reviews. See [audit_pilot_magenta.py](audit_pilot_magenta.py) and raw/magenta-residual-audit/.

From the repository root, reproduce the code-only audit with the frozen pilot retained:

```sh
python3 -B experiments/E-0530-*/audit_pilot_magenta.py \
  "$(realpath experiments/E-0508-*/raw)/fresh-thrall-pilot-v1" \
  "$(realpath experiments/E-0530-*/raw)/magenta-residual-audit/replay.json"
```

## Verdict

Proceed under D-1270 once a strict retained-key code gate protects new sprite exports before their first combined review and publication. Keep ambiguous patches on hold. Preserve the Catkin source and archived receipt, exclude its delivery from game installation, and keep the other three holds. This pilot authorizes no repeat review and records no bulk launch.

## Handoff between services

E-0508's new pilot uses `airaider-e0508-thrall-pilot-v1.service` with the capture, status and work directory under `raw/fresh-thrall-pilot-v1/`. E-0506's verified-index.json is a receipt for archived media. The playable set needs a second step through [install_thralls.py](install_thralls.py). Save its cumulative publication result at `work/installation.json` with verified IDs, media_commit and registry_commit. Use that path as the independent monitor's installation setting. The archive, installation and monitor must agree on the same cohort.

The first candidate list exposed combat rows with unrelated work trades. Use eight noncombat trade rows for the pilot. Check the four combat groups against D-1103 points 1518 and 1519 before preparing their fresh bulk inputs. Preserve the original captures and all prior art.

## Catalog correction for future combat sets

D-1103 points 1518 and 1519 already gave combat thralls arena work and scoped dull colors to their rags. The shared offline builder had still selected unrelated work. The four combat candidates in the initial draft roster were replaced before drawing. The frozen pilot uses cooking, crafting, artistry, tailoring, mining, medicine, alchemy and smithing, with eight races, four women, four men and two of each of the four gear weights.

The untouched inventory identified exactly 283 eligible combat rows across 71 groups, comprising 71 Melee, 72 Ranged, 68 Magic and 72 Spirit. Their IDs are pinned in combat-arena-ids.json. Work A/B now use the actual top combat skill. Each skill has four arena drills with matching kit, gesture, splash and vignette. A separate input preserves historical stock palettes across table rebuilds. No new gameplay categories or assignment changes.

The checked canonical catalog SHA-256 is `e6a8d4a8c44a8c893f5931916567a51f6e3994b9a268f387db5499ea9de16662`. The other 1,615 rows, including stock, approved and previously drawn looks and all eight pilot entries, remained byte-identical. Builder check, mapping and E-0497 audit comparisons passed. Full text renders under raw/combat-thrall-correction include 566 prompts. A fresh Luna text reader flagged ambiguous casting, thrown-item and carry wording in the drafts. The final renders clarify those actions. Word ranges changed from 668–851 to 695–862 for splash and 1,062–1,682 to 1,053–1,622 for sheets. No art was regenerated.
