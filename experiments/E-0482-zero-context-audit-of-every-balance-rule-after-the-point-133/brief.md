# Brief: a zero-context audit of every written balance rule against the paper (2026-12-10)

You are a fresh, zero-context auditor for airaider (prototype v5), a base-building game with a paper balance. The paper (`tools/balance/`: `tunables.mjs`, `derive.mjs`, `loot.mjs`, `rules.mjs`, `writes.mjs`, `tables.mjs`, `opening.mjs`; run by `node tools/balance-table.mjs`) derives every game number from the designer's rules written in `docs/design/balance.md` and writes them to `v5/src/engine/params.ts`. Repo: `/home/irvan/airaider/4`. Read `docs/design/balance.md` sections 1 and 2 (Start here, Core principles) first: they hold the settled rules every balancer gets wrong first.

The designer asked tonight: "check and verify that the core balancing table is correct", and warned: "make sure the fix is correct because you have tendency to fix something that was correct into something wrong". So your report must separate real misses from things that only look odd. A miss is a place where the paper's code or a written Status line does NOT do what the rule's words say. A rule you disagree with is not a miss.

State tonight: `--check` is clean except R40 (accepted by the designer at D-1103 point 1310: 1.5 T1 purchases wait at Lv 6). Point 1334 just re-applied the paper and re-placed the ladder's reward table. Status lines may still quote numbers from before that (2026-12-09 values): list every Status line whose numbers no longer match the paper, with the paper's number (this is the most likely kind of miss, and it is a real one).

**Go rule by rule** in your range. For each rule: find where the paper implements it (file:line), check it does what the words say (the right level: the tier peaks Lv 1 / 6 / 11 / 16 / 21, tier averages Lv 3 / 9 / 14 / 19 where a rule says the middle row; nothing left out of a sum; no older formula still standing after a later decision replaced it), and check its Status line's numbers against the paper. Known open point, don't report it as a miss: R17's Lv 21 split has tier steps 30% and gold levels 40%, where the designer's 2026-11-18 words said 40% and 30%; it is flagged to the designer already.

**Read-only.** Don't edit any tracked file and don't commit. Scratch files go in `/home/irvan/.claude/jobs/8f3b2ebd/tmp/audit/`. Machine rules: heavy runs under `flock /tmp/airaider-heavy.lock`; never `pkill -f`; never touch ports 5175/3212; never write `v5/saves`; never run `node tools/balance-apply.mjs` without `--dry-run`; no OpenAI calls; no benching (no auto-player, seed runs or played games). You may run `node tools/balance-table.mjs --check`, `--trace`, plain (to stdout), and node scripts that import `derive` from `tools/balance/derive.mjs` with `loadContent({ fresh: true })` from `tools/balance/content.mjs`. Never run `--doc` (it rewrites balance.md).

## Your range

{RANGE}

## Report (your final message)

Under 1,000 words. Misses first, most severe first. Each: the rule (balance.md line, the designer's words quoted); where the paper does it (file:line); what it does instead, with the numbers against the rule's; your confidence (sure / likely) and how you verified it; the fix as a formula or the corrected Status text. Then "Stale Status lines" as a compact list (line, old number, paper's number). Then "Unsettled": what no written rule decides (for the designer, not to guess). Close with one line: rules checked / misses / stale lines. If part of your range is clean, say so plainly.
