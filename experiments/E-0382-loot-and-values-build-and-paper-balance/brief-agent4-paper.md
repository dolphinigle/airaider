# Brief: agent 4, the paper balance (E-0382 step 4)

You are agent 4 of 5 in the overnight loot and values rework of airaider (prototype v5). Agents 1-3 BUILT the engine to spec (loot engine, captives and the Broker's Hall, relics) on branch `code/loot-build`. Your job: **re-derive the paper balance so every new number comes from a formula or a key-table row, then apply it.** Agent 5 (a fresh auditor) recomputes your trace list by hand after you.

The designer, verbatim, for this night: "REMEMBER TO BALANCE WITH MATH, DERIVE NOT GUESS. DO NTO FORGET THIS OTHERWISE THE NIGHT WORK IS WASTED."

## Where to work
- ONLY `/home/irvan/airaider-loot` (branch `code/loot-build`). Never edit `/home/irvan/airaider` or `/home/irvan/airaider-fix`. Commit on `code/loot-build` as you go (WIP commits early). Never commit on main, push or merge.
- Commits: `node tools/rec.mjs index` and `node tools/rec.mjs check` first; `git add` new files; `timeout 110 git commit -q -m "..." -- <paths>`. End messages with:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01H3kcrU8x6KZa6agCbuHJzs
- Machine rules (AGENTS.md): heavy things under `flock /tmp/airaider-heavy.lock`; never touch ports 5174/3211, 5175/3212, 5180/3213; kill only by port, never `pkill -f`; never write `v5/saves`; no OpenAI calls; don't touch `experiments/E-0359-*/prompts/` or `v5/.tmp/`; never `git stash`.

## Read first, in order
1. `docs/design/balance.md` section 0 "Start here" in full, then section 3 step 3 in full (the method, the designer's lessons verbatim, THE KEY).
2. `docs/design/balance-numbers.md` "Root targets": the key table Lv 1-21, fixed / tunable / derived, Effectiveness sources, the quest reward budgets.
3. The tools: `tools/balance/tunables.mjs` (the ONLY numbers a pass moves), `tools/balance/derive.mjs`, `tools/balance-table.mjs` (`--check`, `--doc`), `tools/balance-apply.mjs` (`--dry-run`), `tools/balance/writes.mjs`.
4. The specs the build follows: `docs/design/loot.md`, `docs/design/captives.md`, `docs/design/relics.md`, `docs/design/currency.md` "Values"; the decisions D-1094 to D-1099 (designer words verbatim).
5. `experiments/E-0382-loot-and-values-build-and-paper-balance/README.md` Result: steps 1-3, each with the placeholders left for you.

## What to derive (each number needs a one-line formula in the trace list)
1. **The loot model in derive.mjs.** derive.mjs still models the old drop slots (`quest.slotKinds` etc. are gone). Replace it with the real loot engine's expectation: read the SAME table (`P.loot`, via `tree-dump.mts` or the engine) and compute, exactly (a DP over the budget left and the non-gold draws made, or an exact enumeration; no Monte Carlo as the tuning input), per difficulty and level: the expected gold, goods (by tier), recruit / captive / Material tickets, items, boxes (and their contents) a quest's loot half pays. A quest pays half gold, half loot (D-1097 point 14).
2. **Put loot in the key table.** Each kind of loot gets its place in WP terms (balance.md section 0's last rule: production, consumption, progression, Effectiveness, exchange, or a quest reward inside the quest budget). Goods from loot vs the needs; the gold half vs the time/progress block (progress = the weekly quest's expected surplus + side incomes); the opening walkthrough (`balance-table.mjs` "opening") must still work with the quest paying half its old gold in coin.
3. **Fit the ticket weights** (D-1098 point 37, D-1099 point 9): the recruit and Material ticket row weights so each lands the key table's needs a game (E-0380's Unknowns, recruits from the manpower rows, Materials from the relic slots). The captive ticket keeps 0.3 (no target: the designer's number; flag it). Make the weights tunables or derived, as the method says, and write them.
4. **The placeholders from steps 1-3**, each derived:
   - `P.loot.leanWeight` (the War Room lean's added row weight): from the War Room's Effectiveness share in the key table, or flag it.
   - `P.prestige.ladder.boxes`: the box rungs' places and worths. The ladder is an outside bonus, rungs about every 3 weeks, prizes small (balance.md section 0). Each box's worth is pegged to the economy where the paper reaches that rung (D-1099 point 4: "sufficiently balanced as bonus (so not too big to break the game at that point)"). Write the formula.
   - `P.base.brokerW`, `P.roster.mercWp`, `P.roster.levelWeeks`, `P.broker.reroll` (agent 2).
   - `P.relic.valueRows`, `P.base.relicModByStar`, `P.morale.roomRelicPerPoint`, `P.morale.cellRelicPerPoint` (agent 3: they were derived on the old summed slot score and now read a 0-5 average), relic supply against slots, and derive.mjs's old forge cost.
   - The captive request budget (captives.md section 4: the ask's WP x the quest multipliers x (1 + E)) and the captive pillar's place in the key table (captives.md: the third pillar folded into the squad's gold-gaining units).
5. **Tune on paper** to no indicator (`--check`): move only the MOST CORRECT tunable, traced through the chain; a miss no tunable explains is a missing formula: fix the math. Never patch a number outside the table (no tokens, bridges, top-ups, hidden slices).
6. **Apply**: `balance-apply.mjs --dry-run`, read every change, then write it; tests green (`cd v5 && flock /tmp/airaider-heavy.lock npm test`, `npm run typecheck`), regenerate the WP golden if it moves (say so).
7. **NO BENCHING as a tuning input.** At most one confirming run at the very end, only once the paper is confident; a run that disagrees goes back to the paper (reproduce it there), never to a patch. Known from steps 1-3's sanity runs, to check ON PAPER (the opening walkthrough and the tier rows), not by running: the quest gold a week fell (63 -> 26 over 60 weeks on seed 1) because the loot half pays goods and items where the old slots paid gold; easy quests deal many tiny boxes; no seed built the Prison or the Forge in 120 weeks (so the captive and relic pillars never played: check where the paper buys them and whether the auto-player's habit lags the paper; a habit fix is fine if it uses the engine's own rule).

## Flag, don't guess
A number with no formula is the designer's target: list it, never invent it. Known: the captive ticket's count target; the Forge's upgrades now do nothing to a relic (relics.md silent).

## Records
- `balance-numbers.md`: the new rows and the generated blocks (`--doc`); a "Tunables moved" list for this pass.
- Append "### Step 4: the paper (agent 4, date)" to E-0382's Result: the trace list (number, value, formula), the tunables moved and the indicator each fixed, the flags.

## Report (your final message is the coordinator's only view)
Under 500 words: `--check` result, the trace list's size and where it is, the tunables moved, the flags for the designer, the commits, the test numbers, the one confirming run if any.
