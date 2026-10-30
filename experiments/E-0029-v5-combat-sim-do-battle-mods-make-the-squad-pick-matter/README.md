---
id: E-0029
title: v5 combat sim: do battle mods make the squad pick matter
date: 2026-10-30
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0293–D-0296 as drafted, does each battle mod have an answer that wins, and does picking the squad per quest beat one all-round squad?
verdict: The Power model works: every squad wins past a definite Power, and the right answer is a 10-40% Power discount (immunity the only hard gate). Balance (B): Picking matters on the threat mods (best squad 46–100% vs median 0–80% at the same difficulty), and the Evasive, type and Single target answers work; but Swarm, Boss and Weak-to-X make fights easier, Thorns ignores its slow-hit answer, area wins the default 3-foe fight, and single-target utility abilities are underpriced.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: e0b4c00
---

## Question

The designer asked (2026-10-30) whether the combat system works, on paper or with a simple sim, before designing every skill's abilities. The goal from D-0289/D-0293: easy quests fall to Power; hard quests need the foes' traits answered, so no one squad does everything. Wrong if one squad wins everything, or if the answers don't change who wins.

## Setup

`sim.mjs` (Node, no deps, seeded). `node sim.mjs matrix 1`; `R=8 S=16 node sim.mjs squads 2 1.1` (also R=4 S=20 at 0.9, 1.0, 1.1).

