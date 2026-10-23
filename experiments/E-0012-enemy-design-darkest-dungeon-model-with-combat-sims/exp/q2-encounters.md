# E-0012 round 3, Q2: encounter design (2026-10-24)

Part of E-0012, round 3. The designer asked: "do we want fix set of monsters? how do ai pick the monsters to put on an encounter? will it always full or can sometimes only 3? etc", and set the split: "the engine picks the threat budget, the ai just picks the flavors (eg fire xxx), the numbers are not left to the ai, engine decides it". He delegated the rulings ("for all the decisions pls just decide yourself"; "model after DD if unsure"), so the rules in the Verdict are **decided-by: claude**. Nothing committed. Script: `exp/q2-encounters.mjs` (imports the sim, owns no rules; arms are builder options plus three local test rules spelled out in its header). Raw: `raw/q2-*.txt`, cell cache `raw/q2-cache/`.

## Method
- Sim defaults: round-3 decided rules + Q1's DD-aligned math (K dmg 0.22, hpSlope 0.015, hpClass, bossHp 1.5, bossDmg 0.8, healCap 0.15). Designed squads, heuristic player, 3 regular fights + a random boss unless stated.
- **Fresh seed block** 6001-6600 (Q1 used ≤ 4200): n=600 quests per cell, paired across arms on squads and fight rng (packs differ by arm, as they must). ± = 95%; paired Δ uses per-seed differences.
- **Fight cells**: every regular pack of quests 6001-6700 (2100 fights per arm) fought once from full HP (clean cost, no attrition) and once from 30% HP ("win from low HP").
- T4 = heuristic − naive quest points, T5 = designed − random squad, both paired. Spike / slog / round-1 down as metrics.mjs.
- **Campaign proxies** (`camp`, no fights): 200 campaigns × 20 quests × 3 regular fights at Lv 5, a random family per quest. A foe's identity = family + role + kit. "metQ" = share of foe instances met in an earlier quest; repeats = an exact pack (identities + stars) seen earlier.
- **Predictability**: R² of a leave-one-out prediction of a fight's full-HP cost from its roster (each foe identity+star's mean cost in the other fights), and from its exact pack when it recurs.
- Commands: `node exp/q2-encounters.mjs a | amatch | amatched | small | smatch | d more=1 | b | camp C=200 | c | fam | fam2 | e`.

## (a) Pack size
**Equal threat budget (budget 4, 3 room fights)** (`raw/q2-a.txt`). Columns: quest % Lv 1/5/10 · full-HP cost per fight · win from 30% HP · T4 / T5 at Lv 5:

| arm | quest | cost | win from 30% | T4 / T5 Lv 5 |
|---|---|---|---|---|
| free fill (2-4 bodies by role mix) | 68 / 76 / 78 | 21-22% | 92-95 | +42 / +25 |
| bodies 2 | 73 / 79 / 77 | 17-18% | 95-98 | +39 / +21 |
| bodies 3 | 76 / 81 / 79 | 18-19% | 96-97 | +45 / +20 |
| bodies 4 (always full) | 75 / 82 / 79 | 19-20% | 93-94 | +47 / +25 |

- **Threat is not additive across body counts.** The same budget costs 17-22% depending on how it is split. Free fill is the hardest (+5 to +8 quest points easier at Lv 1 for the fixed counts, ±4).

**Matched cost** (`raw/q2-amatch.txt` grid → budget × 1.15 for 2 bodies, × 1.1 for 3 and 4; `raw/q2-amatched.txt`). Every arm now costs 20-22% per fight:

