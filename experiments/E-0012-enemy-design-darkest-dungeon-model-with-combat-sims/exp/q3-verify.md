# E-0012 round 3, Q3 adversarial verify (2026-10-24)

Target: `exp/q3-bosses-synergy.md` / `.mjs` (bosses v3 + persistent foe synergy). Nothing committed; no Q3 file edited.

**Script:** `exp/q3-verify.mjs` (new). It imports the sim and Q3, with an argv guard so Q3's CLI does not run, and writes only `raw/q3v-*`. It has four commands:
- `main`: paired tables from fresh Q3 runs;
- `syn`/`synrep`: confound arms for (b);
- `doom`: Doom against the cap.

**Fresh reruns of Q3's own code.** The json files were renamed to `raw/q3v-*` so Q3's `report` never merges them.

| run | level | seeds | n | notes |
|---|---|---|---|---|
| `main` | Lv 3 / 5 / 10 | 16001-16400 | 394-396 reach the boss | rollout on 38-40 |
| `kits` | Lv 5 | 17001-17400 | 400 | |
| `syn` | Lv 10 | 18001-18600 | 600 | |
| `syn` rollout on the strong carriers | Lv 5 | 18601-18700 | 100 | |
| verify `syn` arms | Lv 5 | 28001-28600 | 600 | paired |

**Raw output:**
- `raw/q3v-main.txt` (+ the per-chunk `q3v-main-L*.txt` tables);
- `raw/q3v-kits-L5.txt`;
- `raw/q3v-syn-L10.txt`;
- `raw/q3v-synro-L5.txt`;
- `raw/q3v-synB-L5.txt`.

± is 95%, paired unless marked. Win and HP are in points.

## (a) Bosses

| # | Q3 claim | verdict | evidence (fresh seeds) |
|---|---|---|---|
| 1 | T1, T3, T4, T5 and T7 spike/lock pass at Lv 3/5/10, and the Lv 5 dmgX transfers (every arm within ±6 of the frame) | **CONFIRMED** | Boss win when reached: 71-85 (frame 77/78/78). Rounds 6.1-8.7. Quest h−n: +32..+64. T5: +14..+31 (one Lv 5 chunk has mirror at +14±8; pooled ≈ +19). Spikes 0-3%, locks 0. Arms against the frame: Lv 3 −2..+6, Lv 10 −6..+5. |
| 2 | **T7 slog fails at Lv 10 because of the frame** (frame 9.9% of boss fights = 2.5% of quest fights) | **WEAKENED** | Frame slog at Lv 10: 7.1 / 6.6% → **≈ 1.7% of quest fights, at the line, not over it**. The failure belongs to the long mechanics: hostage 12.2 / 11.1% (≈ 2.9%), phase 9.7 / 8.1, breaker 9.2 / 8.6 and mirror 8.7 / 8.1 (≈ 2.0-2.3). Hostage also slogs at Lv 5 (9.5 / 7.1% ≈ 2.1%). Q3's own table already showed hostage worst at Lv 3 and Lv 5. |
| 3 | Equal budgets: escort threat 1.50-1.55; core walls hold 0.40 of the boss's HP and force dmgX 2.2 | **CONFIRMED** | Escort threat 1.50-1.53 in every arm; core escort HP 0.40 against 0.22-0.27 for the others. dmgX was not re-tuned; the transfer in #1 supports Q3's tune. |
| 4 | **Crew:** "kill the crew" beats default play by +3..+11 win and −9..−13 HP | **CONFIRMED, stronger** | aware − blind: **+6±4 / +7±4 / +8±4** win and **−10.0 / −10.1 / −12.5 ±2** HP (Lv 3/5/10). aware − h: +5 / +4 / +6 win and −8.9 / −8.1 / −9.6 HP. Component F carries it (+4 / +4 / +6). Shots per fight fall from 0.84-0.99 to 0.32-0.43. It now clears the ≥ 5 bar at Lv 3 as well (Q3 had +3). Caveat: crew's dmgX 0.51 moves about half the boss's own damage into the Big Shot, so the size of this answer is partly a pricing choice. |
| 5 | **Hostage:** 2 equal answers (hit the escorts, or debuff the boss) worth +3 to +6 win, so keep it | **REFUTED against Q3's own bar** | h − blind: **+3±3 / +1±4 / +3±4** win. aware − blind: +1 / +0 / +4. Q3's +6±3 at Lv 10 does not replicate, and even Q3's own Lv 3 / 5 values (+2 / +3) were under 5. Neither answer reaches ≥ 5 at any level. Grip breaks are 0.09-0.15 a fight (h) and 0.26-0.37 (aware). Hostage is also the worst slog arm (#2). Under Q3's rec 1 it belongs with "flavor on the frame". |
| 6 | **Countdown:** 4-5 small answers worth about 1 HP; keep it only if Doom is made bigger "still under the shown cap" | **CONFIRMED (answers); the fix is WEAKENED** | h − blind: −0..+2 win, −0.2..−1.2 HP. `doom`: Doom is already a **median 0.40-0.41 of the target's max HP** (p90 0.53-0.58). **16-18% of targets are capped before any mitigation.** The headroom to capShown 0.5 is only ×1.23-1.25 at the median, so "bigger but under the cap" can add at most about 25%, and it caps the squishy targets that the swap answer needs. |
| 7 | Phase, summoner, mirror, breaker and core ask nothing beyond default play | **CONFIRMED with these proxies** | h − blind and aware − blind are within ±4 everywhere. Summoner aware is worse (−5..−1 win, +1.9..+2.5 HP worse). Core at Lv 3: h − blind −4±3 (reading the telegraph slightly *hurts*: the heuristic heals instead of attacking). Limit: rollout's ±9-14 at n≈40 cannot detect a 5-point answer, so this null rests on the heuristic and aware only. |
| 8 | Interrupt (I) is worth 0; Protect (P) adds ≈ 0 | **CONFIRMED** | aI − h: −1..0 at every level. aP − h: −1..+4, with the top value countdown at +4±3 in one 200-seed chunk at Lv 10 and +0 in the other; none is significant. Control-kit Δ−frame: −3..+3 (kits). Boss stun resist is 0.3, but squads rarely carry a stun. |
| 9 | No mechanic asks for a kit beyond the frame | **CONFIRMED** | Lv 5, n=400. Every heuristic and aware \|Δ−frame\| is ≤ 6. Reach +18..+28, healer +3..+14, tank +1..+10, debuff +1..+9, control ≈ 0, all alike across arms. |
| 10 | Rollout − h: +0 to +10, underpowered, never below | **CONFIRMED; Q3 under-reads it** | Pooled over arms, clustered by seed: Q3's own data gives +2.2 (±2.6-3.6). The fresh seeds give **+5.3±4.4 / +8.3±5.8 / +7.0±3.9**, and the mechanic arms minus the frame are ≈ 0 (±9-11). The heuristic leaves about 2-8 win points on the table in every boss fight, frame included. The ≥ 5 answer bar is the same size as the policy gap. |

