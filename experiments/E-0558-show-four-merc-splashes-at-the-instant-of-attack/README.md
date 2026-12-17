---
id: E-0558
title: Show four merc splashes at the instant of attack
date: 2026-12-17
status: done
type: lab
question: Can the attack read at full-body card scale with the event lighting and matching portraits?
verdict: The Wolfkin reads as airborne with the hammer overhead. All four paintings fit. Stray divider pixels held three portrait strips.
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

## Takeaway

Name the instant of motion and the visible evidence for it. The raised hammer, bent legs and gap above the shadow made the leap readable. With several successive beats in the brief, the reader recognized an attack but placed it at a different instant. A future release study can specify the arrow already clear of the string.
