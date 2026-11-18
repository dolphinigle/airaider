---
id: D-1014
title: The status board is capped and sectioned, amendments are indexed, balance numbers have one generated home
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0001]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer asked, 2026-11-18, verbatim: "pls check the repo's documentation guide (the one recording decisions etc), whether it has been working well. is it easy to lookup information? is it easy to identify which is the latest info on certain designs?" The audit found:
- `docs/NOW.md` at 364 KB against its "short list" rule. Every session and every /compact appended a section; nothing left. The SessionStart hook printed it, plus all 137 KB of `findings.md` (488 KB).
- The current balance numbers lived only in `params.ts`, and `balance.md` hand-copied them in two tables.
- 46+ accepted records changed part of an earlier one with no marker on it.
- 14 proposals stale since late October.
- Design summaries naming merged branches.
- Two agent reviews filed in `design/` as if they were the spec.

The designer, verbatim: "yes do the fixes, in particular, the now.md should have a rule so you dont have to keep fixing it. current numbers definitely have specific for balancing, but dont put nubmers int too much yet, ill teach you about balancing after then we can set its initial numbers. the rest sure". Then: "so none of the documentation writing guide/instrucitons in claude.md and the like needs updating?"

## Decision

1. **NOW.md is rewritten, never appended.** It has exactly four sections (In flight / Next / Waiting on the designer / Branches and worktrees) and stays under 10 KB. `rec.mjs check` fails otherwise, so the pre-commit hook and the Stop hook enforce it. Done work leaves the board, because its record is the decision, the experiment or the commit. Deferred ideas go to `future-todo.md`, balance feedback to `balancer-todo.md`, and working rules to `AGENTS.md`. A /compact handover rewrites "In flight"; it never adds a "state at the Nth compact" section.
2. **The SessionStart hook prints NOW.md and only each lesson's bold claim** from `findings.md`. The detail is read there when a claim touches the work.
3. **Partial changes are indexed: `amends: [D-…]`.** The later record names the earlier one, and the decisions index shows "amended by" on the earlier one, whose own file is never edited. Wholesale replacement stays `supersedes` / `superseded-by`. Backfilled from the text of 58 accepted records.
4. **Balance numbers have one home, `docs/design/balance-numbers.md`.** It holds:
   - the root targets the balancer sets;
   - the numbers derived from them;
   - today's code values, generated from `params.ts` between `<!-- params:start keys -->` / `<!-- params:end -->`, so no page hand-copies a number (`check` fails when stale).

   The targets wait for the designer's walkthrough.
5. **A design page's summary line carries no build status** (no branch); `check` flags one. Agent reviews and advice go to `docs/reference/`, not `design/`.
6. **The stale proposals were closed** with a "Closed (2026-11-18)" note: v4's by D-0290, crafting's by D-0403 and the forge, D-0364 → D-0366, D-0391 → D-0405, D-0531 → D-0805.

## Consequences

- `docs/README.md`, `AGENTS.md`, the records skill and the decision template carry these rules.
- The old board stays readable with `git show e02a51e4e:docs/NOW.md`. Its live items moved to NOW.md, FT-018, FT-019, BT-018 and BT-019.
- Any change to a quoted `params.ts` key makes `check` ask for `rec.mjs index` in the same commit.
