# Brief: agent 5, the fresh audit (E-0382 step 5)

You are a fresh, zero-context auditor for airaider's overnight loot and values rework (prototype v5). Four agents built it on branch `code/loot-build` (worktree `/home/irvan/airaider-loot`): the loot engine, captives and the Broker's Hall, relics, and the paper balance. **Your job is to find what is wrong, not to confirm it.** The designer's hard rule for this night, verbatim: "REMEMBER TO BALANCE WITH MATH, DERIVE NOT GUESS." A number with no formula, a formula that does not reproduce its value, or a rule built differently from the designer's words is a finding.

**Read-only.** Do not edit any tracked file and do not commit. Scratch scripts go in `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/audit/`. Machine rules: heavy things under `flock /tmp/airaider-heavy.lock`; never touch ports 5174/3211, 5175/3212, 5180/3213; never `pkill -f`; never write `v5/saves`; no OpenAI calls; no benching (no auto-player or seed runs).

## Inputs
- The trace list: `experiments/E-0382-loot-and-values-build-and-paper-balance/README.md`, "Step 4" and "Step 4, round 2" (number, value, formula).
- The specs: `docs/design/loot.md`, `captives.md`, `relics.md`, `currency.md` "Values"; the method: `docs/design/balance.md` section 0 and section 3 step 3, `docs/design/balance-numbers.md` "Root targets".
- The rulings, verbatim: `docs/decisions/D-1094` to `D-1099` (read D-1099 from main, it has points 11 to 21 the branch lacks: `git -C /home/irvan/airaider show main:docs/decisions/D-1099-the-lootbox-rarity-does-the-work-opened-at-once-with-a-gacha-reveal.md`).
- The code: `git diff 7926585cf..HEAD --stat` in the worktree; the engine `v5/src/engine/loot/`, `contracts/broker.ts`, `roster/value.ts`, `roster/forge.ts`, `roster/index.ts`, `base/training.ts`, `base/ladder.ts`, `params.ts`; the paper `tools/balance/` (`loot.mjs`, `derive.mjs`, `tunables.mjs`, `writes.mjs`), `tools/balance-table.mjs`.

## Checks
1. **Recompute the trace list by hand** (your own script from the formulas as written, never by calling derive.mjs): every row, especially the coin splits (`P.loot.questGold`), the ticket weights and their targets (recruits 34 - 3 starters - the ladder's 22; captives half the recruits loot deals; Materials the relic slots from T2 - the ladder's 19), the box rung worths, the Inn/Market k = 0.26, `brokerW`, `relicModByStar`, the room/cell relic per point, `P.relic.valueRows`, the starting gold, the tier prices. Report each row: matches / differs (by how much, and why).
2. **The loot model against the engine**: does `tools/balance/loot.mjs` compute the same pull the engine runs (`v5/src/engine/loot/index.ts`)? Read both line by line for the rules: the variance, the cap and IR, roll-down, fixed vs take-all rows, the third non-gold draw, price multipliers, unlocks, leans, the box (star by rarity, worth / 0.9, IR by star, gold allowed inside, no box inside), the Skill XP highest-star rule.
3. **Numbers outside the table**: grep the diff for literals in `params.ts` and the engine that are new and not written by `balance-apply`/`writes.mjs` or named as the designer's. Each must be the designer's (cite the point), a derived value (cite the formula), or flagged Claude's in a spec. Anything else is a finding.
4. **Spec conformity**: for each numbered point of D-1097, D-1098 and D-1099 (1-21), is it built as worded? List each miss.
5. **Does `--check` hide anything?** Run `node tools/balance-table.mjs --check` and read what it checks; does any new row lack an indicator (e.g. the coin share drift between tier middles, the Material count of 140 a game, Lv 21 at week ~725)?

## Report (your final message)
Under 600 words: findings ranked most severe first, each with file:line or trace row, what is wrong, the evidence (your recomputed number vs theirs), and the fix it suggests. Then a one-line count: rows recomputed / matching. Say plainly if you found nothing in a check.
