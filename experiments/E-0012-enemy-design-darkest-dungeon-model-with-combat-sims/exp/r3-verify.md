# E-0012 R3 adversarial verify (2026-10-23)

Target: R3 bosses v2 (`round2-brief.md` R3). **There was no `r3-*.md` record when this ran.** R3 left `exp/r3-bosses.mjs`, `exp/r3-mechanics.mjs`, an empty `raw/r3-escort.txt` and no `raw/r3-tune-*.json`. No R3 process was running. So this verify checks:
- the claims written into R3's code (each mechanic's contract in the header comments, and the brief's R3 asks);
- all four R3 commands, rerun on fresh seeds;
- the code paths behind each mechanic.

A later `r3-*.md` should be read against the numbers below.

Script: `exp/r3-verify.mjs` (new; it imports the sim and `r3-mechanics.mjs`, changes no shared file, and writes only `raw/r3v-*`). It has three commands:
- `audit`: counters per mechanic and per policy;
- `tune`: dmgX per arm on fresh seeds, at each level;
- `cap`: Doom against the cap, analytic.

Raw output: `raw/r3v-audit-L{3,5,8}.txt`, `raw/r3v-tune-L{3,5,10}.txt`, `raw/r3v-tune-core-L5.txt`, `raw/r3v-main.txt`, `raw/r3v-escort.txt`, `raw/r3v-kits.txt`.

Runs, all on the R3 bed (3 rule packs, designed squad, heuristic, HP carried, slope 0.025, K.escort 1.5, bossHp 1.15). All arms are paired on the same carried state.

| run | seeds | n | notes |
|---|---|---|---|
| `audit` | 60001-60300 | ~290 reach the boss per level | |
| `tune` | 61001-61300 | | |
| `main` | 70001-70300 | | dmgX from my Lv 5 tune; rollout on 38-40 per level |
| `escort` | 71001-71300 | | its kits sub-run is hard-coded to seeds 4001-4200 |
| `kits` | 72001-72200 | 200 | |

Error bars: boss win ±4-5. Paired heur−naive ±6. Rollout−heur ±7-15 at n≈40. Spike rate ±2.5-3.5.

## Claims (R3's mechanic contracts and the brief's asks)

