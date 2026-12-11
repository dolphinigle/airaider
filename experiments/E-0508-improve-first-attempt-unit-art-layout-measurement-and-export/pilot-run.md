# Eight-look first-attempt pilot

[pilot-looks.json](pilot-looks.json) fixes four merc and four thrall IDs selected from the untouched inventory before any new image. It covers long gear, shield, bare-handed combat, broad and slender bodies, work and combat poses, and unbound, light and middle captive gear. The archived deferred pair is outside this sample.

The pilot allows 16 subscription image requests and eight combined Luna-medium sprite reads, with zero paid API cost. Each look has one normal splash (including faces) and one opaque-magenta sprite sheet. The first merc runs alone. Remaining workers use merc slots 0 and 1 and thrall slot 2. A hold keeps its originals and results. A provider refusal or unresolved outcome stops new requests. Splash and face vision remain deferred.

`python3 pilot.py capture` freezes the committed procedure and compares every exact inset prompt to the reviewed render index before saving the capture hash. `python3 pilot.py preflight PLAN_SHA` runs the frozen procedure on retained fixtures, with a single simulated response from a saved read and zero provider calls. The wrapper checked all 14 sprites, five splash and face cutouts, and the FX and spec sidecars before deliberately changing an exported file and confirming that the serialized receipt rejected it. Its smoke test also verified that a native hold skips vision and absent art still appears in the pilot record.

The one-shot `python3 pilot.py run PLAN_SHA PREFLIGHT_SHA` uses the reviewed capture and preflight. The final local gallery and receipt index are `raw/first-attempt-pilot-v1/index.html` and `receipt-index.json`. They list all eight candidates and point to their exact full native sources, derived art and receipts where present. Passing sets publish media first through the established checkpoint. No bulk queue is part of the pilot.

## Capture and launch

The committed layout and measurement procedure was frozen at controller commit `f083f8b28`. Capture SHA-256 `631c977c0ede7a7d37d2d920d8193c29406e8c5c8bac929efafacd9000a930b5`. The frozen, zero-provider preflight repeated the four merc/thrall combined prompt variants and saved-read replay, validated all 21 export paths, and rejected deliberately modified output bytes. Preflight SHA-256 `0baae5c490c4e45f2287d3b8711d4aec55542888b4d43c3f1def44943f97e6ec`.

The one-shot service `airaider-e0508-first-attempt-pilot-v1.service`, invocation `0bc5085599fe471c801e7108f1d60ec9`, persisted its start at 18:44:59.398637 UTC on December 11 (01:44:59 WIB on December 12). The first transparent request for `elf-woman/polearm-4` was persisted at 18:44:59.497689 UTC. Status is running. Exact sources, receipts and every outcome will be added below after terminal drain.

## Terminal and adjudication

The one-shot pilot finished at 19:01:50.478232 UTC on December 11 (02:01:50 WIB December 12), with 16 first-attempt native PNGs from 16 source requests and eight combined Luna-medium receipts. Every look reached its single combined read. There were no native early holds and no wide-attack FX flag. Two looks used the standing anatomy board, with one accepted and one rejected. The pilot is a small selected sample, so these outcomes do not estimate a production-wide acceptance rate.

| Kind | Look | Terminal machine result | Adjudication |
|---|---|---|---|
| Merc | `elf-woman/polearm-4` | Verified | Pass. Standing anatomy recheck accepted. |
| Merc | `orc-man/weapon-and-shield-4` | Verified | Unresolved quality hold. Positive idle and work booleans conflict with the read's note about insufficiently distinct paired poses. |
| Merc | `wolfkin-woman/unarmed-4` | Verified | Pass. |
| Merc | `catkin-man/lightning-magic-4` | Verified | Pass. |
| Thrall | `orc-man/thrall-artistry-2` | Sprite hold | Kit false and wind-up unarmed strike anchor off the figure. The read offered no additional note. |
| Thrall | `dragonkin-woman/thrall-mining-2` | Sprite hold | Outfit and restraint false. The read could not see the specified rawhide cuffs. |
| Thrall | `catkin-woman/thrall-cooking-3` | Sprite hold | Restraint false. The read could not see the specified collar or separate manacles. |
| Thrall | `westerner-man/thrall-melee-2` | Sprite hold | Standing anatomy recheck rejected. Positive restraint boolean also conflicts with the note that no obvious worn restraint was visible. |

The accepted pilot count is three mercs and zero thralls. The terminal checkpoint automatically published four merc entries, media `6b2e4219efaef906f5cbd0947663584bfe79c7e6` before registry `dbbec6032b5d99cbc9f1856aaa5a8c1531a6c3f5`. Only `orc-man/weapon-and-shield-4` was withdrawn from the installed registry after adjudication. All 21 published files for that look matched their exact pilot counterparts and remain in the media repository. The original terminal result, gallery, receipts, source images and derived exports retain their bytes. There were no new calls or rerolls.

