---
id: E-0052
title: v5 archetype-led merc bios: prompt proposal lab
date: 2026-11-04
status: done
type: lab
question: Does a short outward-persona and personal-twist input produce the archetype-led bios the designer wants?
verdict: Propose an explicit persona seed plus present-day bio instruction; await designer review before runtime changes.
decisions: [D-0339]
commit: 9e1c4708
---

## Question

Designer: "the bios-generating promprt should be changed so it writes like the character archetypes more. Please check the survey-on-lah-and-nikke ones and see the archetype/bios. for example, ryekie bio should explain that he's a "acts like a himbo but actually really smart underneath". propose the prompt first after few experimenst".

Findings cross-check: E-0046 says input controls character writing more than instructions; E-0048 says archetypes are inspiration, not compulsory quotas. Test whether explicit outward manner + individual twist carries personality better than the old origin/hiring anecdote. Preserve short prompts and one call per artifact (D-0278); runtime prompt stays unchanged.

## Setup

Round one: three prompt variants on six explicit adult fictional fixtures (18 fresh offline artifacts), all on gpt-6-luna low through the approved Codex subscription transport, never the OpenAI key. Full recruit requests and schemas remain; only the backstory instruction changes, and in the third variant a short Persona line replaces First seen as. No new runtime fields or changes in this pass.

- A: exact current origin/hiring instruction.
- B: personality + individual twist instruction, existing inputs only.
- C: same instruction, with a supplied outward persona + twist in place of the found line.
- Round two, D (six fresh offline artifacts): C with the model output called `bio`, a present-tense everyday-behavior instruction, and a shorter system rule that distinguishes exact menu labels from number-free prose. This responds to C retaining invented personal history and the zero-context reader finding a conflict between the old blanket number ban and the `Two-handed` menu label. The existing stored `backstory` field and 140-character validation can remain; the lab maps bio to that field only for validation.

Fixtures: Ryekie-like loud himbo who acts dense but is actually sharp; Akashi-like brash man flustered by sincere praise; Anis-like jokester who keeps intimacy at arm's length; Rapi-like aloof soldier warm only to trusted friends; lazy genius motivated by honey cakes; selfish, bitter sellsword without a hidden caring side. These are controlled fixtures, not claims about real rolled merc stats.

Before judging, render every full prompt/schema and have a zero-context reader explain the fields. Use existing recruit validation, including the 140-character bio limit. Judge manually against designer intent; no AI quality judge or runtime re-rolls.

## Result

**24 fresh artifacts**, six controlled adult fixtures × four prompt variants, through gpt-6-luna low on the Codex subscription. No OpenAI-key calls. Total usage: 187,382 input / 1,925 output tokens. No runtime prompt edits or runtime re-rolls.

| Variant | Clear intended persona/twist | Main-agent read |
|---|---|---|
| A, current prompt | 0/6 | Origin and hiring anecdotes, as asked |
| B, personality instruction only | 0/6 | Traits plus invented mementos/history; the specific intended contrast is missing |
| C, explicit Persona input | 6/6 | The contrast survives, but five add extra personal lore |
| D, Persona + present-day `bio` | 6/6 | A current person shown through everyday behavior; no invented past episode |

Every response passed existing field validation; D bios are 98–129 characters. These small counts describe a manual direction read, not a reliability measurement or designer quality score. [Comparison](samples/comparison.md), [manual reading](samples/manual-reading.json), [source notes](samples/source-notes.md), [prompt-reader audit](samples/prompt-audit.md).

Rendered the existing runtime prompts with `npm --prefix v5 run -s cli -- prompts --seed 7`, saved the full render in raw/, then restored original prompt snapshots. `lab.mts --render` writes all A/B/C prompts; `--round-two --render` writes D. A zero-context reader explained every field before output evaluation; its menu-label/number-ban finding is fixed in D. Calls: run the same commands without `--render`; each call is a fresh lab artifact, with a shared two-process cap. `--resume` preserves any existing output after an interruption.

Key tested D samples:
- Ryekie-type: "Rurik laughs loud, shares his stew, and plays the fool; then he spots the lie in your smile and knows exactly who needs watching."
- Rapi-type: "Cold to strangers, Runa checks every strap and quietly saves the best meal for the few she trusts."
- Cynic: "Corvin mocks every noble cause, pockets the coin first, and stays loyal only while the pay keeps coming."

## Verdict

**D-0339 is proposed, awaiting the designer.** Supply a short outward-persona + individual-twist seed, replace the hiring instruction with a present-day 140-character bio, and call the output `bio`. Keep one call per artifact and existing validation. Stop here: runtime prompt, schema, engine requests and approved art table have not been changed.
