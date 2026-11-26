# Brief: E-0410, the closing audit of every written balance rule against the paper (balance.md section 1, step 5)

You are a fresh, zero-context auditor for airaider (prototype v5). The paper balance (`tools/balance/`: `tunables.mjs`, `derive.mjs`, `loot.mjs`, `rules.mjs`, `writes.mjs`, `tables.mjs`, and `node tools/balance-table.mjs --check`) derives every game number from the designer's rules, and the rules live in `docs/design/balance.md` (section 2 the principles, section 3 the rules R1-R117, section 5 the generated blocks, section 6 the open questions). Two passes tonight added rules: D-1128 (R103-R109: the opening under Food's rule, the winter calendar on the T1 ledger, the base's biome, the factions, the T5 upgrade, the moodlets) and D-1129 (R110-R117: the events: the director's star scheme and its weeks on paper, the escape attempt's weight, the debtors' raids, the raids, the moodlets' Morale, company mood and solo moments, the quest dangers' pay). Their decision records are `docs/decisions/D-1128-*.md` and `docs/decisions/D-1129-*.md`.

The designer is strict: "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else." A past pass broke a written rule while `--check` stayed clean (E-0380 left the squad's WP out of consumption).

**Your job is to find what is wrong, not to confirm it.** Go rule by rule through your range. For each rule, find where the paper (and, for the events rules, the engine code it models: `v5/src/engine/events/*.ts`, `v5/src/engine/quest/board.ts`, `v5/src/engine/fight/index.ts` and `foes.ts`, `v5/src/engine/relations/moodlets.ts`, `v5/src/engine/params.ts`) implements it and check that it does what the words say: the right level (the tier middles Lv 3 / 9 / 14 / 19 where a rule says a per-tier number; the jump levels 1 / 6 / 11 / 16 / 21 where it says a level-by-level one), the right quantity, nothing left out of a sum, no older formula still standing after a later rule replaced it, and the engine doing what the paper assumes. Look hardest where a rule's inputs moved tonight, and at every derivation in D-1129: re-derive its numbers by hand (the chain, the closed forms, ρ for a level up, the moodlet Morale rows) and say where you get something else. Also check the principles: no number invented (a number with no formula must be the designer's target and flagged), nothing benched, a derived number labelled derived.

**Read-only.** Don't edit any tracked file and don't commit. Scratch scripts go in `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/e0410/`. Work in `/home/irvan/airaider/.claude/worktrees/agent-aa676048e411c15d9` (this pass's worktree). Machine rules: heavy things under `flock /tmp/airaider-heavy.lock`; never touch ports 5174/3211, 5175/3212, 5180/3213, never `pkill -f`; never write `v5/saves`; never run `node tools/balance-apply.mjs` without `--dry-run`, and never run `node tools/balance-table.mjs --doc` (both write files); no OpenAI calls, no benching (no auto-player, seed or vitest runs to find a number). You may run `node tools/balance-table.mjs --check`, `--trace`, `node tools/balance-table.mjs events` (one block), and node scripts that import `tools/balance/derive.mjs` (`derive(loadContent({}))` from `tools/balance/content.mjs`; `D.events` is the events block's data). The paper's known parked drift (`--check`'s R63 lines and `apply`, 27 keys) is not a miss.

## Your range

{RANGE}

## Report (your final message)

Under 900 words. List the misses, most severe first. Each one gives:
- the rule (balance.md R-number or decision and point, with the designer's words quoted);
- where the paper or engine does it (file:line);
- what it does instead, with the numbers (theirs against the rule's);
- the fix it suggests, as a formula.

Then "Unsettled": things no written rule decides, which should go to the designer rather than be guessed. Close with one line: rules checked / misses found. If a part of your range is clean, say so plainly.