| arm | quest Lv 1/5/10 | win from 30% Lv 1/5/10 | T5 Lv 1/5/10 | spike |
|---|---|---|---|---|
| free | 68 / 76 / 78 | 92 / 94 / 95 | +24 / +25 / +27 | 0.2-0.7 |
| bodies 2 × 1.15 | 66 / 78 / 75 | 93 / **97 / 97** | **+19 / +22 / +19** | 0.2-0.7 |
| bodies 3 × 1.1 | 66 / 75 / 74 | 92 / 94 / 93 | +24 / +26 / +23 | 0.6-0.7 |
| bodies 4 × 1.1 | 71 / 77 / 77 | **90 / 91 / 91** | **+27 / +29 / +27** | 0.3-0.7 |

- At equal cost, quest odds don't depend on pack size (all within ±4 of free). **Size changes the shape of the fight:**
  - **more bodies = more actions**: 4-body packs are the most lethal to a hurt squad and reward team design most;
  - **2-body packs are the flattest**: the safest from low HP and the smallest T5.
- Spikes stay < 1% everywhere; size is not a fairness lever.

**Small squads** (`raw/q2-small.txt`, `raw/q2-smatch.txt`; the squad is the best k-subset of the designed 4 by teamScore):
- At budgetFor(k) = 4·(k/4)^1.5, the builder can't make multi-body packs. At 1.41 for 2 mercs, "bodies 3" falls back to 1 foe at 43% fill. At 0.5 for 1 merc, it always fields 1 foe at 121% (no unit is that cheap).
- **2 mercs are under-budgeted.** They win 82-88% of quests at 10-12% HP per fight, while 4 mercs pay 20%.
  - Matching 4-merc cost (20%, sd 10, 97% from 30% HP) needs budget × 1.25 = 1.77 with free fill, about 4·(k/4)^1.2.
  - At × 1.5 and above, the spread blows up: sd 17-22, p90 43-60%, and win from 30% HP falls to 74-91%.
- **The duo cliff is steep, and per body it is steepest.** Two fragile bodies at 66% fill spike the spread (sd 13) while costing the same mean as one foe.
- 1 merc: one foe per fight, 15% cost, 70-78% quests (boss-limited, as r4 found).
- T4 / T5 fall to +13-19 / +7-11 with 1-2 mercs: small squads leave less room for decisions or team design.

## (d) Pacing across a quest
`raw/q2-d.txt`, quest % Lv 1/5/10; the Δ is vs flat at Lv 5 (±4):

| arm (budget × per regular fight) | total | quest | Δ Lv 5 | HP entering the boss | per-fight cost by position (Lv 5) |
|---|---|---|---|---|---|
| flat 1 / 1 / 1 | 3.0 | 68 / 76 / 78 | – | 73% | 21 / 19 / 18 |
| rising 0.8 / 1 / 1.2 | 3.0 | 68 / 76 / 76 | −0 | 72% | 15 / 21 / 24 |
| front 1.2 / 1 / 0.8 | 3.0 | 74 / 79 / 78 | +3 | 76% | 26 / 19 / 12 |
| shown elite 0.8 / 0.8 / E 1.4 (2-4★) | 3.0 | 72 / 77 / 76 | +0 | 74% | 15 / 14 / **26** (spike 1.8%) |
| elite, skipped below 75% HP | 3.0 | 74 / 79 / 78 | +3 | 75% | skipped in 7-9% of quests |
| DD3 hall 3 bodies 0.75, hall, room | 2.5 | 82 / 85 / 83 | **+9** | 81% | 12 / 12 / 21 |
| DD4 3 halls 0.75 + room | 3.25 | 75 / 84 / 84 | +7 | 79% | 12 / 12 / 11 / 20 |
| DD5 4 halls 0.75 + room | 3.75 | 77 / 81 / 80 | +4 | 78% | 12 ×4 / 19 |
| **DD5 4 halls 0.85 + room** | 4.4 | **72 / 78 / 75** | +2 | 75% | 14 ×4 / 18 |

