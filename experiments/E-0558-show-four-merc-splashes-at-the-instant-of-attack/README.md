---
id: E-0558
title: Show four merc splashes at the instant of attack
date: 2026-12-17
status: done
type: lab
question: Can the attack read at full-body card scale with the event lighting and matching portraits?
verdict: The designer preferred the original action studies. Keep event G and the jumping Wolfkin as the combat example.
decisions: [D-1273]
commit: 5d1fa66d5
---

## Request

The designer said “loosk decent but can you do some mid action splashes too? for example, a bara furry wolfkin mid overhead swing jumping, things like that”.

## Setup

Use four isolated catalog studies. Keep the E-0557 finish and delivery. Change the splash action, camera and setting, leaving all sprite prompts unchanged. Compare an airborne downswing, a sliding shot, a turn on one foot and a shield impact. One subscription Sol low draw each, no API spend or retries. Apply the existing layout checks and one combined subscription Luna medium read. Keep the full queue paused.

Run `v5/node_modules/.bin/tsx experiments/E-0558-*/prepare.mts` to prepare or verify the saved inputs. The script checks that the sheet prompt still matches the roster. The final word counts below use the saved splash after replacing the stock camera line. Four E-0450 splash-only draws used E-0557’s opaque path. The cold text reader understood the four actions and the panel layout. It flagged the timing of the overhead blow, bow-hand placement and small portrait margins as potential problems.

## Results

[Mercs mid-attack](https://chatgpt.com/space/page_cebdc089193c8191b3908716506c6a6b) shows the four complete studies with their portrait strips. Each 1254 × 1254 source kept an opaque painting to the edges. A single Luna medium read of the four Page files found full figures and matching expressions without obvious clipping or anatomical faults.

| Study | Catalog ID | Words before → after | Panel width | Card crop loss | Action read |
| --- | --- | ---: | ---: | ---: | --- |
| hammer | wolfkin-man/two-handed-heavy-5 | 669 → 690 | 931 | 1.01% | Both feet clear the ground and the hammer is overhead |
| arrow | elf-woman/bow-6 | 626 → 639 | 935 | 0.58% | Lunging and aiming, earlier than the intended release |
| fire | dragonkin-man/fire-magic-4 | 666 → 682 | 932 | 0.90% | A grounded spin with the fans and tail sweeping around him |
| shield | northerner-woman/weapon-and-shield-4 | 634 → 650 | 938 | 0.27% | Braced at impact, ambiguous who broke through the door |

The shield passed the cutter. The other three have one or two stray pixels in the first column beside the cyan divider, forming extra bands as in the E-0557 storm study. For diagnosis, ignoring that column leaves four bands in each case. Keep the original holds. The Page uses the untrimmed keyed previews in raw/{hammer,arrow,fire}/review-only.png and the admitted shield splash. No production edits, installs or retries.

## Designer review

“much better. the girl one is bad, lacking impact.”

After comparing the two women’s original and revised versions, the designer said “i think original is better. ok pls save and record esp. the artstyle so other sessions know, then rdy for /compact. after that i want u to rewrite the concept table, if needed, then resume generaiton”

**Use the original action studies** (D-1103 point 1687). The Wolfkin’s leap is the clearest example. The archer and shield guard keep their first directions. Both rounds use the same [event G finish](../../docs/design/scene-art.md#the-style-line-verbatim-every-scene). The retry results below document what was tried. None of these study files were installed.

## Takeaway

The raised hammer, bent legs and gap above the shadow made the Wolfkin’s leap readable. For an attack, pick one instant and make the result visible at card size. The archer still looks like she is aiming. The shield fighter could be absorbing a hit. More spray or debris alone would leave those readings intact.

The proposed retries put the arrowhead close to the viewer and sent the latch flying ahead of the shield. The designer said “ok try again”.

## Impact retry

The two studies kept the catalog identities, clothes, gear, scenery, event finish and expressions. Only the splash line changes in each saved prompt. Two subscription Sol low splash draws, one per subject, no paid API or sprite work. Both previous versions are preserved. One combined Luna medium read covered both new files. The earlier receipt covers the originals.

[The arrow and the shield](https://chatgpt.com/space/page_17ac7dca96288191b1d7b99fa50495d4) pairs each retry with the original. The cold text reader understood the released shot and shield charge, with uncertainty about portrait spacing, the mask and the watchtower interior. The actual image read was less decisive.

| Study | Words | Panel | Card crop loss | Result |
| --- | ---: | --- | ---: | --- |
| arrow-impact | 639 → 639 | 933 × 1254 | 0.80% | The arrow is in flight. She could be dodging it. Passed the cutter. |
| shield-impact | 650 → 657 | 940 × 1254 | 0.05% | Front knee up, rear boot planted. Still reads as blocking. Held for extra portrait bands. |

The shield preview preserves the isolated six-pixel run at row 637 and the edge speck at row 1253. All four expressions remain visible. The Page uses the keyed files, verified against their local hashes. Both new paintings are fully opaque. No roster changes or further draws.
