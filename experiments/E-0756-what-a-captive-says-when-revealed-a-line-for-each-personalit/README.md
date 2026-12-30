---
id: E-0756
title: "What a captive says when revealed: a line for each personality, skill and gender"
date: 2026-12-30
status: done
type: lab
question: What does a captive say at the reveal, so that one hears who they are and what they can do?
verdict: "1,260 lines, each read by a fresh reader, with the kind of voice clip for each; the designer has seen a few, none turned down yet"
decisions: [D-1103]
commit:
---

## Question

Points 3847 and 3899: a captive says one line when revealed, keyed like a merc's greeting (personality, skill, gender).

## Setup

- **Keys:** the 30 dispositions a captive can come to have by themselves × 21 main skills × two genders. No fighting styles: a captive's attack is only dealt when they become a thrall or a merc ([Units.md](../../docs/design/v6-modules/Units.md)).
- `captives.py run`: Opus writes a disposition's 42 lines in one call from its whole entry in [archetypes.md](../../docs/design/archetypes.md) (so the new texts of Enduring, Still in charge, Protector and Snitch); code checks them (length, words of the game, what they wear, near-copies, also of all lines thralls have); a fresh Opus reader checks sense, voice, skill, twins, crafted lines and tone; what fails is written again. It goes on after a stop.
- `finish.py`: writes `lines.json` and `voices.json` (Haiku, the prompt of [E-0754](../E-0754-where-every-voice-clip-of-v6-plays-and-whether-haiku-must-ch/README.md)).

## Result

1,260 lines, none twice, in under six minutes, about $4.60 by the CLI's prices, on the subscription. On the way 326 were failed, by code or the reader, and written again. The commonest opening, "I can", is 4%.

- *Found in the first four dispositions:* lines blamed the leader's own people for the capture ("Your people broke every flask I had"), which is not known; the prompt and a check forbid it now.

## Verdict

Done; used on the reveal and on Who stays.

## Next

A line the designer turns down: take it out of `raw/lines.json`, `run`, `finish.py`.