| Evidence | SHA-256 |
|---|---|
| `raw/first-attempt-pilot-v1/finished.json` | `bd5e46a6088ed792019f800531d592966bc4212e977cb2ce4a0a5d713352f79c` |
| `raw/first-attempt-pilot-v1/receipt-index.json` | `e39390fda8962b416f3fc08891696bfc419358b954c1c444a7d81de93311b660` |
| `raw/first-attempt-pilot-v1/index.html` | `e230264154678f9b2dc415d6a531f40a029cce39a1bb1ec0bb2206865513b021` |
| `raw/pilot-adjudication.json` | `9fe68fe6f27680d57ad1a8bbf555960eead13d6bfa3feb55231eef9991c0946e` |

The local gallery reports the original machine outcome. The table above and the separate adjudication carry the quality finding. Both production queues remain stopped while the next procedure revision addresses captive gear and makes combined review fields agree with the reported defects.

## Four-look follow-up preparation

[pilot-followup-looks.json](pilot-followup-looks.json) fixes one merc with visible idle and work motion changes and three fresh thralls with unbound, light wrist-cuff and collar-plus-manacle cases. The unbound doctor has a two-piece job kit. All four are in the untouched ledger and outside the eight-look pilot. The retained exact four full prompt pairs matched the final review render index in a temporary offline preparation. The sourced word counts are 685/1,251 for the merc and 751/1,186, 713/1,146 and 728/1,159 for the thralls. The launcher rejected an old response format before entering the review phase.

[pilot-followup.py](pilot-followup.py) prepares a separate `raw/first-attempt-pilot-v2` capture after the revised procedure is committed and reviewed. Mercs use `--inset-layout`. Thralls use `--inset-thrall-gear`, keeping inset geometry and recording `thrall-gear-v1`. The fresh review must bind `keyed-findings-v1` and the cropped attack board before the single Luna call. The follow-up cap is eight source requests and four combined Luna-medium reads. It uses the same subscription workflow, media-first publishing and local gallery. At preparation close, there was no follow-up capture or provider request.

### Follow-up launch

The final gear render index is `raw/thrall-gear-v4/index.json` (SHA-256 `9513cb9058ee65352ef8cdc912ad529c98acf9ae20ab39141c6b909affd80a80`). The three exact previously listed sheets now have 1,176, 1,136 and 1,149 words. Generation and each combined review variant passed cold review before this capture.

The first two setup roots remain archived at `raw/first-attempt-pilot-v2` and `raw/first-attempt-pilot-v2-r2`, both with zero provider requests. The frozen helper initially lacked archived E-0508 legacy fixtures. The next setup encountered the shared raw symlink while copying them. The final `raw/first-attempt-pilot-v2-r3` captures the exact required archived fixture bytes and both source profiles from commit `0d6a4fcd9`.

Final capture SHA-256 `341aa09860d8b859684998b790e5e3b0af628e49f7d1b70adcf9adb73c434d3e`. Frozen preflight SHA-256 `5f579be20091e088dc92cd0995c217f2ac388ce4d27cecceac19ceab11f25e31`. The zero-provider check passed all 21 exports and tamper rejection, normal and standing prompt variants, both actual legacy receipt shapes, and the new keyed findings contradiction examples. It used one simulated combined read.

The one-shot service `airaider-e0508-followup-pilot-r3.service` started at 19:33:39.787363 UTC December 11 (02:33:39 WIB December 12), invocation `447e9b3d7674413499c056a4cbd2065b`. Its first `northerner-woman/weapon-and-shield-4` splash request was claimed at 19:33:40.061123 UTC. The ordinary merc probe runs first, followed by the three thralls using the tested single thrall worker.

### Follow-up results

The service finished at 19:45:25.664483 UTC December 11 (02:45:25 WIB December 12), exit 0. All four new pairs arrived from eight requests. Three looks received one keyed Luna-medium sprite read each. The native hold received no vision call. There were no rerolls, stops or publication errors.

| Look | Outcome | Evidence |
|---|---|---|
| `northerner-woman/weapon-and-shield-4` | Verified and published | All keyed visual findings clear. The FX receipt retained an advisory about the attack blade ending behind the chest. |
| `dragonkin-man/thrall-doctor-2` | Native hold | Celebrate frame touches its edge. Both PNGs retained. |
| `westerner-man/thrall-cooking-2` | Sprite hold | Wrist cuffs visible. The expected unlinked tan rawhide pair tied with cord could not be identified clearly. Restraint was the sole failed visual field. |
| `catkin-woman/thrall-mining-3` | Sprite hold | The read reported absent collar and separate manacles and no clear iron striker in the work poses. Work, kit and restraint failed. Work-b standing anatomy recheck also failed to clear. |

