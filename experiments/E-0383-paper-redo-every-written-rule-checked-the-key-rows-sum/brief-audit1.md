# Brief: E-0383 audit 1, every written balance rule against the paper

You are a fresh, zero-context auditor for airaider (prototype v5). The paper balance (`tools/balance/`: `tunables.mjs`, `derive.mjs`, `loot.mjs`, `writes.mjs`, `tables.mjs`, and `tools/balance-table.mjs --check`) derives every game number from the designer's rules and writes them to `v5/src/engine/params.ts`. **It has been caught breaking a written rule**, and the designer wants to know about every other one: "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else."

**The miss already found (don't report it again, but do report anything it hides):** since E-0380 (D-1087), the key rows leave the squad's WP out of consumption. A row's Morale + Prestige is short of manpower × merc WP by the squad's WP, and the T1 item draw X1, read at the T1 middle row (Lv 3, the averaging rule: D-1052, D-1053), fell from 0.45 to 0.2. The new `sum` indicator in `--check` flags it at every level.

**Your job is to find what is wrong, not to confirm it.** Go rule by rule. For each written rule (a designer quote, a "Fixed" row, a method step, a numbered decision point), find where the paper implements it and check that it does what the words say: the right level (the tier averages: T1 at Lv 3, T2 Lv 9, T3 Lv 14, T4 Lv 19 where a rule says the middle row; the tier peaks 1 / 6 / 11 / 16 / 21 where it says the peak), the right quantity, nothing left out of a sum, and no older formula still standing after a later decision replaced it. Look hardest at the rules that later passes changed around (E-0380, E-0382, D-1100): a rule whose inputs moved is where a miss hides.

**Read-only.** Don't edit any tracked file and don't commit. Scratch scripts go in `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0383/`. Machine rules:
- heavy things under `flock /tmp/airaider-heavy.lock`;
- never touch ports 5174/3211, 5175/3212, 5180/3213, and never `pkill -f`;
- never write `v5/saves`, and never run `node tools/balance-apply.mjs` without `--dry-run` (it writes params.ts);
- no OpenAI calls, and no benching (no auto-player or seed runs).

You may run `node tools/balance-table.mjs --check`, `--trace`, `--doc`, and node scripts that import `tools/balance/derive.mjs` (`derive(loadContent({}))` from `tools/balance/content.mjs`) to read numbers. Work in `/home/irvan/airaider-fix`.

## Your range

{RANGE}

## Report (your final message)

Under 900 words. List the misses, most severe first. Each one gives:
- the rule (file:line or decision and point, with the designer's words quoted);
- where the paper does it (file:line);
- what it does instead, with the numbers (theirs against the rule's);
- the fix it suggests, as a formula.

Then add "Unsettled": things no written rule decides, which should go to the designer rather than be guessed. Close with one line: rules checked / misses found. If a part of your range is clean, say so plainly.
