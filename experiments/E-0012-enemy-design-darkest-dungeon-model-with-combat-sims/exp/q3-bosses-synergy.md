# E-0012 round 3, Q3: bosses v3 + persistent foe synergy (2026-10-24)

Part of E-0012, round 3. Decided by Claude (the designer delegated: "for all the decisions pls just decide yourself"; "model after DD if unsure"). Nothing committed. Script: `exp/q3-bosses-synergy.mjs` (imports the sim, changes no shared file). Raw: `raw/q3-*.json|txt`. Reports: `raw/q3-main-report.txt` (bosses + kits), `raw/q3-syn-report.txt`, `raw/q3-synro-L5.txt`, `raw/q3-tune.txt`.

## Question
Round 2 (`exp/r3-verify.md`) found that no boss mechanic asked for an answer different from default play. Part of the reason was that the cap came after mitigation and erased defensive answers. Round 3 changed three things: the cap now comes before mitigation (R6), guard, brace, taunt and shield ride on the merc's own attack (R3), and bosses are longer (1.5 packs). On that baseline:
- (a) Do players now answer the boss mechanics? Which mechanics ask for 2-3 valid answers? Does an answer-aware player gain? Do T1/T3/T4/T5/T7 hold at Lv 3/5/10?
- (b) Persistent-state foe synergy (auras, a mender, a guard, a healer, a stunner): does killing the carrier first beat default play, by how much, and is it a decision (rollout and the synergy reader pick it, and it pays)?

What would change our minds: a mechanic where the answer-aware player or a reading heuristic gains ≥ 5 boss-win points over blind default play (an answer exists). A carrier where kill-first beats default by ≥ 2 HP points per fight and rollout shifts its targeting toward the carrier (a decision exists).