## (b) Persistent synergy

| # | Q3 claim | verdict | evidence |
|---|---|---|---|
| 11 | **Mender 30% @back:** kill-first −2.1 / −3.6 / −3.8 HP; it is a decision | **CONFIRMED in mean; it lives only in small packs** | Fresh: first − h **−3.2±1.0** (Lv 5, seeds 28001-28600) and **−3.9±1.1** (Lv 10). Diff-in-diff −4.7±1.0 / −4.8±1.0. Reader −4.1±1.1 (Lv 10). **Split by pack size (Lv 5):** packs of ≤ 3 units (211) **−9.6±2.3**; packs of 4+ (389) **+0.3±0.8**. The Mender's cost is **+12.3** HP in ≤ 3-packs and only **+3.2** in 4+-packs. The cause: it heals 30% of the *target's* max HP, and small budget-4 packs hold big bodies. In a full pack the 30% Mender is threat (about a +30% aura), not a decision. |
| 12 | Rollout shifts onto the carrier (23 → 30%) and gains twice its usual edge | **WEAKENED** | Fresh n=100: attacks on the carrier 32 vs 27% (h); first-killed 31 vs 20%. The shift replicates. The edge does not double: rollout − h is −7.8±2.1 against −5.5±1.2 on the control pack (about 1.4×; the difference is within noise). |
| 13 | Auras (+15/30%) are threat, not a decision; size is the threshold ("about one merc attack a round") | **CONFIRMED for auras; the size principle is WEAKENED** | The engine caps auras at +60% (`K.moreCap` 1.6), so commander100 = commander60. **commander60 costs +6.2±0.4, the same as the 30% Mender (+6.4), yet first − h is −0.5±0.7** (diff-in-diff −2.0±0.4); in ≤ 3-packs it is −2.2±1.3. At equal cost, sustain that undoes your damage makes kill-first pay and a damage aura mostly does not. The threshold is not one size for all effects. |
| 14 | An active heal card is a gift to the player (each Mend replaces an attack) | **CONFIRMED, robust** | Active Mend at 30% and 60% of the allies' mean HP costs −0.4 and +0.5. With an earlier trigger (an ally < 90%) it costs −0.5, and **every turn it can** (1.67 Mends a fight) −0.8±0.6. Kill-first is +1.1..+1.7 for every variant. The heuristic already kills big healers first (first-kill 35-56% against 17% on the control). **Q3 did not cross-check** `findings.md` (E-0003 "kill the foe healer first vs the cult" worked) or DD ("Healer / buffer … kill the support first"). This is a real divergence from DD. |
| 15 | A cd-2 stunner costs ≈ 0 and is not a kill-first target | **CONFIRMED in sim** | Lv 10: cost −0.5 / −0.0, kill-first +2.0 / +1.1. DD lists stunners as kill-first, and findings ("Open": stuns decide fights in DD) point to this sim's weak stun, not to a principle. Not probed further. |
| 16 | Guard @front: the heuristic already kills it first | **CONFIRMED** | Lv 10: h first-kill 59%, last − h +2.7±0.6, first − h +1.3±0.5. |

