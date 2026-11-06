---
id: D-0401
title: Reject the guess-the-client-hint-from-an-image minigame for Artistry, Lore and Roguery
status: rejected          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0091, E-0092, E-0093, E-0094, E-0095]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer floated a guessing minigame for the third crafting family (D-0399): the client shows a hint image (an ASCII sketch, then a picture), the answer is hidden (a commission type plus an Element and a Style, for example Fire + Water), and the player must work out what the client wants and pick Inspirations to match; harder means vaguer. It was tested end to end: Luna and Sol ASCII (E-0092, E-0093, E-0094), gpt-image-1-mini and gpt-image-2 (E-0094), and four-up hint sheets for sculpture, painting, book and counterfeit across all 6 Elements and 11 Styles (E-0095), with a playable artifact.

Designer, verbatim (2026-11-06): "this minigame of guessing what the client want from images is not fun. so i think it should be ditched. lets go back to the drawing board. for the artistry/lore/roguelike what minigame do we awnt? at this point, save and record then ready for /compact first before we go back to the earlier drawing board and see where we let off. its just not fun guessing these"

## Decision

Designer, verbatim, the reason (2026-11-06): "because ai has \"no intention\" behind the images"

**Rejected: the guess-the-answer-from-a-hint-image minigame**, in every rendering (ASCII, image, riddle). The designer played it and does not find guessing fun. Claude's reading of the reason: a guessing game is fun when a mind put an intention behind the clue (a puzzle author, a person who meant something), so the guess is a conversation with that mind. A generated image only carries the prompt it was drawn from, with nothing meant by it, so the player is decoding a lookup and not reading anyone. This also explains why E-0095's plain tier was solved almost perfectly while still feeling empty. The earlier research had warned about the same shape: a single hidden right answer turns into a lookup or into frustration (E-0091 note Z on Coffee Talk, Strange Horticulture and Moonlighter), and the Opus readers solved the plain tier almost perfectly, so the plain tier was a lookup and the harder tiers were guesswork.

**Not rejected:**
- **D-0400** (batch minor image generation as four-up quadrant sheets) stands for icons and less important images; it is a cost approach and does not depend on the minigame.
- **The commission family itself** (Artistry, Lore, Roguery as a third family of client orders; Doctor as its own division) stays; only its minigame is open again.
- **D-0399's visible-brief proposal** (visible asks, the Chronicle and Motif hand, the Ledger, Roguery's Tells sheet with Heat) is still proposed and untouched by this ruling; the designer liked the Chronicle and chose counterfeits and false papers for Roguery. Whether any of it becomes the minigame is the next conversation.

## Consequences

- Artistry, Lore and Roguery need a minigame again. Candidates come from visible-state decision acts (what the research says players love), not hidden-answer guessing.
- The sketch artifacts and E-0092 to E-0095 stay as records. They remain useful for the price and four-up findings.
- Guidance for later proposals: a minigame should not depend on reading meaning into AI-generated content; AI text and images are flavor and decoration (names, tales, pictures), never the puzzle. Also: avoid deduction and guess-the-answer designs; prefer puzzles where the state is visible and the player chooses.
