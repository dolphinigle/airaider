---
id: D-1191
title: The run and the week start are one AI call each, cut back into the engine's one-request-per-artifact answers
status: accepted
date: 2026-12-01
decided-by: claude        # the ruling is the designer's (D-1103 point 784, FT-058); the build shape, the waits and the prompt fixes are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0421]
sources: []
---

## Context

FT-058 asked for the week's AI work to be merged into fewer calls. E-0421 measured the merges on Haiku and recommended two of them:
- **The run.** Today it is two calls: the before lines are asked at plan time (and asked again whenever the plan changes), and the after lines at departure. Merged, it is about 28% cheaper a week and was judged better in 4 of 4 runs, with no outcome leak once the before line "gives no hint of what happens there".
- **The week start's quest cards.** Today each card is its own call. Merged, they are about 20% cheaper and were judged better 8 to 2, with no leak between cards once a faction card's envoy block comes first.

The designer, verbatim (D-1103 point 784): "ok just do the Run and Week start." The week's end stays two calls (report and moment). The recruit keeps its ability call (point 785).

## Decision

The merge is built in the AI layer (`v5/src/ai/`), as E-0421 recommended.

- **The engine keeps one request per artifact.** Each request keeps its own field checks (`auditAi`) and its own fallback: the run's `run:<quest>` (intro and before lines) and `runAfter:<quest>` (after lines and end lines), and one `quest:<quest>` per card. The only engine change is that `RunReq.after.facts` now holds just the words of what happened at each step. The prompt names the step itself, from `nodes`.
- **The orchestrator asks one call per group.** `callGroups` groups a quest's two run requests into one call, and every quest request of one week (one board) into one call. Every other request is still asked alone. `aiCommands` makes the call, cuts the answer back into one `aiText` per request (`runOut`, `cardsOut`), and audits each part on its own. A card missing from the answer, or a bad field, loses only that card's or that field's text. The call is logged once. Its id is the request ids joined by " + ", and when it answered several requests, each rejected field is prefixed with its request's id.
- **The run's prompt** (`prompts/run.ts`, `runPrompt(...reqs)`) follows E-0421's round-2 merged prompt. One line per step says what lay ahead, then "Then:" and what happened. Each step asks for its `before` and/or `after`, plus `intro` and `reward`. The before line "gives no hint of what happens there". The check example is dealt by hash from five pairs, passes and fails mixed (D-1156's variety). A request given alone still gets its own half (`promptFor(req)`).
- **The board's prompt** (`prompts/quest.ts`, `boardPrompt`) states the shared field rules once, then gives one line per card (`q1`, `q2`, ...). A faction card's envoy block comes first on its line. A board of one card uses the same prompt.
- **Waits.** Nothing is asked at plan time. `planRunRequest` and the GUI's early ask, `pending`, `wait` and `take` are removed, and End week waits for nothing. The run's first node still waits for its departure call (Run.tsx). That cap went from 12 s to 20 s, since the one call is longer: Haiku took 12.5 s on average and 17 s at most in E-0421, and the End week wait it replaces was also 20 s. Leaving the report still waits for the board's call (prepPending), with its cap raised from 6 s to 12 s.

### Zero-context readers (fresh Opus agents, cold)

Two readers read the rendered prompts (`v5/scripts/merged-calls.ts`: seed 1 weeks 4, 16 and 29, and seed 6 week 17, with week 29's board made rich: a boss and a twist, a faction card, and strange foes with a find). These points were fixed because the merge caused them:
- **The run:**
  - The no-hint rule read as clashing with "sound as sure as their odds". The prompt now says: "The odds set how sure they sound; how it goes stays unsaid."
  - The Guard post example's before line ("Keep your heads down") hinted at its fail. It is now "Give me a moment."
  - The check examples' "Umber" was not in the example squad. It is now Lior.
- **The board:**
  - "pair: what the card's strange foes ..." named a word no card uses. It is now "on a card with pairs, what its foes are weak to and resist, one from its pairs".
  - The word atoms' "as things found there", next to "Finds", read as more finds. It is now "Its text may mention X or Y, as scenery".
  - "foes" now says "the boss apart".

Points that today's single prompts share were left alone, as E-0421 did:
- "actor" as a literal value;
- the knight against the King's voice, and "the Second" in the faction sample;
- "the find in its given words";
- the Job copied word for word;
- names against ids in the examples;
- no hurt face.

A second fresh reader checked the fixed prompts and found nothing the merge caused. Every point it raised is shared with today's prompts:
- the engine's words: two purses, "they" in Home talk, "getting past" a prize step, "badly hurt" against "went down", and "Unknown" as a foe name;
- the faction sample's voice and length;
- the finds' given words;
- a speaker's name inside the text.

They are left for a prompt pass of their own.

### Haiku check (the game's claude transport; no OpenAI)

All 8 merged calls of the four weeks were asked twice, before and after the reader fixes (16 calls). Every answer parsed, every request's part passed `auditAi` with no field rejected, and the cut-back answers landed on the right request. No before line gave away its outcome. Example (s1w16): "Kegs and cod ahead. Nothing I can't handle." before a pass, and "Something's waiting in the coral shrine." before a fight that left Eilaria badly hurt. No card's facts leaked into another, and the faction hook came out in the King's voice. The first three calls of each round, the ones not queued behind Haiku's limit of three at once, took 10.5 to 22 s.

## Consequences

- A week's calls drop: the run from 2.3 (the log's re-asks included) to 1, and the board from three cards' calls to 1. A plan change asks nothing.
- One call per artifact still holds per request, so a failed or partial call loses only its own fields.
- The run loses its plan-time head start. The run's first node now waits on one longer call, where End week used to wait on the plan-time call.
- The next luna playtest's call log is the real check of luna's reasoning tokens on a merged call (E-0421's Next).
- Tests re-pinned: `test/ai.test.ts` (a card's answer sits under `q1`; the same-picks transport answers a group; the digit check ignores `q1`; the log test answers `{ q1: ... }`; a new test for the groups and their cut-back), `test/dialogue.test.ts` (the plan-time call is gone; requests come from departure; the merged check example), `test/foresee.test.ts` (step lines are "nX: ... Then: ..."; the merged call asks both halves), and `test/pull.test.ts` (the finds wording). `test/prompts/run.txt` and `quest.txt` are re-rendered as the game asks them; `run-after.txt` is removed.