## Setup
- **Baseline.** Files at their current defaults: Q1 DD-aligned math (K.dmg 0.22, hpSlope 0.015, hpClass, bossHp 1.5, bossDmg 0.8, healCap 0.15), R6 cap order, R3 own-attack riders, R4 heals, R12 speeds, landRule flip.
- **Boss bed** (as r3). Designed squad and heuristic through 3 rule packs (1★, fixed kits, HP carried), then the boss. Every arm and every player meets the same carried state (paired). Naive and random-squad quests run their own regular fights for T4/T5.
- **Boss arms.** The frame (buildBoss 'super': size 2, 2 shown actions) plus one mechanic. Escorts come from one budget (K.escort 1.5). Every mechanic hit is sized from F × bossDmg (r3's ults skipped bossDmg).
  - **countdown:** Doom, 2.5 hits on one shown rank every 3 rounds.
  - **core:** the window version. Killing a wall exposes the core for 2 rounds; walls regrow at 60% of the *paid* wall.
  - **crew:** load 6 → Big Shot, 1.5 hits on every merc; fresh crew get the paid body (r3 gave them full HP).
  - **hostage:** a hold of ≤ 1 turn; the boss takes 50% less while it holds; a debuff breaks the grip.
  - **phase, summoner, breaker, mirror:** as in r3.
- **dmgX tune.** One knob per arm scales the boss's ordinary moves, never the shown ult. It is tuned to the frame's boss win at Lv 5: seeds 5001-5300, n=293 reached, heuristic.
  - countdown 1.01, phase 0.81, summoner 0.95, crew 0.51, hostage 1.08, mirror 0.81, breaker 1.04, **core 2.22**.
- **Main run.** Lv 3/5/10, seeds 6001-6400 (fresh; 4 chunks of 100), n=400 quests, about 395 reaching the boss. Rollout runs on 40 per level (10 per chunk).
- **Players:**
  - heuristic `h`;
  - naive;
  - **blind**: the heuristic deciding with the boss's telegraphs hidden (both intents, the countdown, the hostage shield). This is default play.
  - **aware** (heuristic + a mechanic read). Components can run alone:
    - **P:** protect the shown target (guard, brace, taunt, shield, heal, or swap a sturdier merc into the shown rank);
    - **I:** interrupt (stun the boss before its shown big move, including after it acted when the ult is due next round);
    - **F:** focus the mechanic's target (crew; walls, then the exposed core; a debuff to break the grip; the master over its summons; hold debuffs until after a phase threshold);
    - **R:** re-form (moves that undo a displacement and restore rank fit);
  - rollout.
- **Answer rate.** On an *answer turn* (a shown big threat this round or next, a hostage held, or the core exposed), how often the player's choice differs from blind's, and what it changes to. Comparing the action mix across turns, as r3-verify did, is confounded by fight phase: answer turns fall later in the fight.
- **Kits.** Lv 5 and 10, seeds 7001-7400, n=400. The best teamScore squad from 20 recruits with vs without reach, healer, control, tank or debuff (`x5 squadsFor`). Boss win when reached, heuristic and aware. Unpaired squads (± about 6-8 per Δ). Δ−frame removes most of the selection confound.
- **Synergy bed.**
  - A rule pack (budget 4, 1★, fixed kits, families rotating) of ≥ 3 units. One carrier, either the front unit (rank 1) or the back unit (rank 3.8 on average), holds one persistent effect:
    - **commander / commander30:** other foes deal +15% / +30%;
    - **mender / mender30:** passive, each round heals the most hurt other foe 15% / 30% of its max HP;
    - **healer:** a Mend card (0.25 H ally heal, weight 4, used when an ally is under 60%);
    - **guard** (front only): re-guards the highest-threat ally every round;
    - **stunner:** Stunning Blow (cd 2, 0.5 hit, Stun at 60%);
    - **none:** the same pack and unit with no effect (the control).
  - Designed squad at full HP, single fight. Lv 3/5/10, seeds 8001-8600, n=600. Everything is paired on the same pack and seed.
  - **Players:** heuristic; first (when attacking, the best attack that hits the carrier); last (the best attack that avoids it); the synergy reader (heuristic + the carrier's per-round value × 2.5 rounds, credited by the eHP share an attack removes; a single hit on a guarded ward is discounted); rollout (Lv 5, n=60 on every carrier; n=100 on the strong carriers, seeds 8001-8100).
- ± = 95%, paired where marked.

## Result (a): bosses

**Targets** (heuristic, boss win when reached ±4; quest = designed heuristic):

| Lv | boss win (frame / range over arms) | quest | boss rounds | T4 quest h−n | T5 d−r | spike | lock | slog (% of all quest fights) |
|---|---|---|---|---|---|---|---|---|
| 3 | 75 / 74-81 | 73-81 | 6.1-7.3 | +34..+42 | +23..+30 | 0.3-2.0 | 0 | 0.2-1.1 |
| 5 | 78 / 76-83 | 75-82 | 6.6-7.8 | +43..+54 | +24..+32 | 0-1.5 | 0 | 0.3-1.6 |
| 10 | 75 / 74-81 | 73-80 | 7.7-8.9 | +50..+59 | +20..+27 | 0-3.5 | 0 | **1.4-3.2** |

- T1, T3, T4 (h−n), T5 and T7 spikes/locks pass at all three levels. The Lv 5 tune transfers to Lv 3/10, with every arm within ±6 of the frame.
- Boss-only h−n is +17 (core, Lv 3) to +49.
- **T7 slog fails at Lv 10.** The frame alone sits at 2.5% of quest fights (9.9% of boss fights, 8.3 rounds). Mechanics that make fights longer are worse: hostage 3.2, breaker 2.9, phase 2.8, mirror 2.6, countdown 2.2. Crew 1.4, summoner 1.5 and core 1.8 pass. This is Q1's known high-level slog, and the fix is a DD-style stall rule, not a mechanic.
- **Rollout − h:** +0 to +10, ±5-13 at n=40. Underpowered, but never significantly below the heuristic.
- **Equal budgets.** Escort threat is 1.50-1.55 in every arm. Escort HP is 0.22-0.27 of the boss's HP, except core walls at 0.40. Core needs **dmgX 2.22** to be as dangerous: walls are Guards (low damage) that replace damage-dealing escorts. It then has the highest HP cost (46-48%) and spikes (3.5% at Lv 10).

**Do players answer? Is there an answer worth playing?**

| arm | answer turns (% of decisions) | h answers (% of answer turns that differ from blind) | value of reading, h − blind (win; HP pts), Lv 5 / Lv 10 | aware − h (win), Lv 3/5/10 | which component pays |
|---|---|---|---|---|---|
| countdown | 45-48 | 7-9 (aware 12-14, rollout 16-20) | +3±3, −0.9 / +0±3, −0.9 | +0 / −3 / +2 (±2-3) | none (P +0..+1) |
| crew | 35-37 (aware 14-18: fewer shots) | 11-13 (aware 26-27) | +2±3, −2.4 / +2±3, −3.0 | **+5±4 / +3±3 / +9±4**; HP **−8.5 to −10.0 ±1.8** | **F: kill the crew** (+6 / +4 / +10) |
| hostage | 11-13 | **25-29** (rollout 32-34) | +3±3, −1.5 / **+6±3**, −1.7 | +2 / −1 / −2 (±2-3) | none beyond h (the heuristic already switches) |
| core | 51-53 | 7-9 (aware 19-22) | +1±3, 0.0 / −1±3, +0.5 | +1 / −2 / −2 (±3-4) | none (F −3) |
| phase, summoner, mirror, breaker | ≈ 0 (nothing big is shown) | 0-7 | ≤ ±2 win, −0.4 to −1.5 HP | summoner −5 / −2 / −3 (HP +2-3 worse); breaker R −3 / −4 / −1 | none; "ignore the summons" and "re-form" are wrong |
| super (frame) | 0 | 0-3 | −1±2, −0.6 / −1±3, −0.4 | 0 | — |

- **What changes on an answer turn.** Countdown (h, Lv 5) swaps attacks on the boss (59% of changed decisions) for heal 38→19, brace 20→1, shield 21→27, taunt 10→1, stun 8→0 and guard 5→1. Read each pair as share in the changed choice → share in blind's choice. In countdown, rollout and aware also move a sturdier merc into the shown rank (move 6-15%).
  - **Crew** (aware): hitAdd 54-62% of changed decisions (killing crew).
  - **Hostage** (h): hitAdd 44-53%. The heuristic hits the escorts while the boss shields. Aware instead breaks the grip with a debuff (debuffBoss 34-42%). The two answers are worth the same.
- **Answers per mechanic** (valid = it is played on answer turns and is not worse than blind):
  - **countdown:** 4-5 small answers (heal, brace or taunt, shield, guard or swap, stun). Together they are worth +0-3 win and about 1 HP point.
  - **hostage:** 2 answers (switch to the escorts, or debuff the boss), worth +3 to +6 win.
  - **crew:** 1 decisive answer (kill the crew: +3 to +11 win vs blind, −9 to −13 HP points) plus brace and heal.
  - **phase, summoner, mirror, breaker, core:** no answer beyond default play.
- **Interrupt (I) is worth 0** at every level. Boss stuns land 0.04-0.17 times a fight. Squads rarely carry a stun, and +control squads gain nothing (below).
- **Protect (P) adds ≈ 0 over the heuristic.** The heuristic's own `answers` already guards, braces and pre-heals. With the R6 cap order, Doom (2.5 × 0.176 merc HP ≈ 0.44, capped at 0.5 of the target's own max HP) is now moved by Brace and armor. The answer works, but it is small.

**Kits** (Δ win with − without; Lv 5 / Lv 10; frame first, then the spread of Δ−frame over arms):

| kit | frame Δ | Δ−frame range (heuristic) | reading |
|---|---|---|---|
| reach | +23 / +19 | −3..+7 / −6..+6 | matters for every boss alike |
| healer | +9 / +19 | −5..+1 / −7..−1 | matters alike |
| debuff | +9 / +11 | −5..−2 / −8..−2 | matters alike |
| tank | +10 / +6 | −8..−1 / −5..+4 | matters a little, alike |
| control | +4 / −5 | −3..+3 / +1..+5 | ≈ 0 everywhere |

No mechanic asks for a kit beyond the frame: every |Δ−frame| ≤ 8 at either level. Aware gives the same picture. This repeats r3-verify #11.

## Result (b): persistent synergy
HP lost per fight in points of squad HP (positive = worse), paired, ±95%. The heuristic loses 19-22% per fight. Downs are about 0, except mender30@back (0.12-0.16 a fight).

| carrier | cost of the effect (h: syn − none), Lv 3/5/10 | first − h, Lv 3/5/10 | diff-in-diff (first−h with − without the effect) | synergy reader − h | rollout at Lv 5 (atk on carrier: ro vs h) |
|---|---|---|---|---|---|
| commander@front | +1.0 / +1.5 / +1.2 | +1.6 / +1.2 / +2.0 | ≈ 0 | ≈ 0 | 71 vs 74% |
| commander@back | +1.4 / +1.8 / +1.4 | +1.1 / +0.8 / +0.7 | −0.4..−0.5 ±0.2 | −0.3..0 | 30 vs 29% |
| commander30@back | +3.3 / +3.5 / +3.3 | +0.6 / +0.3 / −0.1 (±0.6) | −1.0..−1.2 ±0.3 | −0.4..−0.7 | 29 vs 29% |
| mender@back | +2.4 / +2.9 / +2.8 | +0.4 / −0.7 / −0.8 (±0.7) | −1.3..−2.1 ±0.5 | −0.9..−1.0 | 28 vs 27% |
| **mender30@back** | **+6.1 / +6.5 / +6.5** | **−2.1 / −3.6 / −3.8 (±1.1-1.2)** | **−3.7..−4.9 ±1.0** | **−2.0 / −3.3 / −3.3** | **30 vs 23%** (n=100); rollout −11.5±3.0 vs h (others −5.4 to −6.9) |
| guard@front | +1.0 / +0.6 / +0.9 | +0.5 / +0.7 / +1.1 | −0.5..−0.9 ±0.5 | ≈ 0 | 75 vs 75% |
| healer (a Mend card) | **−0.6 to −1.9** (it helps the player) | +1.4 to +2.1 | +0.0..+0.6 | +0.3..+0.9 (worse) | no shift |
| stunner | −0.7..+0.5 | +1.1 to +2.2 | ≈ 0 | ≈ 0 | no shift |

- **Killing the carrier first beats default play only against a strong passive healer at the back** (Mender 30%): −2.1 / −3.6 / −3.8 HP points a fight at Lv 3/5/10. Here it is a decision:
  - the reader gains −2.0 to −3.3;
  - rollout shifts its attacks onto the carrier (23 → 30%; first-killed 16 → 28%) and gains twice its usual edge;
  - kill-last costs +3.6 to +6.0.

  The 15% Mender is borderline (−0.7 / −0.8 ±0.7). For every aura, guard, stunner and active healer, kill-first is neutral or **worse** (+0.3 to +2.2), and rollout targets the carrier exactly as often as the heuristic.
- **First vs last** says when order matters at all. For guard@front, killing the guard first beats killing it last by −2.0 to −2.2, but the heuristic already kills it first 56-61% of the time: the answer *is* default play. Mender30@back: −5.7 to −9.8.
- **An active heal card is a gift to the player.** Every Mend turn is a turn not attacking, so the pack gets easier (−0.6 to −1.9). The same holds for a cd-2 stunner at 60% (cost ≈ 0). A support effect only creates pressure when it is **free on top of the carrier's action** (passive) and large.
- **The size threshold.** A passive effect worth about 30% of a foe's HP per round (≈ one merc attack) makes kill-first pay. +30% damage on 2-3 allies is about 0.2-0.3 merc HP per round and is not enough over 3.6-4.7 rounds.

## Verdict
**Bosses:** with R6, riders and longer bosses, players now do answer:
- the heuristic changes 7-13% of its decisions on countdown, crew and core answer turns, and 25-29% on hostage turns;
- rollout and aware change 12-34%.

But only **crew** has an answer worth more than default play (kill the crew: +3 to +11 win, −9 to −13 HP points). **Hostage** has two equal answers worth +3 to +6. **Countdown** has 4-5 small answers worth about 1 HP point. Phase, summoner, mirror, breaker and core ask nothing beyond default play. No mechanic asks for a kit beyond the frame.

The T-targets pass at Lv 3/5/10 except T7 slog at Lv 10 (frame 2.5%, hostage 3.2%), which is the frame's problem.

**Synergy:** persistent state decides the kill order only when it is passive and about a merc attack a round in size (Mender 30%: −3.6 HP a fight, and rollout leans to it). Auras up to +30%, a re-guarding Guard, a cd-2 stunner and an active heal card do not make kill-first pay. The heal card and the stunner make the pack easier.

## Recommendations (Claude-decided, as the designer delegated)
**Boss mechanic rules**
1. **A mechanic earns its slot by an answer that beats default play.** The test: the answer-aware player or a reading player gains ≥ 5 win points over blind, paired. Keep **crew** (the model: a killable *source* of the threat, in reach) and **hostage** (2 answers). Keep **countdown** only if its answer is made worth more, by aiming the ult at a merc who can be saved: the shown rank plus a bigger hit than now, still under the shown cap. Treat phase, summoner, mirror, breaker and core as **flavor on the frame**, not mechanics, until one shows an answer.
2. **The answer is a target, not a tool.** Every answer that paid is "hit this other foe" (crew, the escorts during a hold). Tool answers (stun, guard, brace, re-form) are worth ≈ 0-1 HP, because squads carry them rarely and the heuristic already plays them. Build mechanics around killable sources in reach (crew, a channeler, an anchor), as DD does with Shambler tentacles and Collector heads.
3. **Price each mechanic in the boss's own damage budget** (dmgX, measured at Lv 5, transfers to Lv 3-10): crew 0.51, phase and mirror 0.81, summoner 0.95, countdown 1.01, breaker 1.04, hostage 1.08. **Pay adds from the escort budget by damage, not HP.** Core's Guard walls hold 0.40 of the boss's HP and force dmgX 2.2 and the highest spikes. Summons and fresh crew come at the paid body.
4. **Boss slogs at Lv 10 are a frame problem.** Add a DD-style stall rule (DD "stalling" brings reinforcements and stress) before ranking mechanics on T7. Hostage, breaker and phase add +0.3-0.7 points of slog on top.

**Synergy principle**
5. **Foe synergy that decides fights is passive, persistent and large.** A carrier's effect is free on top of its own action, and worth about one merc attack per round (≈ 30% of a standard foe's HP healed, or the equivalent). It sits on a fragile back-rank body, so killing it first is a real choice that reach and kill order answer. Below that size, the carrier is only threat, and kill-first is a trap. Price the effect as threat: the 30% Mender adds +6.5 HP points, about 30% of a pack.
6. **Active support cards on foes (heal, stun with a cooldown) make packs easier**, because each use replaces an attack. Use them for readability and story, not difficulty, or make them passive.
7. Auras at +15-30% damage are threat (+1-3.5 HP points a fight), not a decision. Price them, and don't sell them as synergy.