## Recommendations against decisions, findings and the DD research

- **R1 (a mechanic earns its slot by ≥ 5 over blind).** Keep crew. **Hostage fails the bar** (#5), so it belongs with flavor or needs a redesign. The countdown fix has about 25% headroom (#6), so it needs a different lever: the cap, or aiming at a fragile merc's rank, not a bigger number. The bar sits near the heuristic's generic gap (#10), so compare the answer's gain on an arm with the same policy's gain on the frame.
- **R2 (the answer is a target, not a tool).** It holds in the sim, and matches DD's Hag, Pounder, Collector and Shambler tentacles. But DD also answers bosses with tools: Prophet (move or guard), Siren (guard), and Shambler and Collector (stun on turn 1). Tools are worth ≈ 0 here because squads rarely carry them and the stun model is weak (findings "Open"), so this may be a **sim artifact**. **WEAKENED** as a universal rule.
- **R3 (price in dmgX; pay adds by damage).** CONFIRMED.
- **R4 (fix Lv 10 boss slog with a DD-style stall rule).** **REFUTED.** Per our own `research/dd-encounters-and-math.md`, DD applies **no stall penalty while a boss or a size-2 foe is alive**, and a stall needs ≤ 1 damaging skill a round. Our boss slogs are a squad attacking a long fight, not a stall. Besides, the frame is at the line (#2), and the slog comes from hostage, phase, breaker and mirror. The fix belongs in those mechanics' length (hostage's 50% shield) or in boss HP at high level.
- **R5 (decisive synergy = passive, persistent, large, at the back).** **WEAKENED.**
  - The decision appears only in **≤ 3-unit packs** (#11).
  - At equal cost, a damage aura does not make kill-first pay (#13).
  - `findings.md` says "sustain mods heal in level units", but Q3's Mender heals a share of the target's max HP, so the same card costs from +3 to +12 HP depending on pack makeup.
  - A better rule: **a sustain carrier is a kill-first decision when its sustain, in level units, is large and the pack is small enough that it can be reached and focused.**
- **R6 (active foe support makes packs easier).** CONFIRMED in sim (#14). It conflicts with DD and with E-0003 on "kill the healer first"; Q3 should state that divergence.
- **R7 (auras are threat).** CONFIRMED, up to the engine cap of +60%.
- **Decisions:** no conflict found with D-0041 (a passive is not an action), D-0069 (foes scale by HP), D-0070 or D-0024.

## What Q3 missed

1. **Encounter design (the designer's latest ask: "will it always be full or can it sometimes be only 3?").** Pack size decides whether a synergy is a decision at all (#11): ≤ 3-packs make a back carrier a −9.6 HP choice, and 4+-packs make it neutral. This is direct evidence for mixing pack sizes, with carriers placed in small packs. Q3 tested only ≥ 3-unit, budget-4 packs and never split by size.
2. **Sustain is not measured in level units** (findings). The Mender's 30% of the target's max HP mixes effect size with pack makeup.
3. **No equal-cost control.** "Size threshold" was inferred from different effect types at different costs. An aura matched to the Mender's cost (#13) shows the type matters.
4. **The policy gap.** Rollout beats the heuristic by about 5-8 points on every boss (#10), so "default play" is a beatable baseline. The ≥ 5 bar should be read against it.
5. **The stress layer is untested.** DD's main kill-first targets are stress dealers (and stunners), and stress carries across fights (D-0042). Q3's carriers are all HP or damage effects.
6. **No cross-check against `findings.md` or the DD research** for R4 (stall) and R6 (healers). Both contradict sources already in the repo.
7. **Reporting.** Q3's hostage "+3 to +6" quotes the best two levels. Its T7 claim blames the frame from one seed set (9.9%) that the fresh set puts at 6.8%.
