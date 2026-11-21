# Brief: E-0383 fix pass, make every rule in balance.md hold on paper

You are the balancer for airaider (prototype v5). `docs/design/balance.md` is THE balance document: Start here, 12 core principles, rules R1-R83 (each with the designer's words, the row it reads, its check and its status) and the Core Balancing Table. 28 rules are marked **BROKEN (E-0383)**. Your job: make every rule hold on paper, fixed in the formula, each with a `--check` assertion. Then apply.

The designer, verbatim, on this pass: "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else." / "rmb no benching, all pen and paper". Read balance.md sections 1-3 in full before you touch anything, and follow its core principles: derive, never invent, never ask what the table derives, no numbers outside the table, and fix the most correct tunable.

## Where you work

`/home/irvan/airaider-fix` (branch fix/inline). Commit there as you go, WIP commits early:
- run `node tools/rec.mjs index`, then `node tools/rec.mjs check`;
- `git add` new files;
- `timeout 110 git commit -q -m "..." -- <paths>`;
- end each message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01H3kcrRPjW5cJmuztPwhLfB`.

Never commit on main, push or merge. Machine rules:
- heavy things under `flock /tmp/airaider-heavy.lock`;
- never touch ports 5174/3211, 5175/3212, 5180/3213, and never `pkill -f`;
- never write `v5/saves`; no OpenAI calls; never `git stash`;
- don't touch `experiments/E-0359-*/prompts/` or `v5/.tmp/`.

**NO BENCHING:** no auto-player, no seed runs, no CLI games. Everything is on paper (`tools/balance/`) and in unit tests.

## What to do

1. **One `--check` indicator per rule** (in `tools/balance/derive.mjs` with `bad(...)`, or in `balance-table.mjs`), named by its rule number (`R30`, for example), asserting the rule's **Check** line. Where a rule's check says "not yet checked", write the check. Where a check can't be computed on paper, say so in balance.md. Replace today's `sum` indicator with R1/R3/R4's real check: production counts the squad at merc WP and the Morale staff at E − toggles (R1, R12, D-1100 point 19); Morale + Prestige + decay + surplus = production; Lv 1-2 may run negative (R24), Lv 3 on not.
2. **Fix each BROKEN rule in the formula.** Fix the twin miss together (R1, R30, R45, R46, R47; audit A, misses 1-2):
   - the squad's WP goes into consumption, so X1 ≈ 0.40;
   - the quest surplus is over its 1x part (budget ÷ multiplier);
   - side incomes are ½ of that surplus.

   Never count the same WP twice. Then the rest, by the rule's text:
   - decay ½ / ½ (R5);
   - the opening without the Market stall unless the Market is bought (R25);
   - starting wood 10 (R26: a tunable START_WOOD = 10; write max(START_WOOD, derived));
   - Lv 21 at 250% with four gold levels (R16, R17: EFF[21] 2.5, GOLD_LEVELS[21] 0.4);
   - the Prestige a purchase holds from the tier peaks (R40, with the jump levels smoothed between, principle 12);
   - the progress share (R48), and no row behind the one before (R35);
   - ticket weights at the written weights (R63);
   - the lootbox at most about 10% of rewards (R61: fit the box row's weight so no difficulty deals a box in more than 10% of its quests at any level the table plays it, and make a quest's or request's box draw its contents at the source's difficulty odds, an engine change in `v5/src/engine/loot/index.ts` openBox and its callers);
   - the drops a loss keeps (R64);
   - the Inn and Captive Market k at their full E (R70);
   - the 5★ Value band (R75);
   - the outside Material value (R76: `v5/src/engine/roster/tickets.ts:178`);
   - the thralls' U with the squad's goods (R37, R38);
   - the opening ledger crediting each looted good as itself (R80, D-1100 point 11; the parked patch at `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/wood-ledger.patch` credits only wood; extend it to every good the ledger draws);
   - every other BROKEN rule.
3. **Two rules wait for the designer** (balance.md section 6): R36 target completeness, and tier-3 goods at Lv 2. Leave them as they are and say so; don't decide them.
4. **A miss no rule explains is a missing formula, or a question for the designer.** List it; never patch a number.
5. **Apply:** `node tools/balance-apply.mjs --dry-run`, read every change, then apply. Repeat until `--dry-run` is empty, with `--check` clean except the two waiting rules. Then:
   - `cd v5 && flock /tmp/airaider-heavy.lock npm test`;
   - `npm run typecheck`;
   - regenerate the WP golden if it moves, and say so.

   Fix tests that encode the old numbers. Don't weaken a test that guards a rule.
6. **Update balance.md:** each rule's Status (holds, or what is still open) and its Check line; regenerate the blocks with `node tools/balance-table.mjs --doc`; record the tunables moved in E-0383's README Result ("### The fix pass").

## Report (your final message)

Under 600 words:
- the `--check` result;
- rules holding / broken / waiting;
- the key numbers before and after: X1, the T1 price, the progress at Lv 3 / 9 / 14 / 19, starting gold and goods, ticket weights, the box rate, the 5★ band, Inn k;
- the tunables moved;
- the commits;
- the test numbers;
- every place you were unsure, or that needs the designer.
