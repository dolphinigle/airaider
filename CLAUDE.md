# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status
- **Prototype v5, post-build: balance and playtest (built and tagged `v5-playable` 2026-11-03).** A turn-based RimWorld with Song of Syx balancing and autobattler combat (D-0290, D-0289). v4 is done (tag `v4-final`, code in `v4/`, spec in `docs/archive/v4/design/`); v1–v4 are archived.
- **Handover (2026-11-04):** the work goes to Codex; its rules are `AGENTS.md`, its briefing `docs/handover-codex.md`. Keep AGENTS.md and this file in step.
- Start every session with **`docs/NOW.md`** (where we are), then `docs/vision.md`.
- **Accepted decisions are law** (`docs/decisions/`). `docs/design/` is the living spec built from them, and code follows design/. If a case isn't covered, write a *proposed* decision for the designer; rulings stay with the designer.

## Records: where everything goes
**Record as you go, unprompted. The designer should never have to ask.** Use the **`records` skill** whenever you run a test, sim, playtest or lab, record a ruling, or end a session. Hooks back this up: SessionStart loads NOW.md, and Stop runs `rec.mjs check` and flags uncommitted records. The map is `docs/README.md`:
- experiments → `experiments/E-NNNN-slug/` (record + scripts + samples; `raw/` gitignored)
- decisions → `docs/decisions/D-NNNN-slug.md` (immutable once accepted; supersede, never edit)
- lessons (works / doesn't / open) → `docs/findings.md`: **cross-check every new idea against it** before proposing or trying it
- current spec → `docs/design/` · status → `docs/NOW.md` · outside material → `docs/reference/`
- v1–v4 docs → `docs/archive/` (frozen, ARCHIVED-bannered, NOT v5 design): reuse an idea only through a v5 decision with `sources:`. v4 process/tooling decisions stay in force (D-0290)
- `node tools/rec.mjs decision|experiment "Title"` numbers new records; `node tools/rec.mjs check` before committing.

## Working style
- **Compaction (no amnesia).** When the designer says "ready to compact", first write the live state to `docs/NOW.md` (task in flight, open questions, next step, files and decision IDs in play) and commit it; then reply "ready". After a compaction (a summary opens the context), before acting: re-read `docs/NOW.md` and every decision, design or experiment file the summary names, then state the current task and next step in one line. Facts missing from the summary are read from files, never guessed.
- **Be terse. Save tokens.** Short answers, minimal preamble, no recap of what you just did.
- **Principles, not instance-patches.** In prompts and code alike, fix the class, never bolt on the specific example that failed. Examples are sticky, and instance-patches are brittle.
- **Positive instructions, no ban lists.** Say what to do; steer voice with samples.
- **Prompts are written for cheap models, short and simple (D-0278).** A rule buried in a long prompt does not exist for a small model; every input it sees becomes material. Adding a rule or input means merging or cutting another first; detail that helps Opus swamps Luna.
- **You can't drive a browser.** Every player-facing surface must also be playable as text, so you can playtest by playing, never by simulating a UI you can't run.
- **Division of labor (designer-ruled 2026-07-19): Fable plans, Opus codes.** Plans, prompt design and judging stay with the main session. Manual coding is delegated to Opus subagents, whose output is verified.
- **The designer judges design, not code.** Keep engine constraints out of design discussions. The engine is Claude's to solve, and recorded as `decided-by: claude`.
- Throwaway prototype: design-learning per hour beats robustness. Fun before balance.

## Git (D-0003)
`main` is the trunk. Stage files by name. Commit prefixes: `decision:` `exp:` `design:` `docs:` `v5:` `tools:`. Checkpoints are annotated tags `v5-<milestone>`. Never commit secrets, `raw/`, saves or logs.

## Layout
- `docs/`: vision, NOW, decisions, design, reference, archive
- `experiments/`: one folder per test
- `tools/rec.mjs`: records tool · `tools/githooks/`: pre-commit runs `rec.mjs check` (enable: `git config core.hooksPath tools/githooks`)
- `v4/`: the v4 prototype code (done, frozen)
- v3 code: tag `v3-final`, playable checkout at `../airaider-v3`

## Secrets
**Game AI model: `gpt-6-luna` for every call (D-0124, design/ui-ai.md).** **Images MUST be cheap (D-0209): game-generated images ALWAYS use `gpt-image-2` at `low`, one call per character at 2048x1024 (splash plus six poses in a 3x2 grid, about $0.006; D-0319), never its medium or high; ONLY images made once and reused (final UI art; NEVER placeholders) may use `high` or a pricier model. Price every batch first.** `OPENAI_API_KEY` lives in `/home/irvan/airaider/.env` + `~/.airaider/openai.env` (gitignored). Read for dogfooding only; never print or commit. **Tests, labs and pen-and-paper checks use Claude stand-ins (Haiku or Sonnet subagents) for the game AI, never the OpenAI key** (designer, 2026-10-31); gpt-6-luna runs only in the built game, or when the designer asks for it.
