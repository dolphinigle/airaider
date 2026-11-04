---
id: E-0057
title: v5 persona prompt: distinctive character hooks beyond traits
date: 2026-11-04
status: done
type: lab
question: Which short Persona instruction reliably adds a distinctive character hook beyond the listed traits?
verdict: Choose the behavioral/social-pattern instruction; it adds a character hook beyond traits in four real requests.
decisions: [D-0343]
commit: 65565851
---

## Question

The designer clarifies that personality descriptors already exist in Traits. Persona should add a character concept such as acting like a himbo while actually being smart, or treating every conversation like a business negotiation even when flirting. Find a prompt direction, then show real examples. Findings cross-check: E-0056 proved the descriptor-list wording works mechanically but is now rejected as the wrong goal; E-0052/E-0046 show the importance of concrete input/examples. Keep History, neutral inputs, one-call shape and v5 quality bar.

## Setup

Compare two short Persona instructions on four real rolled character requests (eight distinct lab artifacts), on approved Codex Luna at low effort, no API key. Both variants receive the same three short hook examples; History instruction and examples stay fixed. Render full prompts and schemas, then a zero-context field reader before output evaluation. Main agent reads for new character information, trait consistency, useful specificity and repetition; no AI quality judge. Apply the preferred working prompt and verify its full runtime variants, field checks, tests and build.

## Result

- **Eight live lab artifacts**, two candidates × four real requests, Codex Luna low on the approved subscription, no API key. All eight passed engine field validation. Full requests and outputs: [results.json](samples/results.json); [comparison and selection](samples/comparison.md).
- A asks broadly for a distinctive hook. B asks for one specific pattern in acting or relating to people. Both receive the same three short hook examples; History and schema stay unchanged.
- Selected **B**. In this small manual read all four add a usable behavioral/social concept beyond the adjective list. A has useful outputs too, but its physician invents stolen tools, and its priest is more of a gag. This is a direction choice at the designer's v5 bar, not a broad reliability score.
- Final runtime prompts exactly match the tested B prompts for all four live fixtures. Rendered the full runtime prompt with `npm --prefix v5 run -s cli -- prompts --seed 7` and five runtime variants with `check-runtime.mts`. A zero-context reader explained every field before evaluation and then reviewed the final fixed/dealt branches; no blocking ambiguity.
- **25 focused AI/UI tests and production build pass.** No schema, engine, UI or extra-call changes. Persona stays one field of the same recruit call.

Actual selected-prompt examples:
- "Treats every act of mercy as a debt he can collect later."
- "Keeps a cool, clinical distance, even with people she cares for."
- "Treats every stranger like a new friend, then dodges any request that sounds like work."

## Verdict

Apply B and show its actual outputs. D-0343 supersedes the descriptor-list direction. Preserve the separate A/An life-so-far History field.