- **Order barely matters at equal total.** Rising, front-loaded and elite arms sit within ±3 of flat (front +6 ±3 at Lv 1 only). Regular fights win 99+%, so the quest is the boss, and the boss odds track the HP the squad brings in.
- **Attrition doesn't stack across fights.** HP entering the boss is 72-83% whether there are 3, 4 or 5 fights, because the 15% rest heal between fights resets most of each fight's cost. The fight just before the boss sets the entry HP. More small fights add length, not risk.
- **DD's hall/room split makes quests easier unless the halls are re-priced.**
  - A 3-body hall at 0.75 costs 11-12%, against DD's 15-20%.
  - Halls at 0.85 (13-14%) with 4 halls + 1 room land in the band (72 / 78 / 75), and so does flat.
- A shown elite room (1.4 × budget, 2-4★) costs 1.3× a room fight with 2% spikes. Letting the player skip it when hurt is worth +2-3 (within noise). It is a fair optional spike, not a hidden one.

## (b) Roster
All arms use the DD3 structure, so the mash draws hall and room groups (`raw/q2-b.txt`, `raw/q2-camp.txt`).
- **Difficulty:** quest % at Lv 1/5/10, Δ vs role-kits at Lv 5 (±3), T4 / T5 at Lv 5 (±4).
- **Learnability:** predictability R² per foe (Lv 1/5/10) and metQ (share of foes met in an earlier quest).
- **Variety:** distinct foe identities per 20-quest campaign, and exact repeats per 10 fights (in the campaign / within one quest).

| roster | quest | Δ | T4 / T5 | R² per foe | metQ | distinct | repeats / 10 |
|---|---|---|---|---|---|---|---|
| generated: dealt kit per foe | 78 / 84 / 81 | −1 | +44 / +23 | 0.15-0.17 | 21% | 143 | 0.01 / 0 |
| generated: new 6 designs per quest | 82 / 87 / 85 | +2 | +43 / +22 | 0.18-0.22 | 20% | 75 | 0.8 / 0.7 |
| role kits (lab default: 1 kit per role and kind) | 82 / 85 / 83 | – | +41 / +24 | 0.32-0.33 | 69% | 36 | 2.4 / 0.5 |
| bestiary N4 | 87 / 90 / 91 | **+5** | +34 / +17 | 0.61-0.62 | 73% | 19 | 6.1 / 2.2 |
| **bestiary N6** | 82 / 88 / 86 | +3 | +38 / +22 | 0.35-0.39 | 71% | 28 | 3.2 / 0.6 |
| bestiary N8 | 80 / 87 / 84 | +2 | +44 / +23 | 0.27-0.30 | 69% | 36 | 1.9 / 0.3 |
| bestiary N12 | 81 / 87 / 83 | +2 | +40 / +25 | 0.23-0.27 | 64% | 45 | 1.4 / 0.2 |
| mash K12 (6 hall + 6 room groups) | 83 / 88 / 86 | +3 | +38 / +20 | 0.32-0.36 | 72% | 27 | 4.6 / 0.8 |
| mash K24 | 84 / 88 / 87 | +3 | +38 / +19 | 0.36-0.37 | 72% | 27 | 3.3 / 0.6 |

Every arm that fills its packs costs 13-16% per fight at full HP, with spikes ≤ 0.8% and 1-2.4% of fights over 40% cost.

- **A fixed roster buys learnability and loses nothing in difficulty.**
  - With bestiary N6, 71% of foes in a campaign were met in an earlier quest: half by quest 5, three quarters by quest 10.
  - Per-quest generation gets 20%, with only 12% by quest 5 and 18% by quest 10.
  - A pack's cost is about twice as predictable from its roster: R² 0.35-0.39 against 0.15-0.22.
  - Difficulty, spikes and the spread of fight costs are the same within ±3.
- **N is the dial between learning and freshness.**
  - **N4 is too small.** Its designs can't fill the 3-body shapes, so packs run 2.3 bodies at 71% fill and the arm is +5 to +9 easier because of it. Its high R² comes from that under-fill.
  - **N6 is the smallest that fills every shape.**
  - **N12 dilutes learning** (metQ 64%, R² 0.23-0.27) in exchange for fewer repeats (1.4 per 10 fights).
