---
id: E-0756
title: "What a captive says when revealed: a line for each personality, skill and gender"
date: 2026-12-30
status: done
type: lab
question: What does a captive say at the reveal, so that one hears who they are and what they can do?
verdict: "2,760 lines, one for each personality, skill or fighting style and gender, with the kind of voice clip for each; the designer has seen samples only"
decisions: [D-1103]
commit:
---

## Question

Points 3847 and 3899: a captive says one line when revealed, keyed like a merc's greeting (personality, skill, gender).

## Setup

- **Keys:** the 30 dispositions a captive can come to have by themselves × a merc's 46 keys (17 work skills, 29 fighting styles) × two genders. The first run had 21 skills and no styles, on a wrong sentence of Claude's in v6's Units page (point 3902); its lines for the four fighting classes are out.
- `captives.py run`: Opus writes a disposition's 42 lines in one call from its whole entry in [archetypes.md](../../docs/design/archetypes.md) (so the new texts of Enduring, Still in charge, Protector and Snitch); code checks them (length, words of the game, what they wear, near-copies, also of all lines thralls have); a fresh Opus reader checks sense, voice, skill, twins, crafted lines and tone; what fails is written again. It goes on after a stop.
- `finish.py`: writes `lines.json` and `voices.json` (Haiku, the prompt of [E-0754](../E-0754-where-every-voice-clip-of-v6-plays-and-whether-haiku-must-ch/README.md)).

## Result

**2,760 lines, none twice,** on the subscription. All but seven went through a fresh reader and the code checks. Those seven (such as blood magic, her, for the shy one) had 28 tries refused, mostly because his line and hers must both say "blood magic"; Claude chose them by hand from the refused ones, beside the other gender's line. The commonest opening, "I can", is 4%.

- *Found in the first four dispositions:* lines blamed the leader's own people for the capture ("Your people broke every flask I had"), which is not known; the prompt and a check forbid it now.

**Broken will is out of the game** (point 4044): its 92 lines are taken out; 29 dispositions, 2,668 lines.

## Verdict

Done; used on the reveal and on Who stays.

## Next

A line the designer turns down: take it out of `raw/lines.json`, `run`, `finish.py`.