One merc and zero thralls passed. The native edge contact, unclear light gear and absent middle gear are separate failure classes. The keyed receipt represents each stated defect in its corresponding consumer fields. This follow-up supplies one clean merc example and no accepted thrall delivery. Its sample size limits comparison of overall acceptance rates.

The verified merc media landed at `cef86a33a6699ce4d5f9b002dd34a2cf926df926` before registry `c5d2f4bb6164bc9f5ef637212e896f78019e98a8`. All four rows, full native sources and derived views are available under `raw/first-attempt-pilot-v2-r3/index.html`. The same directory has the exact receipt index.

| Evidence | SHA-256 |
|---|---|
| `finished.json` | `b00b5d1e7a9edafdbca2267a5c7346abd7f60f4eb7073f5a54a73113f8f99900` |
| `receipt-index.json` | `43eb3577055b3876a1f2272a105c8f06d038173844b62c5e1ed0a9f4490385be` |
| `index.html` | `dfbb2b015cc3fb4fbaab687c2694319d6b1d26d8f29330649b9db92da69efba7` |

The bulk queue remains uncaptured and unarmed. All pilot artifacts stay archived under their original versions.

## Two-look review-view pilot preparation

[pilot-grounded-looks.json](pilot-grounded-looks.json) fixes two further untouched first attempts. `orc-man/thrall-cooking-2` has light gear with two separate tan rawhide wrist cuffs and a bread peel. `elf-woman/thrall-alchemy-3` has middle gear with a collar and separate dark iron wrist manacles, plus a paired mortar and pestle. Neither appeared in the earlier pilots. The unchanged gear-v4 prompts matched temporary preparations at 756/1,174 words for the cook and 737/1,153 for the alchemist.

[pilot-grounded.py](pilot-grounded.py) reuses the subscription and one-combined-read pipeline in a separate `raw/first-attempt-pilot-v3` capture. Its cap is four new source images and two Luna-medium reads. The ungridded grounded crop replaces the previous Image 1 within the same five or six review attachments. Before a read, the launcher checks the PNG and layout hashes, rejects the previous clean strip as an extra input, and verifies the 1.15 MP cap. It retains the exact viewed PNG and layout sidecar in the receipt index. A code-only preparation verified the two exact prompt pairs and checked the previous strip rejection. No capture or request was made during setup.

### Two-look terminal

The final snapshot `raw/first-attempt-pilot-v3-r2` includes the complete, two bounded prior fixture directories needed by the geometry and restraint checks. The earlier `first-attempt-pilot-v3` setup stopped before any request because it lacked the archived preparation metadata used by the restraint-scope fixture. Its failure log is retained.

Final plan SHA-256 `2f87ef41ed09d5f4c7bd51b504cae0ef87653237b289ea2f3d2e80b2bdb6a2f8`. Frozen preflight SHA-256 `117299fcb931d4339159fd7aa9f700ba3ebd643bb9e75be489a278115c969e50`. The offline geometry check reproduced two 1,536×672 reviewed-layout fixture boards. Its exact check log SHA-256 is `7c7b83a151076490865e6034879958e09469cb2010d08cd37f73510eeb0ab731`. The fixture replay exercised the larger view in the single combined call with a saved response and zero provider reads.

The one-shot service began its light splash at 20:24:01.507415 UTC and finished at 20:28:38.504015 UTC December 11 (03:28:38 WIB December 12). Both source pairs arrived from four first-attempt requests. Both stopped at the native edge gate, before building the review attachments or making a Luna request. This run supplies no fresh provider-read evidence for the larger restraint view.

| Look | Native-cell outcome | Retained splash and sheet SHA-256 |
|---|---|---|
| `orc-man/thrall-cooking-2` | Celebrate, 2 right and 3 bottom edge pixels. | `97488ce0b8331bb79b033c6d6760ca622d3e548399798802f936fa8952780d92` / `9b90d7bb9c14a2fb533ec106eb151d00bd9f7a83cab512ed1252eff474d7b445` |
| `elf-woman/thrall-alchemy-3` | Work, 34 left edge pixels. | `42433dea9140432ab75a8ab670c8c7c3b14461e1565af238e57b1686cfb2c187` / `de43cc88ec10021dd06099b7f6bb8f32ecd6a4c91d3b47433f3c3188bbf8d556` |

There were zero publication writes, zero rerolls and zero paid API calls. The gallery shows the exact native images and available derived cuts. Terminal SHA-256 `f8bf15ebc64d3ff15d2df9ad3f8546c1c1dec6fdca1caebbda78203a1c238bc0`, receipt index `fcd92af1b5935b8b8095228471dcc758b10e20bb8b773d6ec7087988fbeca4ee`, gallery `aa7cbf180b0c41b14eccefddbfbd55db384dcc0e1224392811491e72880976cd`. No bulk capture or timer exists.