- **A fixed mash table adds nothing over budget + rules on a fixed roster.** Mash K24 equals bestiary N6 on difficulty, T4, R² and metQ. It repeats exact packs as often or more (3.3-4.6 per 10 fights), and its T5 is 2-3 points lower. DD's hand-authored list is what a fixed roster plus composition rules already gives.
- T4 / T5 trend slightly lower on the smallest rosters (N4, N6, mash: T4 +34-38 against +40-44), within about ±6.

## (c) How the engine picks
`raw/q2-c.txt`, `raw/q2-fam.txt`, `raw/q2-fam2.txt`, `raw/q2-camp.txt`. Δ quest vs bestiary N6 on DD3:

| rule | Δ Lv 1 / 5 / 10 | what it buys |
|---|---|---|
| memory 2 (no exact pack of the last 2 fights) | +1 / −1 / +0 (±2) | in-quest repeats 0.6 → 0 per 10 fights; campaign repeats barely move (3.2 → 3.1) |
| rulesPlus (≤ 1 Guard, Marker, Payoff, Summoner) | +0 / −0 / −0 (±1) | binds in 35% of DD3 packs (Guard + Guard 23%), yet changes no metric: q4's Guard + Guard flag is a readability rule, and adopting it is free |
| 2 families (native + 1 guest unit) | +0 / +1 / +0 (±3) | **metQ 71 → 76%, distinct packs 41 → 51, exact repeats 3.2 → 1.5 per 10 fights**, T5 +22 → +25 |
| mixed (mash for quests 1-10, then budget) | – | identical campaign proxies to bestiary N6, because the mash is built from the same roster |

**The family is a 24-33-point difficulty dial.** Each family fixed, quest % at Lv 5. The first two columns are on DD3 + bestiary N6, the last is the lab's default (flat, role kits):

| family | quest % | T4 / T5 | quest %, lab default |
|---|---|---|---|
| Cult | 97 | +18 / +9 | 92 |
| Undead | 96 | +29 / +19 | 89 |
| Bandits | 85 | +47 / +27 | 80 |
| Beasts | 83 | +43 / +28 | 68 |
| Constructs | 73 | +48 / +28 | 59 |

- The budget prices roles, stars and mods, but not the family: its defense profile, its twist, its role list, and the boss it brings.
- Against easy families, decisions and team design barely matter (Cult T4 +18, T5 +9).
- **So the AI must not pick the family as flavor.** Choosing the premise would choose the difficulty. Either the engine draws the family (DD: the region sets it), or the engine prices it with a per-family budget factor before the AI writes. The factor is a calibration item; it is not measured here.

## (e) Corpses
`raw/q2-e.txt`; DD3, bestiary N6; a dead foe holds its ranks for 2 rounds or until hit.

| | corpses off | corpses on |
|---|---|---|
| quest Lv 1 / 5 / 10 | 82 / 88 / 86 | 81 / 86 / 84 (Δ −1 / −3 / −2, ±2-3) |
| damage from foes that started in rank 3-4, per fight (Lv 5) | 7.0 (28% of foe damage) | 8.4 (32%): **+18-23%** at every level |
| round the starting back-rankers die (Lv 5) | 2.30 | 2.43 |
| merc actions spent on corpses | 0 | 7-10% |
| T4 Lv 1 / 5 / 10 | +17 / +38 / +45 | **+23 / +44 / +51** |
| slog (all fights) | 0.9-2.3% | 0.8-2.0% |

- Corpses do what DD uses them for. They shield the back rank (about +20% back-rank damage), cost a little HP, and **raise the decision gap by 6 points at every level**: the naive player wastes hits on corpses, while the heuristic reaches past them.
- **Reach dependence was not detected.** By the squad's share of mercs with a rank 3-4 attack, quest odds differ by −5 to +4 with no consistent sign. The samples are n≈200-400 per group (±5-7), so the test is underpowered; a reach × corpses interaction under about 5 points cannot be seen here.