| # | claim | verdict | evidence |
|---|---|---|---|
| 1 | Every mechanic draws on **one escort budget** | **CONFIRMED on threat, not on HP** | Escort threat is 1.50 for core and crew, and 1.54-1.57 for picked escorts (`pickEsc` may overspend by +0.35). The **walls carry 0.52 of the boss's HP, against 0.30 for back escorts.** The reason: equal threat buys Guards with far more HP. Summoner adds about 1.0 free Fodder a fight on top of the budget. |
| 2 | Countdown v2: count and rank shown, fires every 3 rounds, interruptible, single target on the shown rank | **CONFIRMED (mechanics)** | Code: `u.countdown` carries the count each round. The intent is set before `startRound` plans actions, so the boss shows Doom plus one regular action. The target is whoever stands in the rank when Doom fires. A landed stun drops it. Doom fires in rounds 3, 6, 9 (the round-1 off-by-one is gone). Measured: 1.45-1.57 shown and 1.24-1.31 fired per fight. |
| 3 | Countdown answers: swap a sturdier merc in, Guard, pre-heal or Brace, stun | **REFUTED for swap and Brace (by the cap)** | Doom = 2.2 F = 0.61-0.74 of an average merc's HP (Lv 1-10). `capShown` 0.5 applies **after** mitigation, so **71-82% of Doom hits are capped**, and every merc takes about 48% of its *own* max HP. A "sturdier merc" takes the same share. Brace (25%) cuts a Doom only from 48% to 41.5-45% (audit Lv 3/5/8; `cap` table: 0-12 points, not 25). Swapping in pays only when the occupant is under 50% HP. Guarding was used 0.01-0.02 times a fight. |
| 4 | The aware player reads rank-targeted threats and finds the swap | **REFUTED (inert)** | aware's choice differs from the heuristic on **0.0-1.1% of decisions**. Paired aware−heur boss win: 0±2 for every arm at Lv 3/5/8 (audit) and 0±2 at Lv 3-10 (main). The cap in #3 makes the swap worthless, and the move must beat the whole score of the heuristic's best action. Any "the aware player finds or misses the answer" result is the heuristic's result. |
| 5 | Core v2a (walls never regrow) / v2b (killing a wall exposes the core) fix the X5 slog | **CONFIRMED on slog; the arms are easy because of the kit** | Slog 1.4-2.0% (noregrow) and 0.7-1.7% (window), against 14-15% in X5. Exposure fires on 1.9-2.3 walls a fight. **Untuned, core wins 88-96% against the frame's 71-78%.** It needs **dmgX ≈ 1.75** to match (`tune-core`: 1.77 / 1.72). R3's grid stops at 1.3, so `tune` clamps core at 1.3 and core stays about 8-10 points too easy. Cause: the core keeps the weak back-rank kit, and Guard walls (dmg weight 0.6) replace damage-dealing escorts. |
| 6 | Crew v2 (crew in the back, shot shown with its count, crew leave when the boss falls) fixes the X5 T4 failure | **CONFIRMED** | Heuristic kills 1.15-1.31 crew a fight against 0.6 for naive. Shots fired: 0.6-0.8 against 1.07-1.17. Tuned T4 for crew equals the frame's (boss h−n +17/+34/+38/+43 at Lv 3/5/8/10). **But crew is the most expensive mechanic: dmgX 0.65-0.72.** The unscaled Big Shot plus fresh crew (`mk` outside `payFrom`, so they arrive at full Fodder HP) cost a third of the boss's own damage. |
| 7 | Hostage v2: held merc untargetable, loses ≤1 turn, a debuff breaks the grip | **CONFIRMED (mechanics); the answer is near-inert** | Engine: held mercs are out of `targetSets` (area included) and take no damage. 0.87-0.96 held turns lost a fight. Spikes 2.4-7.3%, against the frame's 3.1-7.7, so X5's hold spikes are gone and "removal ≠ punishment" holds. **But the grip breaks by debuff only 0.09-0.17 times a fight; it times out 0.8 times.** Boss damage taken during holds is 5% of the total. The answer can save at most one turn, the heuristic does not know about it, and the arm prices at dmgX 0.95-0.99 (≈ frame). |
| 8 | Mirror is "scaled to the frame's punch" | **WEAKENED** | Matching `kitPunch` still leaves mirror harder: it needs **dmgX 0.86-0.95**. It also has the highest spike rate: 6.1% at Lv 5 and **10.1% at Lv 10**. `kitPunch` ignores crit, statuses, cooldowns and hit concentration. Price by measured threat, not nominal punch. |
| 9 | One knob (dmgX) tunes each arm to the frame | **CONFIRMED, transfers across levels** | Per-level tunes (fresh seeds): countdown 0.98/0.98/1.03, crew 0.71/0.65/0.72, phase 0.80/0.78/0.82, mirror 0.88/0.86/0.95, hostage 0.99/0.95/0.99, summoner 0.94/0.95/1.04, breaker 1.11/1.08/1.12 (Lv 3/5/10). With the Lv 5 tune, every arm sits within ±5 of the frame at Lv 3-10. Caveat: core is off R3's grid (#5). |
| 10 | Escorts in front / split / flee fix the reach gap (X5: −27 to −36) | **WEAKENED** | Win is the same for back, front, split and flee (73-81). Reach Δ (with − without): back **+35 / +25**, front +16 / +19, split +21 / +18, flee +23 / +18, none +6 / +2 (Lv 5 / 8, unpaired ±8-12). Moving the escorts halves the gap; it does not close it. **Front fails T7** at Lv 8/10 (spikes 7.5 / 10.5%). Removing the escorts takes about 20 points off the boss (none: 95-97% win, 4.4 rounds). The escorts make the fight, not the frame. The brief's "escorts in ranks 2-3" cannot be built with a size-2 boss and 2 escorts. Split (1 + boss 2-3 + 4) is the closest. |
| 11 | Each mechanic rewards a non-damage tool (kits) | **REFUTED with these proxies** | Δ−frame (how much more this arm asks for a kit than the frame does) is within ±11 for every arm and every kit (reach, healer, control, tank, debuff). Its **sign flips between Lv 5 and 8** in most cells: phase/debuff +7 → −3, hostage/debuff +5 → −7, core-window/reach +9 → +1. No mechanic asks for a kit beyond the frame. Reach (+18-35), healer (+8-24) and debuff (+6-17) matter for **all** arms alike. Control (≈0) and tank (≈0, −11 to +4) still never help (findings: "Taunt as built was never worth a turn"). |
| 12 | Players answer the mechanic (action tags on answer turns) | **REFUTED** | On turns with a shown big threat, the action mix equals the all-turn mix in every arm at Lv 5. Examples: countdown heur heal 14 vs 13, brace 2 vs 2, move 9 vs 9, stun 2 vs 2; rollout the same. No mechanic changes what the heuristic or the rollout does. |
| 13 | Tuned arms pass T1, T3, T4, T5, T7 | **MIXED** | **T3 pass** (by construction): boss 74-84%, quest 73-81%. **T1 fails low:** boss fights run 5.1-6.2 rounds for most arms (crew 5.1-5.5) against the 6-10 target. **T4:** quest h−n is 28-36 at Lv 3 (countdown and breaker 29, split 28) and ≥45 from Lv 5; boss-only h−n is +12-23 at Lv 3. T4 grows with level (+15 → +49), so naive decays with level. **T5:** 15-31, at the 15 edge at Lv 10 (countdown, mirror, breaker 15). **T7 fails:** spikes rise with level, Lv 10 frame 7.7%, mirror 10.1, countdown 8.7, breaker 8.4, summoner 7.3, hostage 7.3. Slog exceeds 2% for breaker (4.7% Lv 5, 3.5% Lv 10) and mirror (3.1% Lv 10). |

