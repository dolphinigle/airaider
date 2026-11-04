---
id: E-0054
title: v5 bios add identity beyond the captive status already shown
date: 2026-11-04
status: done
type: lab
question: Does a neutral writing input keep a captive's Bio focused on identity rather than repeating custody status?
verdict: Neutral writing input produced an established-identity Bio without repeating captive status; checks pass.
decisions: [D-0340]
commit: 65565851
---

## Question

Designer rejects repeating "now held captive by the company", already shown by the UI. Findings cross-check: E-0046 says outputs follow inputs; E-0053 supplies the observed failure. Remove the redundant state from the input and give Bio a positive established-identity target. Keep this small; no phrase blacklist or runtime verification call.

## Setup

Render the runtime prompts and the five recruit variants; a zero-context reader explains the changed fields before judging output. One fresh captive call through approved Codex Luna, no API key. Existing AI tests and production build. No UI or mechanic changes.

## Result

- Rendered runtime prompts with `npm --prefix v5 run -s cli -- prompts --seed 7`; five full recruit variants are in `prompts/`. A zero-context reader explained every input/output, including the neutral introduction and personal room preference, and found no blocking ambiguity.
- One fresh captive call using `check.mts --live --case captive`, through Codex Luna, passed all engine field checks. The output adds identity instead of repeating custody:
  - Persona: "A sharp-eyed, cheerful ex-knight who turns every grim march into a story and every stranger into a friend."
  - Bio: "A retired knight now sought across the realm as a trusted tailor of fine clothes and mender of battered gear."
- Existing AI/UI tests: **25 passed**. Production build passes. Only prompt text and records changed; no UI or engine changes, no extra runtime call or blacklist. No API-key spend. This is one direction check, not a guarantee about every future output.

## Verdict

Ship the neutral prompt and the wider-world identity target. D-0340 records the lasting principle: Bio contributes character information beyond status already visible in the UI.
