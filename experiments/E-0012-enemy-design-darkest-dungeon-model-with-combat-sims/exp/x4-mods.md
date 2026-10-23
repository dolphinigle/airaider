# E-0012 X4: stars and mods (2026-10-23)

Part of E-0012 (design-v1.md E7, E8, T7, T8). The sims are design tools, not the game. Each result is stated as a principle; the numbers are this sim's calibration (params and K at the X1–X3 defaults, `levelTable()` fix NOT applied, so absolute quest odds at Lv 1 and Lv 10 drift; prices came out level-flat, so they hold).

## Questions
1. What does each mod cost in threat, alone on one foe? Are the E8 price guesses right?
2. What does each star cost? Is each step steady, and is a 5★ about 2–2.5× a 1★ (T8)?
3. Which mods and 3-mod combos create bullshit (T7: spikes, locks, slogs, fights a skilled player can't win), and do E8's dealing rules remove it?
4. Which mods create decisions (smart play gains more, target choice changes), and which are just more HP?
5. Recommend: star table, mod list (keep/fix/cut + prices), dealing rules, stars/mods per pack by progress.

## Setup
`exp/x4-mods.mjs` imports the sim and owns no rules. Mod fixes and the no-rules dealer live in the script (`FIXES`, `deal()`); `enemies.mjs` is untouched.
- **Bed** = lab.mjs: designed squad, heuristic player, rule packs at 1★, fixed kits, pack seed `s*1009+L*13`, paired across all cells. One foe per pack is the **subject** (random, ranks 1–3; any rank for the combo test).
- **Threat ×**: the subject is as dangerous as a plain copy of itself scaled to m× threat (√m HP, √m damage; threat ≈ HP × damage). It is read off an equivalence curve on the same fights: on **squad HP lost per fight** (n=2000 single fights from full HP, paired ± ≈ 0.1–0.4 points, so threat × is ± ≈ 0.05) and on **quest loss** (n=600 quests, subject in all 3 regular packs; ± ≈ 2–3 points, so threat × is ± ≈ 0.3).
- **Big hit** = one foe hit ≥ 40% / ≥ 60% of the target merc's max HP. **Unwinnable** = a fight the heuristic loses and rollout also loses in 3 of 3 replays.

```
node exp/x4-mods.mjs price                                     # raw/x4-price.txt
node exp/x4-mods.mjs price mods=Volatile,Riposting,Splitting,Executioner fixed=1   # raw/x4-fixes.txt
node exp/x4-mods.mjs stars                                     # raw/x4-stars.txt (Lv 1/5/10)
node exp/x4-mods.mjs combos                                    # raw/x4-combos.txt (n=6000/dealer)
node exp/x4-mods.mjs combos n=4000 fixed=1 cut=Relentless,Splitting,Executioner            # raw/x4-combos-fixed.txt
T='{"2":{"hp":1.1,"dmg":1.15},"3":{"hp":1.15,"dmg":1.15},"4":{"hp":1.25,"dmg":1.15},"5":{"hp":1.3,"dmg":1.15}}'
node exp/x4-mods.mjs stars lvls=5 fixed=1 cut=Relentless,Splitting,Executioner [table="$T"]  # raw/x4-stars-fixed.txt / -proposal.txt
node exp/x4-mods.mjs decide n=300 fixed=1 table="$T"           # raw/x4-decide.txt
node exp/x4-mods.mjs packs fixed=1 cut=... table="$T"          # raw/x4-packs.txt
node exp/x4-mods.mjs combos n=4000 fixed=1 cut=... table="$T"  # raw/x4-combos-proposal.txt
```
(`raw/` is the experiment's gitignored folder.)

## 1. Mod prices (Lv 5, one 1★ subject per pack)
Equivalence curve: m 0.5 / 1 / 1.5 / 2 / 3 / 5 → squad HP lost per fight 16.2 / 19.1 / 21.8 / 24.1 / 28.3 / 35.0%, quest 82 / 76 / 72 / 71 / 65 / 53%, spikes 0.2 / 0.2 / 0.6 / 1.4 / 2.8 / 8.6%. Plain HP scaling gives the same HP lost per threat but longer fights (HP ×3: 5.0 rounds vs 4.0).

| mod | E8 guess | threat × (HP lost) | threat × (quest) | note |
|---|---|---|---|---|
| Hasted | 1.15 | 1.27 | 1.12 | speed is damage |
| Brutal | 1.25 | 1.29 | 1.12 | big hits 6.7 → 11.5% of fights |
| Armored | 1.15 | 1.13 | 1.25 | +0.14 rounds; killed first 33 → 21% |
| Warded | 1.10 | 1.16 | 1.00 | killed first 33 → 20% |
| Regenerating | 1.15 | 1.13 | 1.19 | HP-like |
| Vampiric | 1.15 | 1.13 | 1.25 | HP-like |
| Volatile (burst ≈ 1 hit) | 1.05 | **1.56** | 1.17 | a sure chip on every kill |
| Volatile fixed (½ hit) | | 1.38 | 1.04 | still a flat tax in the sim |
| Splitting | 1.20 | 1.03 | 0.97 | a full line never has room; fixed version (splits when room appears) also 1.03 |
| Commander | 1.20 | 1.27 | 0.99 | |
| Mender | 1.15 | 1.17 | 1.17 | |
| Bulwark | 1.10 | 1.25 | 1.19 | killed first 33 → 9%: changes targets |
| Riposting (50%) | 1.10 | **1.61** | 1.34 | |
| Riposting fixed (25%) | | 1.31 | 1.06 | |
| Steadfast | 1.05 | 1.01 | 1.10 | matters only vs stunners (a matchup) |
| Dreadful | 1.10 | 1.00 | 1.17 | no HP; stress per merc per fight 2.6 → 5.1 |
| Enraged | 1.15 | 1.20 | 1.08 | spikes +0.7 points (the highest of the 1-mod set) |
| Executioner (+50% vs < 50%) | 1.20 | 1.02 | 1.10 | almost never fires |
| Executioner fixed (hunts the most hurt, +25%) | | 0.98 | 0.87 | focus fire moves damage, it doesn't add any |
| Charging | 1.20 | 1.17 | 0.99 | big hits 12% of fights |
| Relentless | 1.50 | **1.88** | 1.43 | a whole extra foe |
| Treasure | 1.00 | 0.97 | 0.90 | flees: slightly easier, pays double |

Principles: **a mod that taxes every fight with no answer is expensive** (Volatile, Riposting: +2–3 points of squad HP whatever you do), while defensive and sustain mods cost about 1.15. **Speed is priced like damage.** **A conditional mod whose condition rarely occurs is free and should be cut** (Executioner, Splitting).

## 2. Star prices
Measured threat = HP × damage × Π(mod prices), multiplicative (2★ frame 1.25 × 1.15 = 1.44, measured 1.42–1.46). `threatOf()`'s √(HP × damage) underprices stars.

Current E7 table, E8-dealt mods, threat × on HP lost (quest in brackets):

| star | Lv 1 | Lv 5 | Lv 10 | steps (Lv 5) |
|---|---|---|---|---|
| 2★ | 1.42 | 1.46 [1.34] | 1.43 | ×1.46 |
| 3★ | 2.04 | 2.11 [2.30] | 2.03 | ×1.45 |
| 4★ | 3.00 | 2.99 [3.03] | 2.94 | ×1.42 |
| 5★ | 4.81 | 4.83 [4.97] | 4.70 | ×1.61 |

**T8 fails: a 5★ is about 4.8× a 1★**, about twice the target, and the 5★ step jumps. Prices are flat across levels. Each mod adds about ×1.2 on top of the frame. With fixes and cuts, a 5★ is still 3.76×. A single 5★ subject brings slogs of 3.0% and spikes of 2.7% (Lv 5).

**Proposed table** (fixes + cuts on): 2★ HP 1.1 / dmg 1.15 · 3★ 1.15 / 1.15 + 1 mod · 4★ 1.25 / 1.15 + 2 mods · 5★ 1.3 / 1.15 + 3 mods.
Measured: **1.27 / 1.55 / 1.97 / 2.34** (steps ×1.27 / 1.22 / 1.27 / 1.19), quest-based 0.98 / 1.31 / 2.02 / 2.48. 5★ spike 1.3%, slog 0.4%, 3.8 rounds. **T8 passes.** Principle: **higher stars get stranger, not much bigger**. The mods carry the threat and the frame grows only +30% HP, which matches E-0007's lesson for mercs.

## 3. Bullshit: 5★ foes with 3 random mods (Lv 5, one per pack)
| set | dealer | spike | slog | big hit ≥ 60% | loss | unwinnable |
|---|---|---|---|---|---|---|
| no 5★ | – | 0.27 | 0.02 | 0.6 | 0 | 0 |
| original mods, E7 table | E8 rules | 2.55 | 2.07 | 5.3 | 3.2 | **1.08** |
| original mods, E7 table | no rules | 2.77 | 2.08 | 6.1 | 3.2 | 1.12 |
| fixes + cuts, E7 table | E8 rules | 1.05 | 1.40 | 2.8 | 1.3 | 0.22 |
| fixes + cuts, E7 table | no rules | 1.38 | 1.68 | 3.7 | 1.4 | 0.20 |
| fixes + cuts, **proposed table** | E8 rules | **1.03** | **0.27** | **1.95** | 0.4 | **0.05** |
| fixes + cuts, proposed table | no rules | 1.03 | 0.27 | 2.6 | 0.3 | 0.05 |

(%, fights; n=6000 then 4000 per row; ± ≈ 0.3–0.4 on spike and slog)

- **E8's dealing rules barely matter; the bullshit lives in specific mods and the star frame.**
  - Rules vs no rules: spikes 2.55 vs 2.77, unwinnable 1.08 vs 1.12.
  - With the ×1.6 damage cap off, or the never-immune clamp off, the results are **identical**: these rules never bind with this list.
  - Auras allowed on rank 4 change nothing (rank-4 carriers lost less: 0.6% vs 3.7%, confounded by role).
  - The one rule that does work is **≤ 1 dmg mod**: it cuts big hits 2.6 → 1.95% (Brutal + Enraged 13.7%, Brutal + Charging 9%).
- **Relentless was in every original unwinnable fight.** Relentless + Regenerating: 18% loss, 13% slogs. Relentless + Charging: 11% loss, 11% spikes. Present vs absent it adds 7 points of loss and 12 points of HP. It is a second foe in one body: **boss only**.
- **Charging was the spike source.** It added +15–18 points of big hits, because the shown hit stacked star, mod and crit multipliers (Brutal + Charging: 14% spikes). Fix: **a telegraphed hit caps at ½ a merc's max HP and never crits.** After the fix its big-hit add fell to +5.5 points.
- **Regenerating healed 10% of its own starred HP**, so it compounded with stars (slogs +5 points). Fix: **mods scale with the 1★ body or the level unit, never with the starred stats.**
- Left after all fixes: a 5★ Brute with Vampiric + defense (Armored / Bulwark / Riposting) is 2 of 4000 fights. Vampiric still heals from its starred damage; give it the same 1★-scaling fix (untested).
- **Locks are 0 everywhere** (stun-proof window, X3). No mod adds control.

## 4. Decisions vs more HP (3★ subject + 1 mod, n=300 paired fights, naive / heuristic / rollout)
- Rollout saves 6.1–7.4 points of HP over heuristic with every mod. The gap with no mod is 6.4, and a ×1.5 plain foe gives 7.3, so **no mod raised the rollout − heuristic gap beyond noise (±0.9)**. Smart-play gain tracks threat, not mod type.
- **Target choice is where mods differ**: the share of fights where the subject is killed first, heuristic → rollout:
  - **Bulwark** 8 → 12% (from a 1★ base of 33%): attack it from the front or move.
  - **Relentless** 37 → 49%.
  - **Armored / Warded** 18–20 → 21–22%: switch damage type or kill it last.
  - **Regenerating / Mender** 28–35 → 32–38%: burst it or cut its heal with Bleed.
- **Just more HP** (no change in targets or smart-play gain): Hasted, Brutal, Steadfast (vs non-stun squads), Dreadful (stress only), Riposting, Volatile, Splitting, Executioner, Charging.
- Limits: the heuristic sees mods only through expected damage (Bulwark's takenMore); rollout deviates only when sure (z > 2). In-play decisions are understated: Volatile's "who lands the kill" and Charging's "guard the shown target" need a player who reads the mod.

## 5. Packs by progress (fixes + cuts + proposed table; quests n=600; k foes per regular pack upgraded; no budget compensation)
| pack upgrade | Lv 1 Δquest | Lv 5 Δquest | Lv 10 Δquest | Lv 5 spike / slog |
|---|---|---|---|---|
| 1× 2★ | −2 | −1 | 0 | 1.4 / 0.9 |
| 1× 3★ | −4 | −4 | −1 | 1.5 / 0.9 |
| 1× 4★ | −8 | −6 | −2 | 1.6 / 1.3 |
| 1× 5★ | −12 | −10 | −6 | 1.5 / 1.2 |
| 2× 3★ | −10 | −7 | −6 | 1.6 / 0.9 |
| 4× 3★ | −12 | −9 | −7 | 1.6 / 0.9 |
| 2× 4★ in fight 1 / fight 3 | −5 / −7 | −3 / −5 | −3 / −5 | |

(baselines Lv 1/5/10: 56 / 78 / 92%, ± 2–4)
- Added threat costs about 5–8 quest points per +1 foe-threat per pack, and less at high level, where mercs out-heal it.
- Stars in the last fight cost about 2 points more than in the first (attrition carries into the boss).
- Spikes stay ≤ 1.7% and slogs ≤ 2.4% everywhere.

## Recommendations
- **Star table**: 1★ 1.0 / 1.0 · 2★ HP 1.1 dmg 1.15 · 3★ 1.15 / 1.15 + 1 mod · 4★ 1.25 / 1.15 + 2 · 5★ 1.3 / 1.15 + 3. Threat 1 / 1.27 / 1.55 / 1.97 / 2.34. Fix `threatOf()` to HP × dmg × Π(measured mod prices), not √.
- **Mods** (price = threat ×, HP-based):
  - **Keep:** Brutal 1.3, Hasted 1.25, Commander 1.25, Bulwark 1.25, Enraged 1.2, Mender 1.15, Warded 1.15, Armored 1.15, Treasure 1.0 (reward ×2).
  - **Keep, matchup-only, cheap:** Steadfast 1.05 (deal it only when the squad has stuns, or price it at 1.0). Dreadful 1.0 HP, but it doubles fight stress: price it in stress.
  - **Fix:**
    - Charging 1.2: cap at ½ merc HP, no crit.
    - Regenerating 1.15: 10% of its 1★ HP.
    - Vampiric 1.15: base it on the 1★ hit (untested).
    - Riposting: 25% hit, 1.3.
    - Volatile: ½ hit, 1.4, and the killer choice must be shown in play.
  - **Cut:**
    - Executioner (≈1.0, rarely fires; the focus-fire variant also adds nothing).
    - Splitting (≈1.0; the 4-slot line never has room).
    - Relentless from normal foes (1.9 alone, 1.1% unwinnable): bosses only.
- **Dealing rules (principles):**
  1. At most one dmg mod (the only rule that measurably cut big hits).
  2. A telegraphed hit is capped at ½ a merc's HP and never crits; an untelegraphed one at 40% (C4).
  3. Mods scale with the 1★ body or the level unit, never with the star.
  4. Nothing that doubles actions below boss tier.
  5. Keep never-immune, the ×1.6 cap and aura reach as cheap guards, though none bound in this sim.
  6. Price-aware dealing: the star buys threat, and mods are drawn to fit.
- **Stars per pack by progress** (paid on top of the level-flat 1★ pack, to answer the merc drift that X1 measured):
  - Early (Lv 1–3): 1★–2★, no mods.
  - Lv 4–6: one 3★ per pack (≈ +0.5 threat, about −4 quest points).
  - Lv 7–8: one 4★ or two 3★ (≈ +1).
  - Lv 9–10: one 5★, or a 4★ + 3★ (≈ +1.3).
  - At most 3 mods on the field per pack, and at most one 5★ per pack. Put bigger stars in earlier fights of a quest when boss odds are tight.
  - Re-tune these amounts after the `levelTable()` M′ fix.

## Open
- Vampiric's 1★-scaling fix is untested.
- The decision proxies can't read mods (heuristic), so a mod's "decision" value needs a player who reads it, or a mod-aware heuristic.
- The pack-progress numbers come from an uncorrected `levelTable()` (Lv 1 and Lv 10 baselines off).
