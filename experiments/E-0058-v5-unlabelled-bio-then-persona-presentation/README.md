---
id: E-0058
title: v5 unlabelled Bio then Persona presentation
date: 2026-11-04
status: done
type: lab
question: Do the shared GUI profile and real text UI show Bio then Persona without labels, including old saves?
verdict: GUI and real CLI show unlabelled Bio then Persona; old-save rendering and build pass.
decisions: [D-0344]
commit: 65565851
---

## Question

The designer wants plain Bio then Persona on the card. Preserve the accepted content/generation rules. Findings cross-check: E-0057's hook remains accepted; this change is presentation only. Keep this small, with no AI calls.

## Setup

Render the shared GUI Profile component with a recorded real E-0057 response applied through the engine; inspect its two paragraphs and old-save case. Drive the real CLI to the merc card on a scratch save and check the same order/no labels. Production build. No new unit tests or browser server needed for the simple text/order edit.

## Result

- Shared GUI Profile renders two plain paragraphs: Bio first, Persona second, with no field labels. The old-save case renders only the existing Bio.
- Real CLI driven to the merc card on a scratch save shows the same unlabelled order. The recorded E-0057 response is applied through the engine; no AI call.
- Production build passes. [Rendered profile](samples/profile.html). No new unit tests or browser server.
- Reproduce with `./v5/node_modules/.bin/tsx --tsconfig /absolute/path/to/airaider/v5/tsconfig.json experiments/E-0058-v5-unlabelled-bio-then-persona-presentation/check.mts`. The harness needs the v5 JSX config; its CLI subprocess uses an absolute config path so the changed working directory is safe.

## Verdict

Ship the presentation change. Generation still writes Persona before Bio in the same call; only player-visible ordering and labels changed.
