---
id: D-1156
title: A merc's check comment follows its odds
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # a prompt and stock-line change: no rule or number moves
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer (D-1103 point 640), verbatim: "for quest dialogue on merc commenting on skil check, the comment should take into account how likely they are to pass."

Then, on the same day, verbatim: "is the skill check failure dialogue not ai generated? it feels a bit samey or is it just ai writing same thing?" and "merc found a ooze with treasure. they say, "im diving in", which is good. but after they just say "that should do it", that seems a bit generic? is there a reason?"

What the code and the designer's AI log (`v5/saves/ai-calls.jsonl`, read only) showed:
- A check's before bubble is written by the run's before call, by the merc who steps up to it (`actor`). The call knew the check's skill and stake but not the odds, so a merc facing a 5% check sounded as sure as one facing 95%. The AI-off stock lines were all confident too. On week 1 most solo checks are long shots (69 of 117 quests over 39 seeds).
- Every check was already a speaking step of the departure (after) call (`speaksAfter`, D-1103 point 312), and the AI wrote its reaction: for the ooze quest (q72) the reply's n1 was "Prize is ours. Ooze was thick." But that call is made at departure and took 4-9 s (Sonnet and Haiku, last 14 run calls). The run screen plays its first node about half a second after the preload, and a node's speech is fixed when it plays. Most quests open on their check, so the check's reaction was the stock line every time ("That should do it." is the `pass` stock line). Later nodes had the first fight's length to land.
- The AI's own check reactions were samey as well ("Could not read the bowl. Sorry, Leader.", "Too heavy. Cart slipped. Sorry." in 6 quests running). They copied the shape of the one fixed fail example, "Umber: Blasted lock. Sorry."

## Decision

- **Odds as a band.** Each check the run request carries gets `odds`, one word band for the merc who will face it. The merc is the squad's best at that skill (`checker`), and the odds are the engine's own `checkChance`, with that merc's packed item counted (a Map). The bands, at or over each floor (`P.ai.oddsBands`): **very likely** 85%+ (first "sure"; the second reader read a failed "sure" check as a contradiction), **likely** 60-85%, **a toss-up** 40-60%, **unlikely** 15-40%, **a long shot** under 15%. Mercs don't die mid-quest, so the plan-time goer is the one who tries it.
- **Both run calls (no new call).** The before call ends each check line with `Odds: <band>.`, and one added sentence names the bands once: "They sound as sure as their odds: very likely, likely, a toss-up, unlikely or a long shot." The departure call's check facts carry the same `Odds: <band>`, and its check sentence ends "..., given its odds."
- **Dealt examples.** Each call is dealt its check examples by hash of the call (`run.ts` `dealt`), so no example is the same every call. The before call gets one check example from six (`BEFORE_CHECK`). The departure call gets one fail from five (`AFTER_FAIL`) and one pass from five (`AFTER_PASS`). All are plain lines across the bands, e.g. a very likely fail "Isolde: Ow! How did I slip?", a long-shot pass "Umber: It moved? It actually moved!". Words: the before system prompt goes from 157 to about 180 (the dealt example's length varies), the departure one from 213 to 221, plus 2-4 words a check in the user part.
- **Stock lines by band.** The AI-off before line (`CHECK_BEFORE`) has six plain lines per band. The after line reads the outcome against the odds: `pass`, `passLucky` (a pass at unlikely or worse), `fail`, `failShock` (a fail at likely or better), `ends`, with eight lines each.
- **The run waits for its lines.** The run screen (`web/screens/Run.tsx`) waits before it plays a node while the departure call is still out, polling every 150 ms. It waits at most `AFTER_WAIT_MS` 12 s from the first node, only with the AI on, and not on Skip. A failed call clears the request, so it stops waiting at once. With the reply in, every check's reaction is the AI's. The stock lines stand only with the AI off, on a bad field or after the cap.

## Consequences

Zero-context Opus reader, round 1 (the before call: a two-merc quest with a "sure" Lore check and an "unlikely" Athletics check): it read both odds and wrote "Old runes on this lantern. Easy read." and "That gap's too wide. Here goes nothing." Its other notes were already there before this change (whether `actor` is required, the actor's voice unknown at write time, ids vs names) and were left as they are. Round 2 (both calls, the dealt examples, two checks each):
- The before call: it read "sure" and "unlikely" right ("Old ward runes. I know these. Easy." / "That gap's wide. Might not make it.").
- The departure call: it read a long-shot fail ("Those runes beat me. Long shot anyway.") and a sure fail ("Ow, my wrist! Should've been easy.") right too.
- It flagged one thing: a check rated "sure" that still failed reads as a contradiction. So the top band is "very likely".
- Its other notes were already there before this change (the actor's voice, ids vs names, "Balanced Fighter", the purse wording).

Tests (`v5/test/dialogue.test.ts`, D-1156 block) check:
- the bands read at their floors, and the request's bands equal `checkPreview`'s odds and appear in the prompt;
- each call has one dealt check example a kind, and the examples vary between calls;
- every check is a speaking step of the departure call;
- the stock lines follow the band.

The run screen's wait adds a pause of up to the call's length at the start of a quest with the AI on (a few seconds). `docs/design/ui-ai.md` updated (the Quest run row, the stock lines).
