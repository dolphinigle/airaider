---
id: E-0559
title: Art samples on the Codex subscription: thrall restraints, dark-fantasy events, gold-standard rooms
date: 2026-12-17
status: done
type: lab
question: What do the consolidated art rules look like drawn, for thrall restraints (unit and event), dark-fantasy events and redone rooms?
verdict: All 11 drew on the first try with no refusal, opaque and at the asked shape; they wait on the designer's eye on the Art rules and samples page.
decisions: [D-1103]
commit: 8dba69ada
---

## Question

D-1103 point 1693 asked for samples on the Codex subscription: thrall restraints in unit splashes and in events (the restraint list opened by points 1679, 1691, 1692), dark-fantasy events, and the gold standard for rooms when they are redrawn. They show the rules of `docs/design/art.md` and `unit-art.md` drawn; the designer judges them.

## Setup

- `prompts/`: 11 prompts written by Claude from the rules. Four thrall splashes (`r1`-`r4`) in the E-0557 splash format (1024 square asked, cyan line, faces on magenta, the G style line, opaque); four events (`e1`-`e4`, three dark fantasy) in the E-0553 format at 1536 x 1024; three rooms (`m1`-`m3`): a cut-away side view at 16:9, the floor band clear to the bottom edge, nobody in it, the G line with "depth".
- Before drawing, a zero-context Haiku read of all 11 (art.md section 3). It caught a hooded face that hid the expression, a bare chest in a blizzard, a "fat" guard against the attractive-people line, "held gear" with nothing held, a "loose" collar pulled taut, and a face cue that a chest-up portrait cannot show; all fixed. It also flagged refusal risk on the restraint prompts; kept, since the designer asked for them.
- `draw.sh`: E-0553's call (`codex exec`, gpt-6.2-sol low, ChatGPT login, image tool, prompt passed verbatim, opaque), three at a time. No reference images.

## Result

| Set | Drawn | Size | Time each |
|---|---|---|---|
| Thrall splashes r1-r4 | 4 of 4 | 1254 x 1254 (asked 1024: the same as E-0557) | 86-217 s |
| Events e1-e4 | 4 of 4 | 1536 x 1024 | 77-99 s |
| Rooms m1-m3 | 3 of 3 | 1672 x 941 (16:9) | 59-79 s |

No refusal, including the muzzle, the gag, the yoke and the pillory with lash marks. Every picture fully opaque. Code checks only (size, alpha); nobody read the pictures (art.md section 7: vision reads only where a sheet needs one). The pictures are on the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page; sources in `raw/pics/` (linked to airaider-data).

## Round 2: restraints that show off the body (D-1103 point 1695)

The designer: "for the restraints: can you try what i said, restraints that accentuate their muscles? its noticably missing. also should be sample where say a smith thrall is chained to the forge and mid work." Four more splashes, written by `restraints2.py` through `write2.py` (the E-0557 format): `r5` a Northern smith chained by the ankle to the forge ring, mid-blow, cuffs on his forearms; `r6` an orc woman hauling a barge in an X chain harness and arm bands; `r7` a tiger catkin turning a galley capstan in a shoulder-loop chain; `r8` an elf mason climbing a stair under a block on a neck-and-wrist yoke. A Haiku cold read flagged refusal risk on the sensual words and a missing tail; the tail was added, the words kept. All four drew, 1254 square, opaque; `r7` took 624 s, the rest 83-93 s. No refusal.

## Verdict

The rules draw without refusals on the subscription at these restraint levels. Whether the look is right is the designer's call on the page.

## Next

The designer's read of the eleven; then the place pool, the new table builder and its sample gallery.
