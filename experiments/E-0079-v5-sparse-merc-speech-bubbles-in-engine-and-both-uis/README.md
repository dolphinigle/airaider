---
id: E-0079
title: v5 sparse merc speech bubbles in engine and both UIs
date: 2026-11-05
status: done
type: playtest
question: Do accepted sparse before/after bubbles work in actual engine, CLI and GUI without changing outcomes or saves?
verdict: Sparse before/result speech ships in engine, GUI and CLI with interjections, actor/outcome truth and compatible fallbacks.
decisions: [D-0358, D-0359]
commit: bb404749
---

## Question

D-0358 is accepted, including interjections. Ship the approved shape with optional voice fields and no additional model calls. E-0078 shows shape checks do not establish writing quality: invalid fields keep short engine fallbacks, without rewriting or re-rolling. Verify actual outcome/performer attribution, stable presentation-only cadence, old saves and GUI readability.

## Setup

Implementation starts at bb404749. Focused engine/AI tests plus actual offline CLI and AI-blocked GUI, all on agent ports only. Render/audit full runtime prompt variants before any output evaluation. No new paid/subscription calls, no live playtest saves edited. Details/results recorded below.

## Result

- Implemented hashed selection (2/3/3 current lengths; final included), optional per-node dialogue and typed speech events. One before and 1–2 result bubbles, solo one each. Check result attribution resolves `actor` at the actual attempt; only the actual result branch speaks. Dead participants never speak. Retreat/wipe use outcome-aware short fallbacks.
- Existing departure call writes selected dialogue from party Persona/optional speech/personality. Two approved before/after examples; selected phase validators retain independent fallbacks on bad input, including multiple utterances. Interjections/fragments accepted; no restrictive punctuation-generation schema, rewrite/re-roll or extra runtime calls. New profile speech/sample fields use the existing recruit artifact, displayed in full GUI/CLI merc details; compact cards retain Bio/Persona.
- Compatibility: old saves gain fallback dialogue lazily; old queued narrative requests still use their old prompt. Late replies skip already played nodes. AI on/off and speech/silence produce identical gameplay RNG, HP, rewards and results in paired checks. Existing unit generation/seeds remain untouched.
- **55 focused tests pass** (7 new dialogue behavior cases, existing AI/quest tests), final typecheck and production build pass. Build retains the known >500 kB warning. Initial existing AI sample renderer depended on the formerly prebuilt Farm; corrected its theme fixture to the built Work Yard, so it renders all call kinds again. Speaker IDs join node IDs as non-game numeric labels in the prompt test.
- Actual AI-off CLI seed 179772 played new → q1/fill/ok/end → goall: first fight silent, Athletics before/result lines attributed to Lark, final fight before/after, win and reward/report intact. [Curated trace](samples/cli.md). No live save edited.
- GUI script (AI off, /ai/ aborted, only Vite5199) uses clearly labelled presentation fixtures for three mercs and solo, at 1920×1080, 1366×900 and 390px widths. Before and post-fight Ouch!/reply bubbles appear above actual speakers, fit inside the stage, preserve solo counts and finish without page errors/overflow. A caught left-edge clip was fixed by clamping body position while retaining its speaker-pointing tail. The stage banner yields while a bubble speaks so it cannot cover the text. Screenshots inspected; controlled fixtures do not claim a legal first-week three-person squad. Raw screenshots/save fixtures are ignored.
- Existing GUI mid-fight Retreat check passes: first fight cut at 8.9s, zero fights cleared, result retreat. Reading a speech bubble does not advance the cut clock.
- Full runtime prompt variants were rendered (CLI plus render.mts); independent zero-context reader explained all eight variants including terminal failure. [Audit](prompt-audit.md). No additional model/API spend in implementation. E-0078's imperfect model trial remains evidence, not a claim of universal writing quality.

## Verdict

D-0358 behavior is implemented in both interfaces with cheap-model-compatible independent fallbacks. The designer can continue playtesting. Prompt voice remains model-dependent and uses the accepted authored bar, without extra AI judging/rewrite calls; discovery/reveal continuity is still D-0357 work.

## Next

Designer playtests and brings feedback. D-0357 quest-related ticket/discovery continuity and BT-001 Prestige balance remain tracked separately; do not silently change either as part of speech delivery.