## Verdict: encounter-design rules (decided-by: claude)
1. **A fixed monster set per family: about 6 designs**, each with a stable kit identity, never regenerated per quest. Six is the smallest roster that fills every pack shape. It makes 71% of foes familiar across a campaign and pack threat twice as predictable as per-quest generation, at the same difficulty. Higher tiers add designs (DD), and quests vary flavor, not the cast (q4).
2. **Two families per quest**: the native family plus at most one guest unit from a short allowed-guest list. It has no difficulty cost, raises learnability (76%) and halves exact repeats. The boss stays native.
3. **The engine composes every encounter.** Budget + pack rules + the family's design list; no hand-authored mash. The rules:
   - every unit stands where its main ability works;
   - ≤ 1 healer, horror and stunner per pack;
   - ≤ 1 Guard, Marker, Payoff and Summoner per pack (a readability rule; costs nothing);
   - a Marker comes only with its Payoff;
   - stars and mods are paid from the budget;
   - memory: never an exact pack from either of the last 2 fights.
4. **Pack size varies by context, never "always full":**
   - hallway fights: 3 bodies, at about 0.85 × the budget;
   - room fights: free fill, 3-4 bodies, 4 ranks, at 1.0 × the budget;
   - 2 bodies only when one is a size-2 unit;
   - the body count is chosen first and the budget is matched to it, because threat isn't additive: 4 bodies need about × 1.1 to cost what a free fill costs, 2 bodies about × 1.15.
   - Rooms with 4 bodies are the real test: the most lethal to a hurt squad, and the biggest reward for team design.
5. **Small squads:** 1-2 bodies, at budget ≈ 4·(k/4)^1.2 (1.77 for 2 mercs), not ^1.5. Never more fragile bodies than the squad can answer. The solo boss still needs its own scaling (r4).
6. **Pacing:** DD's shape. 3-5 small hall fights plus 1 room, then the boss; the order inside a quest doesn't matter. A **shown, skippable elite room** (1.4 × budget, 2-4★) is the one allowed spike, previewed with a reward. Remember that attrition doesn't stack under a 15% rest heal: the fight before the boss sets the entry HP.
7. **What the AI chooses:** only names, looks and per-slot flavor from the engine's equal-price menus (q4). **The engine draws the family, or prices it**, because the family alone moves quest odds by 24-33 points. The engine also owns the budget, the body count, roles, stars, mods, the kits and every number.
8. **Corpses on (DD).** Back-rank protection and +6 T4 at −2 quest points; no slog cost.
9. Every fight keeps printing its builder line (`pack.line`), so a playtest can see why a fight was hard.

## Fails and limits, plainly
- **T4 at Lv 1 fails in every arm**: +17 to +24 against the ≥ 30 target, the same finding as Q1 on a different block. Corpses raise it to +23.
- **Quest odds sit above the 80% band on DD3** (82-88). DD5 with 0.85 halls brings them back in (72 / 78 / 75). That pacing calibration was run here, but the full roster battery was not rerun on it.
- **Lv 10 slogs (2.0-2.8% of all fights) are boss-driven** (regular fights: 0-0.3%), as Q1 found. No encounter rule fixes them.
- **The family dial is measured but not corrected.** A per-family budget factor is owed: calibrate it on the boss and the packs separately.
- Learnability is measured by proxies (identity recurrence, LOO R²), not by players. q4's blind judge found the same direction (fixed roster: learnable, stale).
- The heuristic ignores turn order and corpse value. T4 deltas measure the naive player's losses as much as the heuristic's skill.
- Small squads ran at Lv 5 only for the budget match. The duo budget × 1.25 needs a quest-level check with the boss scaled.
- The mash table is generated once by the builder, not hand-authored. A human-authored mash could differ in group quality.
