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

A check's before bubble is written by the run's before call, by the merc who steps up to it (`actor`). Before this change the call knew the check's skill and stake but not the odds, so a merc facing a 5% check sounded as sure as one facing 95%. The AI-off stock lines were all confident too. On week 1 most solo checks are long shots (69 of 117 quests over 39 seeds), so the mismatch showed often.

## Decision

- Each check the run request carries gets `odds`, one word band for the merc who will face it. The merc is the squad's best at that skill (`checker`), and the odds are the engine's own `checkChance`, with that merc's packed item counted (a Map). The bands, at or over each floor (`P.ai.oddsBands`): **sure** 85%+, **likely** 60-85%, **a toss-up** 40-60%, **unlikely** 15-40%, **a long shot** under 15%. Mercs don't die mid-quest, so the plan-time goer is the one who tries it.
- The before prompt (no new call): each check line ends `Odds: <band>.`; the check instruction gains one sentence that names the bands once, "They sound as sure as their odds: sure, likely, a toss-up, unlikely or a long shot."; the check example shows its odds (likely), and a second example shows a long shot (`n3 (room "Cellar": Rotten stair, an Athletics check to get past it. Odds: a long shot): actor: That stair won't hold me. Here goes.`). That adds 42 words to the system prompt (157 to 199 in the rendered sample), plus 2-4 words a check in the user part.
- The AI-off before line (`CHECK_BEFORE`) is a table of three plain lines per band, from "Leave the jammed winch to me." down to "I don't think I can handle the jammed winch."
- The departure (after) call is unchanged: it already says how the check went.

## Consequences

A zero-context Opus reader, given the full rendered prompt for a two-merc quest with a "sure" Lore check and an "unlikely" Athletics check, read both: it wrote "Old runes on this lantern. Easy read." and "That gap's too wide. Here goes nothing." Its other notes were already there before this change (whether `actor` is required, the actor's voice unknown at write time, ids vs names) and were left as they are. Tests (`v5/test/dialogue.test.ts`, D-1156 block) check that the bands read at their floors, that the request's bands equal `checkPreview`'s odds and appear in the prompt, and that the stock line follows the band. `docs/design/ui-ai.md` updated (the Quest run row, stock lines).
