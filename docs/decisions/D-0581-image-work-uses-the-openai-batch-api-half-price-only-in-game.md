---
id: D-0581
title: Image work uses the OpenAI Batch API (half price); only in-game on-demand generation calls the API directly
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0587     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0206]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The unit art set grows to 540 images at about $0.043 a merc (D-0565, D-0576). OpenAI's Batch API takes both image endpoints (`/v1/images/generations`, and `/v1/images/edits` with JSON bodies that reference the input image by `file_id`), for `gpt-image-2.5-sunburst` too, and its price for every image token type is exactly half the standard one (pricing page, 2026-11-13: image output $15 vs $30 per 1M tokens, image input $4 vs $8, text input $2.50 vs $5). Results come back within 24 hours.

E-0206 `batch-test.mjs` (2026-11-13) sent the recipe's two medium calls for the alchemist through it. The splash-and-faces call came back in 22 minutes with the same usage as a direct call (798 text in, 439 image out), so it costs $0.0086 instead of $0.0172. The sprite-sheet edit was still queued when this was recorded. The account's key cannot read billed costs (the costs API needs an admin key), so the halving rests on the rate card and matching usage. The dashboard shows the actual charge.

## Decision

The designer, verbatim: "do test open ai batch api if it takes image calls", then "if it works, please put a permanentn ote to do all image generation related work (except when we finally put an in-game image gen, and even then, for that one) on batch api", then "ok sounds good. that means image costs are halved, great", then "pls record that for doing image work esp. the heavy ones it should use batch calls".

1. **Image work goes through the Batch API:** experiments, art sets, re-rolls and sample rounds, on any image model that Batch takes. A heavy run (a whole set or many sheets) always does.
2. **The exception is in-game generation.** When the online game generates images on demand, those calls go direct, because a player is waiting.
3. **A small loop that needs an answer in minutes** (a one-image check the designer is waiting on) may go direct. It is the exception; batch it when the wait is fine.
4. **Two-step recipes run as two batches.** The sprite sheet is an edit of the splash, so the splashes go in one batch and their sheets in a second batch after it lands. A batch serves one endpoint.

## Consequences

- **Cost:** about $0.0215 a merc (splash $0.0086 + sheet about $0.0135). The 540-image set is about $12, $14–15 with re-rolls.
- **Scripts:** `batch-test.mjs` (E-0206) is the pattern: upload the input image as a file (purpose `vision`), write one JSONL line per call, create the batch, poll it, then save the images and their usage. The batched set runner is built from it.
- **Records:** cost logs record the batch price (half the direct price from usage).
- **AGENTS.md** (image rule) and ui-ai.md (Images) carry this.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