- **Rules as drafted:** the 14 first abilities of D-0296; D-0294's mods and mod-count odds (picked at random, no AI); D-0295's battle mods; front-to-back targeting both sides; a 1s global cooldown per merc; tokens (Weak, Weak+, Strength, Hex's no-heal); dodge only; HP carries over the quest's 3 fights; a dead merc stays down.
- **Claude's balance guesses (not design):** merc HP 100, 100% = 10 damage; abilities start at half cooldown; dodge 5% both sides; crit 5% ×2; Thorns 2 damage per foe hit; Regenerating 1.5% max HP/s; Evasive's shield returns 3s after it breaks; Weak/Resistant/Immune ×1.5/×0.5/×0; a fight is 3 foes (Swarm 5, Single 1, Boss = a 60% boss in front of two 20% adds); foe HP 80 × squad size × difficulty per fight, foe DPS 1.2 × squad size × difficulty.
- **A (matrix):** one merc with one ability, foes harmless; effective damage speed as % of the baseline (100% to one foe every 5s). 400 runs per cell; 33 = never finished (90s cap).
- **B (squads):** 8 random rosters of 8 mercs (2★–4★, 2 skills each, mods by star); all 56 three-merc squads; 15 quests (each battle mod, 4 type mods, 4 pairs); 16 runs each. "Generalist" = the squad with the best average over all 15 quests.

## Result

**A, ability alone** (`samples/matrix.tsv`, % of baseline):

| Ability | neutral | Swarm | Single | Evasive | Regen | Boss | res Phys |
|---|---|---|---|---|---|---|---|
| Sweep (area) | 150 | 315 | 63 | 41 | 117 | 107 | 83 |
| Cleave | 130 | 171 | 66 | 34 | 90 | 108 | 64 |
| Chain Lightning (random) | 115 | 109 | 123 | 55 | 80 | 115 | 114 |
| Ice Lance (slow) | 111 | 62 | 117 | 33 | 113 | 82 | 112 |
| Flurry / Jab (fast) | 102 | 101 | 103 | 61 | 84 | 102 | 51 |
| Lunge (sure) | 72 | 64 | 95 | 72 | 73 | 82 | 43 |
| Shield Bash, Blessed Strike, Hex, Aimed Shot | 62–69 | 60–74 | 70–99 | 33–62 | 51–69 | 61–78 | 34–68 |

Thorns self-damage per second: Sweep 1.2 (2.1 vs Swarm), Flurry/Jab 1.0, Ice Lance and Aimed Shot 0.2.

**B, squads at difficulty 1.1** (`samples/squads-diff1.1.tsv`, quest win %):

| Quest | best | generalist | median | worst |
|---|---|---|---|---|
| neutral, Swarm, Boss, Weak Fire | 100 | 100 | 100 | 98–100 |
| Single target | 90 | 68 | 39 | 1 |
| Evasive | 100 | 95 | 80 | 2 |
| Thorns | 83 | 70 | 0 | 0 |
| Regenerating | 100 | 100 | 98 | 30 |
| Resistant Physical | 100 | 98 | 73 | 9 |
| Immune Physical | 78 | 52 | 27 | 0 |
| Single + Evasive | 46 | 20 | 2 | 0 |
| Swarm + Thorns | 92 | 88 | 5 | 0 |

- **No one squad is best everywhere:** a roster's 15 quests had 4–8 different best squads.
- **The answers that work** (win % of squads holding the skill): Evasive → Unarmed 92, Throwing 87 (fast hits), Lightning 79, Single Weapon 78 (sure hit); vs Shooting 64, Dark 58. Resistant Physical → Dark 80, Frost 78, Lightning 72; vs Shield 48, Holy 50. Single target → Unarmed 65, Throwing 62 (dodge and Weak tokens: the lone foe hits hard), Lightning 50; vs Polearm 24, Dual Wield 24.
- **The answer that doesn't:** Thorns. Slow hits barely help (Frost 17%, Shooting 14% vs Dual Wield 10%); the squads that win have Warded or more HP.
- **Power counts, less than the match:** a squad's total mods 5 → 51% average win, 8 → 66%, 10 → 73%; the best-vs-median gap on threat quests is 40–80 points.
- **A cliff:** difficulty 0.9 → 1.1 takes the median squad from 100% to 0% on Thorns and from 100% to 39% on Single target. Fights are near-deterministic stat checks.

**C, Power** (`node sim.mjs power 1|2`, S=12; `samples/power-seed*.tsv`): the designer's real question (2026-10-30: "meh those are balancing issues. the question is: does the overall power thing works?"). Power = a multiplier on the squad's damage and HP (a stand-in for levels). For each of the 56 squads and each quest, the Power needed to win 50%, at difficulty 1 (two rosters):

| Quest | best squad | median | worst |
|---|---|---|---|
| neutral | 0.75 | 0.80 | 0.86 |
| Swarm, Boss, Weak Fire | 0.61–0.75 | 0.69–0.77 | 0.77–0.86 |
| Evasive, Regenerating | 0.77–0.83 | 0.88–0.91 | 0.94–0.96 |
| Single target | 0.80–0.91 | 0.88–1.07 | 1.02–1.18 |
| Thorns | 0.83–0.94 | 0.99–1.05 | 1.16–1.18 |
| Resistant Physical | 0.77–0.88 | 0.86–0.99 | 1.10–1.21 |
| Immune Physical | 0.75–0.99 | 0.94–1.54 | 2.03 / never |

- **Every squad crosses 50% at a definite Power, and win rises steadily with Power** (the cliff in B is that same curve, seen from the difficulty side).
- **The match is a Power discount.** On neutral fights squads differ by ~15% Power; on threat quests the worst squad needs 20–40% more Power than the best, so more Power can always make up for a bad match, except against an immunity with no answer in the squad.
- **A squad's neutral strength predicts its strength on Evasive, Regenerating and Single target (correlation ~0.7)**, so those are mostly Power checks; **it barely predicts Thorns and the type mods (−0.2 to 0.3)**, where a different squad comes out on top.

**D, brute force** (`node sim.mjs optimize 1|2`, `samples/optimized-seed*.tsv`): the designer (2026-10-30: "do the power level and enemy design work together so that you also cannot brute force higher level fights with underleved squad unless its stupid optimizeD?"). A "stupid optimized" squad: three 5★ mercs (4 mods each), skills, mods and conversion types hill-climbed for the quest (300 steps). Its Power need, against C's roster squads (both seeds):

| Quest | optimized | roster best | median | levels under, optimized vs median (at +10% damage and HP per level) |
|---|---|---|---|---|
| neutral | 0.55–0.59 | 0.75 | 0.80 | ~3.5 |
| Single target | 0.62–0.66 | 0.80–0.91 | 0.88–1.07 | ~4–5 |
| Thorns | 0.57–0.63 | 0.83–0.94 | 0.99–1.05 | ~5.5 |
| Resistant Physical | 0.62–0.63 | 0.77–0.88 | 0.86–0.99 | ~4 |
| Immune Physical | 0.60 | 0.75–0.99 | 0.94–1.54 | ~5+ |
| Single + Evasive | 0.62–0.66 | 0.86–0.99 | 0.99–1.18 | ~5–6 |

- **Brute force is bounded:** a good roster pick is 1–3 levels ahead of a typical squad; a stupid-optimized one 4–6 levels.
- **The brute-force route is defense stacking**, not answers: Unarmed (dodge passive) with Evasive, Guarded and Leech shows up in almost every optimized squad, whatever the quest, and Frost (Ice Lance) as the damage. Damage × effective HP multiply, so stacking defense on top of damage is the cheapest Power.
- **Nothing ramps with level:** the battle mods hit the same at every level, so a wrong-type squad is as far behind at level 1 as at level 18.

## Verdict

**The overall Power model works (C):** a fight is one Power check, more Power always wins in the end, and the right answer acts as a discount of about 10–40% Power (an immunity is the only hard gate). That is D-0293's "a Power check, solvable with more", with the answers making the needed Power smaller. **Brute force (D) is bounded but flat:** optimizing is worth 4–6 levels at every level, mostly through defense stacking, and threats don't grow with level. The designer wants a ramp through skill levels and a tuned foe table, with a narrower spread (D-0297). The problems below are balance (designer: tuning, not design).

The system works where a battle mod is a real threat: there the squad pick decides the quest, and the drafted answers (fast hits vs Evasive, the right type vs resistances, defense and tokens vs Single target) win. Five problems, each for the designer:

1. **Battle mods aren't threats of equal size.** Swarm, Boss and Weak-to-X make a fight easier; Thorns and Immune-Physical make it far harder. Each battle mod needs a threat budget (the planned generic +damage mods), or a quest's mods say nothing about difficulty.
2. **Area wins the default fight.** At 3 foes, Sweep is 150% of baseline and Cleave 130%, so area is good everywhere except Single target: the v4 "good at everything" risk. Either default fights are 1–2 foes, or area is priced for 3+ foes.
3. **Single-target utility abilities are underpriced** (Shield Bash, Blessed Strike, Hex, Aimed Shot at 62–69% of baseline): their tokens and sure hits pay only in their niche.
4. **Thorns' answer doesn't answer it.** Per-hit Thorns hurts area and fast hits alike, and slow hits still take damage. Warded (the mod) is the real answer; slow hits need Thorns to be % of the hit's size cut, or a much bigger per-hit cost.
5. **Boss asks nothing** (a boss in front of two adds is the easiest fight). It needs a threat (findings: a boss's answer should be a target, E-0012).

Also: Physical is 9 of 14 skills, so Physical resistance is the strongest single counter and the commonest; and the cliff means a one-level gap decides a quest.

## Next

Designer rules on the five problems; then rerun with the fixes (threat-budgeted battle mods, area pricing, Thorns rework, a Boss threat) before designing each skill's 3–4 abilities.
