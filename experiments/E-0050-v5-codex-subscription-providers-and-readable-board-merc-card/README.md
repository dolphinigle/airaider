---
id: E-0050
title: v5 Codex subscription providers and readable board merc cards
date: 2026-11-04
status: done
type: lab
question: Can Codex subscription options reach both UIs and keep fallback handling, and can merc skills be read in two columns?
verdict: Both Codex subscription models work; grouped two-column merc cards pass desktop/mobile checks.
decisions: [D-0336, D-0337]
commit: 2ba108a7
---

## Question

Verify the subscription transport's isolation, structured output, errors and usage accounting without spending the OpenAI key. Verify that the designer's cluttered quest-board merc cards become readable two-column skill groups, including on narrow screens. Findings cross-check: retain E-0040's explicit failed-call reasons and E-0046's existing short prompt inputs; this pass changes transport and presentation only.

## Setup

Typecheck, focused offline AI transport tests, GUI build, and an offline text-UI starter smoke. Browser uses test port 5199 with `/ai/` intercepted and localStorage AI mode off, as in `v5/test/gui/week.mjs`. Screenshots and bulk output go in this folder's `raw/`. Transport tests use fake processes/events; no OpenAI key. Existing AI field validation and fallback behavior stay in place.

Commands:
- From `v5/`: `npm run typecheck`, `npm test -- ai.test.ts ui-ai.test.ts`, `npm run build`.
- `node --import ./v5/node_modules/tsx/dist/loader.mjs experiments/E-0050-v5-codex-subscription-providers-and-readable-board-merc-card/subscription-smoke.mts`: two distinct quest artifacts from seed 7, one per approved Codex model, through ChatGPT login. Actual subscription use was authorized by the designer's request and explicit approval (D-0336); no API-key transport.
- `node experiments/E-0050-v5-codex-subscription-providers-and-readable-board-merc-card/gui.mjs`: 1366px desktop / 390px mobile, seed 135496. AI ping mocked available to inspect the new options; every model endpoint blocked. Verify two skill columns, no skill overflow, menu options, squad fill, no browser errors.
- Actual scratch proxy on port 5198: GET `/ai/ping` reports both Codex providers. No model POST. Offline CLI: seed 135496, scratch save, `--ai off`; work skills render in aligned columns.

## Result

- Typecheck and production build pass. Focused AI/UI tests: **24 passed**; fake subprocess confirms schema and game instructions reach the CLI, both API-key variables are removed, and the per-call directory is deleted. Parser checks cover completed, failed, incomplete and malformed outputs; orchestration retains existing field validation and subscription accounting.
- Both final live checks pass every game field through saved ChatGPT login: **Luna 5.0 s**, 8,209/75 input/output tokens; **Sol 15.7 s**, 8,245/310. Detailed summaries: [subscription-checks.json](samples/subscription-checks.json).
- Initial probes used the normal Codex coding preamble plus game developer instructions: Luna passed; Sol had one drop line ending in `_`, correctly kept as fallback. Replaced built-in coding instructions with the artifact's existing game system prompt through `model_instructions_file`; final verification used different quest artifacts, with no prompt changes or runtime re-rolls. Codex still contributes considerable CLI context; this tiny smoke does not measure prose quality or long-run quota use.
- GUI checks pass on desktop and mobile, before and after selecting a quest. Reviewed screenshots: [desktop](samples/mercs-desktop.png), [mobile](samples/merc-mobile.png). All original stats, skills, ability names, Job and actions remain available; no dimming before quest selection.
- CLI smoke and real scratch proxy ping pass. Protected designer ports 5175/3212 were not touched; restart their GUI/proxy once to load the new transport.

## Verdict

Ship both Codex subscription options and the reorganized merc cards. Luna is the efficient everyday recommendation; Sol is the stronger alternative per official model guidance, not a prose-quality conclusion from this smoke. Both use existing game schemas/checks and keep fallbacks on errors.
