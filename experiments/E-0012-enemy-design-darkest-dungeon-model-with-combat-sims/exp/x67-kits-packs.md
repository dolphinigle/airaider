# E-0012 X6 kits from merc skills + X7 pack rules (2026-10-23)

Part of E-0012 (design-v1.md §E). The sims are design tools, not the game. Every result is stated as a principle; the foes are test data.

## Questions
- **X6.** Can the engine turn merc battle skills into foe kits by dealing them (the designer's "two-handed skills used by enemies"), or does a role need a fixed hand kit? How wide is the threat spread at the same role, weight and level? Which merc abilities are unfair in foe hands and need a foe-side rule? Should the AI skin fixed designs or compose?
- **X7.** Do rule-built packs (E5) beat random packs at the same budget on spikes, locks, slogs, spread and the T5 team gap? Which rule does the work? T9: in setup + payoff packs, does good play kill the setup first? How should budget and pack size scale with quest size (1, 2, 4 mercs)? E4: does "fast = fragile" keep "kill it before it acts" possible?

## Setup
`exp/x67-kits-packs.mjs` imports the sim and owns no rules (its `packOf` is enemies.mjs `buildPack` line for line with each rule a switch; it reproduces buildPack exactly, 600/600 packs). Calibrated defaults; foe HP on M′ (x5 `hpM`). Designed squad, heuristic player unless stated; Lv 5 unless stated. Cells run in 4 processes. Raw output: `raw/x67-*.txt`.
- **Low-HP start.** Regular fights are ~100% wins from full HP, and still 98% from 50% (Death's Door). So "danger" is the win rate from a **25% HP start** (`w50` column in the raw files = win from 25%), about 87-90% for a rule pack.
- `kits K=30 m=30`: per role × kind (20 cells), probe = 2 copies of the test foe + 1 fixed companion; the fixed kit, 30 dealt kits, and the same 30 dealt kits **normalized** (damage per attack action scaled to the fixed kit's). The same 30 squads meet every kit (paired). A kit mean is ±2-3 HP points.
- `abil m=60`: every one of the 267 merc abilities in foe hands: 3 probe foes with [ability, Probe Strike 1.0 F] vs [Probe Strike] alone; 60 squads, full and 25% starts. ΔHP ±1-3.
- `packs n=300` at Lv 3/5/8 (each rule switched off at Lv 5): quest = 3 packs + the same super boss per seed, designed and random squads; each pack also fought fresh from full and from 25%. Quest ±4-5, paired arm differences ±3-5.
- `size n=300`, `speed n=300` (paired across variants), `syn n=300, rollout n=80`.

## X6 result 1: dealt kits vs fixed kits (Lv 5)

| measure | fixed kit | dealt kits | dealt, normalized |
|---|---|---|---|
| HP lost ÷ the role's fixed kit, p10 / median / p90 (600 kits) | 1 | 0.83 / 0.96 / 1.12 | 0.84 / 0.99 / 1.16 |
| kits > 1.5× or < 0.6× the fixed kit | – | 0% / 1% | 0% / 0% |
| true spread within a role (SD of kit means after noise) | – | 0-2 HP points (fixed means 6-20) | 0-2 |
| worst kit's win from 25% HP (any role) | 97-100 | 93 | 90 |
| spikes / locks in the probes | 0 / 0 | ≤ 0.6% / 0 | – |
| kit size · distinct effects · complex specials · dead buttons (mean) | 1-4 · 0-3 · 0-1 · 0 | 2-3.3 · 1-3.5 · 0-0.9 · 0-0.6 | same |

- **Quest level** (packs battery, dealt vs fixed kits in the same rule packs): −3 to +4 quest points (±4-5) at Lv 3/5/8; spikes 0.4% vs 0.2-0.7%; T5 +23 to +26 vs +27 to +29. No measurable difference.
- **The frame sets the threat, not the kit.** The role template (HP weight, damage weight, ranks, speed) holds a dealt foe within about ±15% of its hand-made version, because the merc abilities' numbers were already balanced against each other (E-0007) and `foeAbility` re-bases every one on the foe's hit unit and clamp. Kit size, stuns and complex specials do not predict threat (r = −0.02, −0.02, −0.20); damage per attack action does a little (r = 0.46).
- **Normalizing the numbers does not help** (the spread stays 0.84-1.16), because the residual spread comes from utility (a zero-damage Mark, Blinding Dust, Consume Curses), not from damage. The outliers are Marker and Caster kits with 2 zero-damage actions (0.5× the fixed kit), and Marker kits whose filler is Three-Foe Throw (1.3-1.4×).

## X6 result 2: merc abilities in foe hands (267 abilities, ΔHP vs a plain 100% hit)

| class (n) | ΔHP | Δwin from 25% | spikes | merc turns lost / wasted per fight | read |
|---|---|---|---|---|---|
| **area + DoT** (Fireball, Wide Breath, Fire Bomb, Close Fire Sweep, Blood-Fed Breath) | **+8 to +13** | **−17 to −37** | ≤ 0.8% | 0 | **the one unfair class**: DoT on every merc skips defense and shields, and each tick on a merc at Death's Door is a death roll |
| area, no DoT (24) | +3 avg, up to +9 (Three-Foe Cleave, Bloody Whirl) | −5 to −10 | ≤ 1.7% | 0 | per-target power is priced, total damage is not |
| big single hit (Reckless Strike 1.5, Back-Rank Shot 1.43) | +2 to +3 | ~0 | **4-5%** | 0 | the clamp (40% of the AVERAGE merc HP) lets a big hit spike a fragile back-rank merc |
| stun (7) | −1 to −7 | +2 | 0 | **0.6-0.7 lost**, locks 0 | safe under the X3 stun-proof window |
| push / pull (9) | −2 | +1 | 0 | 0.35 wasted (vs 0.07) | a real turn tax; fine (DD-like), count it like control |
| zero-damage debuffs / buffs / protect / tempo / sustain (≈110) | −4 to −11 | +2 | ≤ 0.8% | 0 | in 3-round fights a foe action without damage is mostly wasted |
| extra turns, Echo, cut cooldowns (18) | −4 | +2 | 0.4% | 0 | action-neutral in foe hands: no exponential combo appeared |
| execute (Execute Outright) | inert | | | | the engine already never executes mercs (Death's Door stands) |

Probe caveat: 3 probe foes die in 2.6 rounds, so slow-building effects (stacking Vengeful, Regen, cooldown cuts) get little time; the area+DoT and spike findings do not depend on that.

## X7 result 1: rule packs vs random packs (budget 4, 1★)

| arm | quest Lv 3 / 5 / 8 | Δ vs rules (paired) | T5 designed − random squad | pack HP lost (SD, p90) | win from 25% | spike / lock / slog | misplaced foe | 2+ stunners |
|---|---|---|---|---|---|---|---|---|
| **rules** | 73 / 74 / 80 | – | +27 / +29 / +27 | 20 (10, 34) | 90-94 | ≤ 0.7 / 0 / ≤ 0.3% | 0% | 0% |
| random | 81 / 84 / 86 | **+8 / +10 / +5 (easier)** | +26 / +28 / +24 | 15-16 (8-9, 27) | 96-98 | ≤ 0.3 / 0 / ≤ 0.1% | 26-29% | 3-4% |
| rules, dealt kits | 75 / 71 / 84 | +2 / −3 / +4 | +25 / +26 / +23 | 20 (10, 33) | 91-96 | ≤ 0.4 / 0 / ≤ 0.2% | 0% | 0% |

Each rule off (Lv 5, paired Δ quest): family roles +7±5 (easier) · placement +1±4 · ≥ 2 roles, ≤ 1 healer, ≤ 1 Horror, ≤ 1 stunner, setup brings payoff, Fodder not alone: all 0 to −1 (±0-3).

Pack features (11,700 packs pooled, with vs without):

| feature | HP lost | win from 25% | merc turns lost per fight | read |
|---|---|---|---|---|
| **2+ stunners** | 20 vs 19 | 88 vs 92 | **0.50 vs 0.08** (spikes 1.5% vs 0.4% at Lv 3) | the one feature that hurts fairness |
| 2+ healers | 11 vs 19 | 98 vs 92 | 0.07 | easier (support foes deal little); no slog at budget 4 |
| 2+ Horrors | 9 vs 19 | 99 vs 92 | 0.02 | easier in HP (stress not counted here) |
| misplaced foe (backliner pushed to the front) | 17 vs 19 | 97 vs 92 | 0.13 | a dead foe: easier and unreadable |
| ≤ 3 foes (budget in fewer, bigger bodies, mostly a Brute) | 26 vs 17 | 86 vs 94 | 0.12 vs 0.08 | **harder**: HP concentrated in fewer bodies blunts focus fire |

- **Random packs are easier, not spikier.** Spikes, locks and slogs are near zero either way at budget 4. What the rules buy is a pack where **every foe has a job** (no backliner stranded in front with only its fallback, no all-support pack), which is also why rule packs cost more HP.
- **Packs don't create the team-design gap.** T5 is +24 to +30 in every arm; per pack the random squad loses only ~6 HP points more. The gap comes from the quest (boss reach, sustain), as X5 found.
- **Spread is moderate and fine:** pack HP lost SD 10 points, p90 34% (inside T2's 15-35 band).

## X7 result 2: T9 synergy (pack Bruiser / Payoff / Marker / Striker)

| | human: HP lost · win 25% · spikes | monster |
|---|---|---|
| heuristic, pair (Mark 60%, payoff +80% vs Marked) | 22 · 95 · 1.7% | 24 · 92 · 0.7% |
| same, Mark removed / payoff removed | 23 · 96 · 0.3% / 21 · 95 · 1.0% | 25 · 86 · 0.3% / 23 · 91 · 0.3% |
| heuristic, **strong** pair (Mark 90% for 3 rounds, payoff +150%, payoff's first pick) | 23 · 96 · **4.7%** | 25 · 95 · **8.0%** |
| strong pair, kill-Marker-first player | +2 HP (±1) · −2 · 5.7% | +3 · −5 · 7.3% |
| strong pair, kill-Payoff-first player | −0 · +0 · **2.3%** | −1 · −2 · **4.3%** |
| rollout (n=80): HP vs heuristic · Marker dies first | −7 (±2) · 28-43% (heuristic 44-56%) | −6 to −7 · 34-43% |

- **A setup + payoff pair adds no attrition and, when strong, adds spikes.** HP is the same with or without the Mark (−1 to +1). The strong pair raises spikes from 0.3% to 4.7-8.0%: the payoff is one burst on one merc.
- **Killing the setup first is not good play here.** Kill-Marker-first costs +2 to +3 HP and does not cut spikes; kill-Payoff-first halves spikes at no cost. Rollout does not prioritise the Marker: it lets it die first *less* often than the heuristic, and when it overrides the heuristic it mostly swaps an attack on the Marker or Payoff for a heal, shield or buff (rollout's −7 HP edge is defense, not kill order).
- **Why.** Fights last 3-4 rounds, so a two-step combo fires once or twice; a zero-damage setup costs the foe an action that a 60%, 2-round Mark rarely repays (removing the Mark made the monster Marker *more* dangerous: win from 25% 86 vs 92). DD's own example is reversed too: Swine Prince + Wilbur punishes hitting the setup.

## X7 result 3: quest size (1-2 mercs; best k of the same 12 recruits)

| squad · budget · max foes | HP lost per fight | win from 25% | 3-pack run (no boss) | rounds | merc turns lost |
|---|---|---|---|---|---|
| 4 mercs · 4 · 4 (baseline) | 20 | 90 | 99 | 3.4 | 0.07 |
| 2 · **1.5** · 2 | **23** | 91 | 99 | 3.4 | 0.12 |
| 2 · 2 · 2 (or 4) | 27-29 | 81-84 | 93 | 4.0-4.2 | 0.14-0.16 |
| 2 · 2.5 · 4 | 43 | 52 | 68 | 5.5 | 0.19 |
| 1 · any budget · 1 foe (cheapest foe ≈ 1) | **43** | 68 | 78 | 4.5 | 0.21 |
| 1 · 1.25 · 2 | 42 | 52 | 66 | 4.5 | 0 |

- **Budget scales faster than linearly with squad size (Lanchester).** With 4 mercs focus fire removes foe actions quickly; a lone merc faces its foe's every action. Budget 4 → 1.5 for 2 mercs matches the 4-merc fight shape (≈ 4 × (k/4)^1.5 = 1.4); 1 merc needs ≈ 0.5, which no current foe costs (a standard foe at 1 costs a solo merc 43% HP).
- A smaller squad loses more to control: turns lost per fight 0.07 → 0.12 → 0.21 (one stun = the whole squad's turn).
- Ranks collapse: in a 2-foe pack there are only ranks 1-2, so back-rank roles can't stand in small packs (placement rule), and in a 2-merc squad rank-3/4 merc skills are unusable.

## X7 result 4: E4 speed × HP (2 copies; Lv 5 foe speed = Lv-1 speed + 1.2; merc DEX heads ≈ 6.2)

| variant (speed, HP w) | Skirmisher HP lost (naive) · win 25% (naive) · killed before acting | Striker |
|---|---|---|
| fast-fragile (7, 0.7) | 18 (19) · 97 (93) · 3% | 17 (20) · 99 (96) · 3% |
| **fast-tanky (7, 1.2)** | **23 (27) · 94 (72)** · 1% | 19 (23) · 99 (93) · 0% |
| slow-fragile (3, 0.7) | 11 (13) · 100 (99) · 33% | 11 (14) · 100 (99) · 26% |
| slow-tanky (3, 1.2) | 17 (21) · 99 (91) · 9% | 14 (17) · 100 (97) · 5% |
| mid (5, 0.95) | 18 (20) · 99 (92) · 7% | 15 (19) · 100 (96) · 5% |

- **Speed and HP are priced against each other:** fast-fragile ≈ slow-tanky ≈ mid (17-18 HP lost). Fast-tanky is the outlier (+5, and naive play wins only 72% from 25% HP): it removes the race.
- **"Kill it before it acts" almost never happens for fast foes** (≤ 3%): at speed 8.2 a fast foe out-speeds nearly every merc in round 1. The race only exists when the fast foe's speed sits inside the merc speed range.

## Verdict: principles

**Kits (X6)**
1. **Deal kits from the role's merc skill pool; it is safe.** The role frame (HP, damage weight, ranks, speed) fixes threat within ±15% of a hand kit, with no outliers that break a fight (0% above 1.5×), and quests can't tell dealt from fixed (−3 to +4 points). E1/E2 hold: the engine deals and prices, a foe never needs a hand-tuned kit.
2. **Price by the frame, guard the classes.** Don't normalize numbers per kit (it changes nothing). Instead give foe abilities four class rules:
   - **Area DoT stays merc-side, or is light and single-tick for foes.** It is the only class that changes who wins (−17 to −37 win points from 25% HP). DoT skipping defense and shields and rolling death on Death's Door is a merc-side strength that is unfair when 2-3 foes spread it.
   - **Price area by total damage:** a foe area attack deals about one standard hit in total (split across targets), not per target.
   - **Clamp by the target's max HP, not the average merc's** (the C4 40% rule): big single hits on back-rank mercs are the spike source (4-5%).
   - **Utility rides on a hit.** A foe's debuff, Mark or buff comes attached to a damaging action (DD's style); a zero-damage foe action is a wasted turn in a 3-4-round fight and makes kits uneven (the 0.5× outliers).
   - Stun, push/pull, extra turns and executes need no new rule: X3's stun-proof window, ≤ 1 stunner per pack and Death's Door already cover them.
3. **AI: skin, don't compose mechanics.** The balance spread allows engine dealing; the AI only names and dresses the dealt kit (D-0023 naming, E-0003: AI-made mechanics failed). Left for the later skin lab: whether dealt kits *read* as one creature (size 3, 2-3.5 distinct effects vs 0-3 for hand kits; up to 0.9 complex specials) and whether names alone carry a family's identity.

**Packs (X7)**
4. **The fairness rule that matters is ≤ 1 stunner per pack.** It is the only feature that hurts fairness (6× the lost turns, spikes ×4 at Lv 3). The healer, Horror and Fodder caps and the ≥ 2 roles rule change nothing at budget 4 (0 to −1 points): keep them as variety and readability rules, not as balance.
5. **Every foe stands where it can act.** Placement + family role lists make packs harder *and* readable: random packs are 5-10 points easier because a quarter of them strand a backliner in front with its fallback. A pack rule's job is "every foe has a job", not "fewer spikes".
6. **Budget by squad size with a Lanchester curve:** budget ≈ 4 × (mercs/4)^1.5 (2 mercs → 1.5, 1 merc → 0.5), and max foes ≤ mercs + 1. A solo quest needs a half-weight foe (or a weight-1 foe at half HP). Control weighs more on small squads.
7. **Concentrated HP is harder than spread HP.** Packs of ≤ 3 foes (budget in a Brute) cost 26% vs 17%. Price size-2 foes above their threat (≈ +30%) or cap them at one per pack.
8. **Speed trades for HP (E4 confirmed), and the fast band must be catchable.** Fast-fragile ≈ slow-tanky in threat; never fast and tanky together. Set the fast foe band at the top of the merc speed range (≈ merc mean + 1), not above it, or "kill it before it acts" never happens (≤ 3% today).
9. **T9 as written fails, and should be restated.** Setup + payoff pairs make spikes, not attrition, and the right answer is killing (or blocking) the payoff, not the setup. Rule: a pair must make one answer beat default play (kill the payoff, cleanse or guard the Marked merc). The Mark is a telegraph, so the payoff's hit on a Marked merc counts toward the C4 clamp. The setup rides on a hit, so it isn't a wasted action. Fights of 3-4 rounds can't host slow two-step combos; a pair needs to fire in the same round.

## Next
- X8 (merc balance): area DoT, area total damage and the target-relative clamp need foe-side conversion rules in `foeAbility`; then rerun `abil` and `packs`.
- Budget curve and the size-2 price in `buildPack`; rerun `size` with a half-weight solo foe.
- Restate T9 and re-test with a same-round pair (Mark on a hit + payoff), including a guard/cleanse answer for the mercs (ties to X5's "telegraphs are worth only the answers they enable").
- Skin lab: readability of dealt kits as one creature (names only).