## Limits
- Policy proxies:
  - the synergy reader's value guess is crude (per-round effect × 2.5);
  - the aware F component for summoner and phase encodes a wrong guess (and was measured as wrong);
  - rollout runs only 40-100 per cell.
- Single regular fights at full HP for (b). Carried HP in a quest would raise the value of saved HP, but not the sign.
- Kits are unpaired squads (± about 6-8 per Δ). Δ−frame is better.
- dmgX was tuned at Lv 5 only. The core needs a better build than a damage knob.
- The **answer rate** counts any change versus blind, including a heal that blind would have played a turn later.

## Proposed findings (for the main session to curate)
- Works: "A boss mechanic whose answer is a killable source in reach (crew) beats default play: kill-crew +3 to +11 boss win, −9 to −13 HP. Tool answers (stun, guard, brace, re-form) are worth ≈ 0-1 HP even after R6 and riders. (E-0012 q3)"
- Fails: "Foe auras (+15/30% dmg), a re-guarding Guard, a cd-2 stunner or an active heal card as 'kill the carrier first' synergy: kill-first is neutral or worse (+0.3 to +2.2 HP), and rollout doesn't shift targeting. An active heal card makes the pack easier. (E-0012 q3)"
- Works: "Passive, large foe sustain (Mender healing 30% a round from the back) makes kill-the-carrier-first a real decision: −3.6 HP a fight, rollout shifts to it. (E-0012 q3)"
- Open: "Boss slogs at Lv 10 (frame 2.5% of quest fights) need a stall rule. (E-0012 q3)"
