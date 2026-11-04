---
id: E-0053
title: v5 paired persona and profile bio in the recruit prompt
date: 2026-11-04
status: done
type: lab
question: Does the accepted recruit prompt produce a short Persona then a role/reputation Bio, with independent validation and both UIs?
verdict: Persona then profile Bio is implemented in the existing recruit call and both UIs; checks pass.
decisions: [D-0339]
commit: 9e1c4708
---

## Question

The designer accepted the paired examples for v5 and asked to implement the prompt. Keep this pass small: one recruit call writes both fields. Findings cross-check: E-0052 distinguishes personality writing from public role/reputation; E-0046 says inputs matter; use existing traits/skills and concrete approved style samples, without adding a new persona-dealing or quota system. The found-line and optional object cue leave the prompt as the two short profile instructions enter it.

## Setup

Render every touched recruit variant (starters, recruit/captive, fixed/dealt skills), then a zero-context field reader before assessing output. Use focused offline tests for profile persistence, independent field fallback and RNG. Typecheck/build and GUI/CLI checks. A small live sample uses approved Luna via Codex subscription only, no API key. Full prompts and outputs live here; bulk logs in raw/.

## Result

- Full runtime prompt render: `npm --prefix v5 run -s cli -- prompts --seed 7`. Saved updated recruit snapshot. `check.mts` renders five full recruit variants: starter, met recruit, captive, fixed captive and a two-battle-skill deal. Final prompts are 1,175–1,647 characters for these fixtures; no new input/dealing taxonomy.
- A zero-context reader explained every field before assessing outputs. The additional battle-pick branch and final narrower-trade wording were also read. No blocking ambiguity; engine validation remains responsible for choices and line lengths. [Audit](samples/prompt-audit.md).
- `npm run typecheck`, `npm test -- ai.test.ts ui-ai.test.ts` (**25 tests**) and `npm run build` pass. New test covers both fields landing, one invalid field preserving only its own fallback, old saves without Persona, and unchanged RNG.
- Three initial live profiles (starter, female recruit, captive), plus a fresh starter after removing the unrelated Quarryman/Laborer trade example, passed engine field validation through Codex Luna. No API-key calls, no runtime retries. Raw initial prompts are in raw/initial-prompts; [initial outputs](samples/live.json) and [final fresh output](samples/live-135497.json) are retained. This is a small implementation smoke, not a new quality-optimization pass.
- The small model can still drift from the specified former trade even with the explicit narrower-trade instruction. Removing the unrelated example reduces prompt clutter but does not prove semantic trade consistency; no AI verification gate was added for v5.
- `gui.mjs`: the real CLI and desktop/mobile GUI show Persona before Bio with no profile overflow or browser errors. Reviewed screenshots: [desktop](samples/profile-desktop.png), [mobile](samples/profile-mobile.png). AI blocked; protected designer ports untouched. The browser fixture initially needed the existing Continue click; the check was corrected and then passed.

Fresh captive example:
- Persona: "A sharp-eyed, cheerful knight who wins people over before he notices the danger."
- Bio: "A fallen knight once trusted to lead the vanguard, now held captive by the company."

## Verdict

Ship the accepted v5 level: two short profile fields, one call per character, independent fallbacks, consistent GUI/CLI ordering. Existing completed bios are kept; newly generated profiles use the new prompt.