## Against design-v1, the brief, decisions, findings

- **C4 vs the cap order:** C4 says a big threat is answerable. A shown ult sized above the cap makes damage reduction and "sturdier merc" answers worth almost nothing, because the cap clamps the mitigated number. **Principle: a telegraphed hit is sized so that mitigation still moves it.** Either (a) the cap applies to the pre-mitigation hit, or (b) shown ults are ≤ cap/(1 − typical mitigation), about 0.35 of max HP before Brace. This touches brief item 2 ("caps act on the final number"), so it needs a ruling, not a sim tweak.
- **E9 "two or three valid answers each":** not met by any arm under these proxies. Countdown's answers are capped away (#3). Hostage's answer is worth ≤1 turn (#7). Core-window's burst window is taken passively (heuristic damage-in-window share 65% vs naive 60%, with no window reading). The arms differ in **price** (dmgX 0.65-1.75), not in the decisions they ask for.
- **Principle candidate (useful, measured):** price a boss mechanic in the boss's own damage budget. Measured dmgX: crew 0.65, phase 0.78, mirror 0.86, hostage / summoner 0.95, countdown 0.98, breaker 1.08, core 1.75. This fits brief item 4 ("reward follows measured threat") and x5-verify's principle 6.
- **D-0041 / D-0069:** no conflict. One action each per round, and the boss's 2 actions are both shown.
- **C8:** boss win is level-flat (75-77% for the frame at Lv 3-10). Spikes and T4 are not level-flat, and this comes from the frame and level slope (dmgPerLv), not from the mechanics.

## Missed

1. **No record.** R3's escort run produced nothing and no tune file exists, so none of its claims are on disk. Rerun it with R3's `tune` on a grid reaching 2.0 (core needs about 1.75).
2. **Cap after mitigation** (#3) blunts every defensive answer to every capped shown hit: Doom, Charging, any big intent. It is a cross-cutting finding, not a countdown detail.
3. **Policy proxies cannot read mechanic-specific answers:** grip-break by debuff, burst in the exposure window, kill crew to delay the shot. The heuristic gets crew kills only through generic threat. The rollout only re-ranks the heuristic's top 5. A null for "this mechanic rewards X" remains "these proxies don't find X".
4. **Fresh adds escape the budget:** regrown walls (Guard × 0.6 HP) and called crew (full HP) are not scaled by `payFrom`. Summons are free by design (priced in actions), but that should be stated.
5. **Escort kits seeds:** `escort` hard-codes its reach sub-run to seeds 4001-4200 (it ignores `S0`), so that part of #10 is not on fresh seeds. `kits` and `main` take `S0`.
6. **T7 at Lv 10** fails for the frame itself (7.7%), so tune spikes on the frame (or on `dmgPerLv`) before ranking mechanics on T7.
