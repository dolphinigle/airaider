# E-0012 X1 + X2 + X3: calibration (2026-10-23)

Part of E-0012 (design-v1.md §E). The sims are design tools, not the game. Every result is stated as a principle. The concrete numbers are this sim's calibration.

## Questions
- **X2 (merc → foe landing).** Which status-landing rule works from Lv 1 (C11), lands about 60–75% against a normal foe, keeps resist meaningful, and can be said in one sentence?
- **X3 (foe → merc control).** Should foe statuses use a fixed chance, or should the merc save by flipping? Which stun cap? Measured on lost turns, locks (T7) and fun proxies.
- **X1 (math).** Can one level-flat formula meet T1–T3 at Lv 1/3/5/8/10 (designed squad, heuristic player)? Then T4, T5, T6, and C8 (is the fight's shape flat across levels?).

## Setup
`exp/x123-calibration.mjs` imports the sim and owns no rules. Quests are the same as in `lab.mjs`: 3 fights plus a random boss mechanic, fixed kits, rule-built packs, 1★ foes, seed `s*1009+L*13`. They are paired across every cell. Cells run in 4 parallel processes. The ± values are 95% intervals; at n=300 a quest rate is about ±5 points, and paired differences between cells are tighter than that.
- In-fight **land%** is the expected chance of landing at the moment of use, against the target's real resist. A policy wrapper records it without changing decisions. **deb%** is the share of merc actions that are debuff abilities.
- **Shape** comes from the event stream: merc damage per attack action ÷ H, foe damage per attack action ÷ mercHP, and **mitig** = the share of damage taken that heals and shields undo.
- `hpM:true` tests the corrected foe-HP basis M′(L), explained in X1.

```
node exp/x123-calibration.mjs land                       # X2 analytic, 300 recruits/level
node exp/x123-calibration.mjs x2 n=300                    # (run before defaults changed; old defaults + each rule)
node exp/x123-calibration.mjs x3 n=300 base='{"P":{"landRule":"chance","statusBaseChance":0.9}}'
node exp/x123-calibration.mjs x3stress n=400 base='{"P":{"landRule":"chance","statusBaseChance":0.9}}'
node exp/x123-calibration.mjs grid n=200 lvls=1,5,10 hp=2.5,3 dmg=0.2,0.22,0.24 bossHp=1.25,1.5 base='{"P":{...,"restHeal":0.15},"K":{"stunChance":0.6,"speedPerLv":0.29},"hpM":true}'
node exp/x123-calibration.mjs final n=300 rn=40 base='{"hpM":true}'   # at the new defaults
node exp/x123-calibration.mjs grid n=300 lvls=1,3,5,8,10              # new defaults WITHOUT the M′ fix
```

## X2: merc → foe landing
Analytic land chance of the equipped debuff abilities of 300 real recruits per level, against resist 0.2 / 0.45 / 0.75. "d" is the share of equipped debuffs that can never land on a normal foe.

| rule | Lv1 | Lv3 | Lv5 | Lv8 | Lv10 |
|---|---|---|---|---|---|
| skill flip, heads ≥ 2 (old) | 0/0/0 **d100** | 25/17/8 d23 | 61/42/19 | 77/53/24 | 79/54/25 |
| skill flip, heads ≥ 1 | 40/28/13 | 61/42/19 | 76/53/24 | 80/55/25 | 80/55/25 |
| attack heads share ≥ resist | 98/67/10 | 99/68/9 | 100/69/8 | 100/76/7 | 100/77/6 |
| attack heads, resist +0.25 | 67/15/5 | 68/13/5 | 69/11/5 | 76/10/5 | 77/9/5 |
| **chance 90% − resist** | **70/45/15** | 70/45/15 | 70/45/15 | 70/45/15 | 70/45/15 |

At Lv 1, 48% of mercs equip a debuff, and every one of those debuffs is at skill level 1, so under the old rule all of them were dead buttons.

Quest battery (n=300 per cell; old K values and old defaults otherwise):

| rule | quest Lv1 / 3 / 5 / 10 | debuff share of actions Lv1 → 10 | in-fight land% |
|---|---|---|---|
| flip ≥ 2 | 37 / 49 / 71 / 87 | 28 → 42 | 0 / 28 / 58 / 75 |
| flip ≥ 1 | 38 / 58 / 71 / 87 | 29 → 42 | 37 / 60 / 72 / 75 |
| atk heads | 44 / 56 / 70 / 87 | 30 → 44 | 93–97 |
| atk heads +.25 | 41 / 55 / 69 / 87 | 29 → 41 | 57–65 |
| chance 90 | 41 / 57 / 73 / 86 | 29 → 42 | 65–66 |

**Verdict X2: the flat-chance rule, "a debuff lands at 90% minus the foe's resist"** (normal 70%, resistant 45%, strong 15%; never immune). This is Darkest Dungeon's own rule.
- It is the only candidate that lands in the target band from Lv 1 and stays flat across levels, as C8 wants.
- Both heads-share rules hit the E-0006 cliff. The heads-share distribution narrows as coins grow, so normal foes drift toward always and resistant ones toward never (resistant: 15% → 9% from Lv 1 to Lv 10). Resist becomes a gate, not a matchup (C6).
- Flip ≥ 1 keeps the coin flavour but caps Lv 1 at 40%.
- Win effects are small, within about 4 points at a given level. Landing fixes dead buttons; it does not set difficulty.
- The coin flavour stays in damage. The status chance is shown as a % on the card, which is what DD does.

## X3: foe → merc control
**Normal quests.** Control is rare: about 0.08 turns lost to stun per fight, and 6–12% of fights have any lost turn. Quest success moves by at most ±4 between rules. The pack rule (at most one stunner) does most of the capping.

**Stress pack** (3 Guards whose shield bash reaches merc ranks 1–2 on a 2-round cooldown, plus a Bruiser; single fights from full HP; n=400 per cell):

| rule | lost turns/fight | share of merc turns | fights with a lost turn | lock% | longest run |
|---|---|---|---|---|---|
| fixed 45%, +50% resist after a stun (old) | 0.86–1.04 | 5.2–5.6% | 70–74% | 0 | 1 |
| fixed 60%, +50% | 1.16–1.42 | 7.0% | 84–89% | **2.0–2.8** | 2 |
| fixed 60%, stun-proof 2 rounds | 1.12–1.39 | 6.8–6.9% | 84–89% | 0 | 1 |
| fixed 75%, stun-proof | 1.33–1.64 | 7.9–8.0% | 92–95% | 0 | 1 |
| merc saves (CON coins, half) | 0.87–1.17 | 5.4–5.8% | 67–76% | **3.5–8.3** | 3 |
| merc saves (CON coins, 60%) | 1.49–1.88 | 9.0% | 91–92% | **13–18** | 4 |

Every cell won 100%. Control stings but does not decide fights at these numbers.

**Verdict X3: a fixed chance plus a stun-proof window.** Foe statuses land 60% (K.chance = K.stunChance, one number). A stunned merc is immune to stun for 2 rounds (`stunResist` 1.0).
- The principle: **locks are prevented by a rule, not by odds.** The old 45%/+50% pair locked 0% only because 0.45 − 0.5 < 0, and it broke as soon as the chance rose to 60%.
- Merc saves are rejected as implemented. The engine's `mercSaves` path skips StunResist, so locks reach 4–18%. Saves also roll for every foe status.
- If the designer wants the coin flavour on defence ("your merc flips CON to shake it off"), it needs the engine to apply the stun-proof window in that path. Then it becomes a valid alternative that also makes CON matter.
- C5 holds: foe control lands at 60%, merc debuffs land at 70% against a normal foe, and there is at most one stunner per pack.

## X1: the math
**Why one K pair failed (C8).** I measured three level drifts. All three favour mercs at higher levels:
1. **Speed.** Merc DEX heads grow 0.29 per level (5.0 → 7.6 from Lv 1 to Lv 10); foe speed grew 0.15. Mercs kept acting first more often. **Fix in K:** `speedPerLv` 0.29.
2. **M(L) undercounts merc offence.** M(L) counts coins × heads × STR only. The real best attack also has power, hits and mods: M′/M is 0.89 at Lv 1, 1.05 at Lv 5 and 1.15 at Lv 10. So Lv 1 foes were 12% too tanky and Lv 10 foes 13% too soft. **Fix: H(L) = K.hp × M′(L)**, where M′ is the expected hit of the best equipped attack including power × hits × 1.1^mods. The script tests this with `hpM` (K.hp × M′/M).
3. **Merc sustain grows faster than foe damage.** Heals scale with coins, foe damage with merc HP. The share of damage healed or shielded goes from 17% to 25% (boss fights 35% → 47%), and the share of mercs with an ally heal goes from 7% to 39%. This is "more tools" (C8 allows it). It is the residual drift, about +9 points of quest success from Lv 1 to Lv 10, and it is left for stars to answer (see Next).

**Grid** (n=200 per cell, heuristic, designed squad, X2 + X3 rules, speed and M′ fixes):
- K.dmg moves regular-fight cost and the quest together.
- bossHp moves only the boss.
- K.hp 3 lengthens fights (4.1 rounds) but slogs bosses (1.8–3.3%).
- With no rest between fights, T2 and T3 conflict. With dmg 0.17 and boss 1.25, the quest lands at 73/77/86, but a regular fight costs only 13–14% (T2 low). Raising damage until fights cost 15%+ drops the quest below 50% at Lv 1, because HP carried through 3 fights at 15–35% each leaves too little for a 70–85% boss.
- A 15% breather between fights (`restHeal`) resolves the conflict.

**Final, at the new defaults with the M′ fix** (n=300; rollout n=40):

| Lv | quest | boss when reached | regular win | regular HP lost | rounds reg / boss | spike | lock | slog | r1 down |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 69 ±5 | 70 | 99.6 | 19% | 3.5 / 7.0 | 1.5 | 0 | 1.4 | 0 |
| 3 | 72 ±5 | 73 | 99.2 | 19% | 3.6 / 7.1 | 0.8 | 0 | 1.0 | 0 |
| 5 | 72 ±5 | 72 | 99.8 | 18% | 3.5 / 7.3 | 1.8 | 0 | 1.2 | 0 |
| 8 | 79 ±5 | 80 | 99.8 | 17% | 3.5 / 7.3 | 1.4 | 0 | 1.1 | 0.2 |
| 10 | 78 ±5 | 78 | 99.9 | 17% | 3.6 / 7.6 | 1.5 | 0 | 1.4 | 0 |
| target | 60–80 | 70–85 | 93–99 | 15–35% | 3–5 / 6–10 | <5 | <1 | <2 | ~0 |

| Lv | T4 heuristic − naive | T4 rollout − heuristic (n=40) | T5 designed − random | T6 2 under / on / 2 over |
|---|---|---|---|---|
| 1 | +21 ±8 (short) | 0 ±19 | +28 ±8 | – / 69 / 93 |
| 3 | +36 ±7 | – | +27 ±8 | 21 / 72 / 97 |
| 5 | +46 ±7 | +7 ±16 | +22 ±8 | 23 / 72 / 95 |
| 8 | +54 ±7 | – | +23 ±7 | **47** / 79 / 95 |
| 10 | +56 ±7 | +8 ±19 | +17 ±7 | **50** / 78 / **88** |

**C8 shape (regular fights).** Killing a standard foe takes 2.2 / 2.3 / 2.3 / 2.4 / 2.4 merc attacks. Dying takes 6.6 / 6.6 / 6.8 / 6.8 / 6.7 foe attacks. Regular fights last 3.5–3.6 rounds and bosses 7.0–7.6. **The shape is flat;** only sustain grows (mitigation 17 → 25%).

**Without the M′ fix** (new defaults, current levelTable, n=300), quest success is 52 / 70 / 75 / 87 / 89. This is what later experiments get until levelTable changes. At Lv 5, where the lab defaults sit, it is within 3 points.

**Verdict X1.** One level-flat formula meets T1–T3 at all five levels, given:
- the H basis M′,
- foe speed that tracks merc DEX,
- dmg 0.22 and boss 1.5 × a pack,
- a 15% breather between fights.

Conflicts and what I prioritised:
- **T3's regular win of 93–99% vs C3 (attrition).** Regular fights sit at 99.2–99.9%. I prioritised the quest and boss odds and T2's attrition: a regular fight costs HP, and the quest is where squads fail. Getting regular wins below 99% needed fights that cost over 25% HP, or a boss that decides nothing.
- **T2 vs T3 with no recovery.** They do not fit together. Resolved with `restHeal` 0.15, which is a design knob for the designer to rule on.
- **T6 at high levels fails** (2 under: 47–50% against ≤ 39%; 2 over at Lv 10: 88%). This comes from the merc curve, not the foe math. Each level adds about 25% power at Lv 1–3 but about 9% at Lv 8–10. Measure T6 in power (or quests) rather than levels, or steepen the late merc curve.
- **T4 at Lv 1 is short** (+21): a Lv 1 kit has about 2 real choices. Rollout ≥ heuristic holds (0 to +8) but is underpowered at n=40.

## Final params set (later experiments start here)
- `sim/params.mjs`: `landRule: 'chance'`, `statusBaseChance: 0.9`, `stunResist: 1.0`, `restHeal: 0.15`.
- `sim/enemies.mjs` K: `dmg: 0.22`, `bossHp: 1.5`, `speedPerLv: 0.29`, `stunChance: 0.6`. `hp` stays at 2.5.
- **Needed, outside my files:** `enemies.mjs levelTable()` should measure M(L) as M′. In the `best` line, take the max over equipped attacks of `coinsFor × p × STRinc × power × (hits||1) × 1.1^(mods||0)`, not coins alone. Until then, pass `hpM` in this script, or accept a ±12% foe-HP error at the level ends.
- **Noted for the builder:** the `mercSaves` path in `engine.lands()` should subtract StunResist the way the fixed path does.

## Next
- Re-run X1 with `stars=mix`. Higher-star odds rising with level are the design's answer to growing merc sustain (C8: "more stars").
- T6 in power units. X4 can now price mods on calibrated foes.
- The designer should rule on the between-fight breather.
