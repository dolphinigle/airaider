# Balance
The progress metrics the bench computes, the starting number for every tunable, and a rough 240-week path walked on paper (E-0038).

Every number here is a starting sketch for `v5/src/engine/params.ts`; tests move them (D-0321 principle 12). Where another page gives a different sketch number, this page's number is the one to build. The paper walk is `experiments/E-0038-…/walk.mjs` (a coarse weekly model, 12 seeds, read off the ported ledger).

## 1. Principles (D-0321)

1. Playing feels good and isn't too easy; hard is good.
2. **Progress every week,** big or small. A rough path may exist (section 4); nothing is measured against it.
3. The next goal is always in reach.
4. XP, Morale and Prestige grow roughly together; none is the lone wall.
5. Growth slows as the base grows, and never stops.
6. One value unit, the work point (WP), pegged to gold.
7. Every currency always has a use; nothing piles up with nothing to buy.
8. Quests are the oomph: they pay more than home work, harder ones more.
9. The player's choices are the lever, not win-rate targets.
10. Trust the RNG: recruits are never boosted; the junk rate rises by itself.
11. Pen and paper first, then code. 12. One data file; numbers settle only after tests.

## 2. Progress metrics (what the bench computes)

**Events, logged per week by the engine:**
- **Big:** a recruit hired (or kept over a dismissed merc); a merc or captive level-up click; a building built; an upgrade bought (tier, toggle, yield, slot, room, cell, the relic-slot node); a research bought.
- **Small:** an Unknown gained (any source, the Inn included); a relic identified or placed, or gear forged; Prestige held above last week's; any merc's Morale above last week's.

**Per week:**
- **Progress week:** at least one event. **No-progress week:** none.
- **Big drought:** weeks since the last big event.
- **Gap to the next goal:** the auto-player's next wanted purchase (the first unmet step of its goal list) in weeks: for each currency it is short of, shortfall ÷ that currency's average net income over the last 4 weeks; the gap is the largest. A merc's level gap is XP short ÷ its XP over the last 4 weeks, counted only if its Morale already allows the level.
- **Walls:** a merc is **Morale-walled** if its XP is full and Morale is short of the next level; **XP-short** if Morale allows and XP isn't full. The wanted purchase is **Prestige-, gold- or goods-walled** by the currency that stops it (a missing material counts as goods).
- **Piles:** gold above 20 weeks of wages, or stock above 20 weeks of use, while the auto-player buys nothing with it that week.

**In step (principle 4)** over a rolling 20-week window: the Morale-walled share of mercs averages 10–40%; no single currency (Prestige, gold, goods) is the wall in more than 60% of the window's blocked weeks. Quest XP must not outrun Morale so far that the fighters sit walled most of the game: the fighters' (mercs with a battle skill) Morale-walled share stays under half on every seed. XP banks while Morale is short, by design (D-0308), so a single merc's walled run is not a line. Claude's reading (E-0039 round 4; replaces "no merc walled more than 12 weeks running").

**Pass lines for the bench** (D-0323's exit check, plus these sketches): no 3 no-progress weeks in a row; under 1 week in 10 without progress; no big drought over 8 weeks; gap to the next goal under 4 weeks in 80% of weeks **1–120** (after that principle 5, growth slows, rules, and only the no-progress lines apply); fighters Morale-walled under half the game on every seed; growth keeps going to week 240 on every seed (the 30-week count of big events falls but stays above 0); no pile lasting over 10 weeks. Claude's reading (E-0039 round 4: late goals are tier-4 steps that take weeks by design). The goods gap's income is what the base makes, buys and finds; goods the Market's stall stocks are also gold away (the goal's gold plus the shortfall at the stall's price, at the gold income), and the nearer of the two counts (E-0039 round 5: the auto-player now saves gold for such a goal and buys the goods).

## 3. Starting numbers

All sketches; the decision named is the one each number serves.

### The peg and value (D-0302, D-0321)

| Tunable | Value |
|---|---|
| **Peg** | **1 WP = 10 gold** |
| Good value by tier T1 / T2 / T3 / T4 | 1 / 2 / 4 / 8 WP (10 / 20 / 40 / 80 gold) |
| Durable goods (woodenware, pottery, glassware, iron and steel tools) | drawn at 1/4 the basket rate |

### Work output (D-0302, D-0303)

| Tunable | Value |
|---|---|
| Worker output W(skill) | 1 + 0.35 × (skill − 1): 1.0 at 1, 3.8 at 9, 5.55 at 14, 7.65 at 20 |
| Building mods | +5% the tier-1 effectiveness upgrade; +15% each tier step (T2–T4); +8% each running toggle; relic +1% a score point, cap +15% |
| Worker mods | Diligent +10%, a wanted trait +10%, +1% an attribute point over 10, gear decimals in the skill; about +30% at most |
| Toggle input | goods worth half the extra output it adds |
| Service points (need buildings) | building output × 0.4, added to each served merc's need score |

### Mercs: XP, Morale, wages (D-0291, D-0298, D-0300)

| Lv | W | Wage (gold/wk) | XP to next | Morale to reach this Lv |
|---|---|---|---|---|
| 1 | 1.00 | 2 | 20 | 0 |
| 2 | 1.35 | 3 | 32 | 0 |
| 3 | 1.70 | 4 | 48 | 1 |
| 4 | 2.05 | 4 | 68 | 1 |
| 5 | 2.40 | 5 | 92 | 1.5 |
| 6 | 2.75 | 6 | 120 | 2 |
| 7 | 3.10 | 7 | 152 | 3 |
| 8 | 3.45 | 8 | 188 | 4 |
| **9** | 3.80 | 9 | 228 | **5** (every need through T1 ≈ 6 + service) |
| 10 | 4.15 | 11 | 272 | 8 |
| 11 | 4.50 | 12 | 320 | 14 |
| 12 | 4.85 | 13 | 372 | 21 |
| 13 | 5.20 | 14 | 428 | 31 |
| **14** | 5.55 | 15 | 488 | **44** (through T2 ≈ 42 + service) |
| 15 | 5.90 | 17 | 552 | 55 |
| 16 | 6.25 | 18 | 620 | 67 |
| 17 | 6.60 | 20 | 692 | 80 |
| **18** | 6.95 | 21 | 768 | **95** (through T3 ≈ 90 + service) |
| 19 | 7.30 | 22 | 848 | 125 |
| **20** | 7.65 | 24 | – | **165** (through T4 ≈ 158 + service) |

- **XP formula:** 20 + 10(L − 1) + 2(L − 1)²; 6,308 XP from Lv 1 to 20. **Merc XP a week:** home work 10 × (1 + 0.05 × (level − 1)) (E-0039 round 2: at a flat 10 home mercs ran 4–5 levels behind their Morale); Trainee 20; a quest goer 20 / 30 / 45 (easy / medium / hard) × (1 + 0.1 × (quest level − 1)); INT ±1% a point.
- **Skill XP** (the same table): a worker's Job skill 10 a week; each battle skill 10 a fight it fights (E-0039: at 4 the battle skills fell about 5 levels behind merc levels); a check's skill 20 (E-0039 round 3: at 5, skills with no Job, such as Roguery, never left level 1, so a check was a coin flip nobody could improve).
- **Wage** = round(2 × W(level) × (1 + 0.03 × (level − 1))) gold a week: a fifth of the merc's bare work at Lv 1, rising a little a level as quest pay does (E-0039: a flat fifth let gold pile late; round 2: 0.05 walled gold once goods cost less); Temperate −20%, Greedy +20%. Captives draw none.
- **Morale:** each served item gives its tier (1–4) in points; service points on top; Food at zero −2. Traits ±1–2, room relic +score ÷ 3.
- **Morale between the anchors** (E-0039 round 3): Lv 10–13 take 8 / 14 / 21 / 31 (were 12 / 18 / 25 / 34), so the first tier-2 items lift a level; the step from 5 to 12 was a cliff the top fighter sat at for weeks. The anchors (Lv 9 / 14 / 18 / 20, D-0300) stay.

### Baskets, Morale and Terror (D-0299, D-0300, D-0302)

| Tunable | Value |
|---|---|
| Basket Q (per need, per merc, per week) | **0.15 units**, split across the goods that merc gets |
| Basket by need tier served (all items) | a unit averages 1 / 1.75 / 2.7 / 4.3 WP at T1 / T2 / T3 / T4, so a merc's need costs 0.15 / 0.26 / 0.41 / 0.65 WP a week |
| Captive dread basket | 2Q per dread (Keep, Discipline) = 4Q, two thirds of a merc's 6Q |
| Terror | each served dread item gives 2 × its tier; Discipline adds the Captive masters' service; Keep adds the Yard's effectiveness |
| Terror needed per level | the Morale column above |

### Prestige (D-0292, D-0300, D-0307)

| Source | Prestige held |
|---|---|
| Each building standing | 3 |
| Each upgrade owned (each slot copy, room and cell) | 1 |
| Each relic placed | its star (1–5) |
| A **staffed** Prestige building | 10 × its tier + 20 × Σ worker W × (1 + building mods) ÷ the Job's max slots |
| Unique bonus (not walked) | 20% × the building's max × x ÷ (x + k), k = the stat around week 120 |

A maxed, well-staffed Prestige building holds about 220 plus its bonus (replaces prestige.md's "about 80"). Unstaffed, it holds nothing (D-0300).

| Prestige cost | Value |
|---|---|
| Research, Morale section | 4 + 3 × Morale nodes bought (4, 7, 10 … 19) |
| Research, Prestige section | 5 + 5 × Prestige nodes bought (5 … 35) |
| Research, Captives / Production / Quest | 2 + 2 × depth + nodes bought in that section |
| Tier step to T2 / T3 / T4 | 3 / 6 / 10 |
| Any other node at T1 / T2 / T3 / T4 (yield, toggle, special, effectiveness) | 1 / 2 / 4 / 6 |
| Job slot | 1 + copies already bought |
| Room or cell | 1 + copies bought past the start |
| Relic-slot node | 3 |

### Build and upgrade costs (goods and gold) (D-0301, D-0302, D-0307)

| Node tier | Build | Tier step | Other node | Slot, room or cell |
|---|---|---|---|---|
| T1 | 2 WP + 25 g | – | 1 WP + 15 g | 1 WP + 10 g |
| T2 | 4 WP + 120 g | 4 WP + 150 g | 2 WP + 60 g | 1.5 WP + 40 g |
| T3 | 12 WP + 400 g | 15 WP + 500 g | 6 WP + 200 g | 4 WP + 120 g |
| T4 | 36 WP + 1,200 g | 48 WP + 1,600 g | 18 WP + 600 g | 9 WP + 300 g |

From T2 up the goods are 0.6–0.75 × E-0038's (E-0039 round 2: goods walled 50–80% of blocked weeks while gold piled to 7k–27k; raising gold as well made gold the wall).

- A building's node tier for Build is its intro tier: the tier of its starting good (Smithy 3, magic workshops 4); need, Prestige and quest buildings 1, captive buildings, Market, Training Ground, Training Pit and Colosseum 2.
- **Materials pay one rung below:** a tier-N cost is paid in the ladder's tier N−1 materials (T1 and T2 in wood; T3 in planks or stone; T4 in iron or clay). Each further slot copy +50%, room or cell copy +25%.
- **Seed** for a raw gatherable's yield: 3 units of the good (Market price if not in stock).

### Housing (D-0300, D-0318)

Dormitory 4 rooms at start, up to 8 / 12 / 16 / 20 by tier; Captive Quarters 2 cells, up to 4 / 8 / 12 / 16 (E-0039: hands, not goods, walled every need building at 6 / 10). Captive buildings are wanted once a need reaches tier 2, or sooner when the rooms are full.

### Quests (D-0305, D-0321)

**Budget (WP)** = squad size × difficulty (easy 2.5, medium 4, hard 6) × W(min(level, 15)) × (1 + 0.05 × (level − 1)) × (1 + 0.15 × (star − 1)): a quest pays 2.5–6 weeks of its squad's bare home work (E-0039 round 2: medium 3.5 → 4 as its level rose by one, 0.04 → 0.05 a level; round 4: hard 5 → 6 as it moved to the medium's level, so its odds, about 54% against 76%, are worth taking). Per goer at 1★, in gold:

| Quest level | 1 | 3 | 5 | 7 | 9 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 25 | 47 | 72 | 101 | 133 | 188 | 229 | 258 | 273 | 288 |
| Medium | 40 | 75 | 115 | 161 | 213 | 301 | 366 | 413 | 437 | 460 |
| Hard | 60 | 113 | 173 | 242 | 319 | 451 | 550 | 619 | 655 | 690 |

- **Drops:** easy 1, medium 2, hard 3. A quarter are goods bundles: 20% of the medium's budget at the quest's level (round 5: of its own budget, hard's bulk goods ate its gold), counted at 50%, so the bundle is worth 40% of the budget at home (the **goods discount**: 2×). The rest are Unknowns: recruit 30%, captive 20%, relic 25%, material 25%. Floor 1★, +½★ at 25% + 10% a quest star above 1, another +½★ at 5% a quest star. The rest of the budget is gold.
- **Squad size:** 2 once the second-best fighter reaches Lv 2, 3 once the third-best reaches Lv 6 (E-0039 round 4: off the top fighter's level, Lv 4 / 10 in round 3, squad 3 came with a third fighter at Lv 2–5).
- **Quest level** follows the strongest squad's fighting level (each merc's best battle skill, gear decimals in), not its merc level: easy at it − 1, medium and hard at it; hard is 4 fights with 2 battle mods, never Regenerating with Single target or Evasive (round 5: those stall pairs set hard at 0% or ~100% by its mods more than its level; quests.md Open details). Measured on the auto-player's squads (E-0039 round 4, `calib.ts`): easy wins about 93%, medium 76%, hard 54% (at round 3's + 1 / + 2: 59% and 15%).
- **Checks:** pass = 15% + 12% a star of the skill (0 if not held) + 3% a skill level over half the quest level + 1% an attribute point over 10, clamped 5–95%: a 3★ specialist at the quest level about 60–75%, 1★ trained about 40%, a fighter's untrained 2★ skill 20–35%, no skill 5–10% (E-0039 round 4, ruling a; round 5: at 5% a level over ¾ a fighter's held skill read 5% at quest Lv 10). The check-skill deal leads with the 3 skills the board's squad passes best; each check takes one of them 70% of the time, else a random one; a check fails the quest only if that squad passes it 30% or more (round 5: about 3 in 4 checks asked a skill nobody in the squad held). A failed check's cut comes off the banked gold first.
- **Wipe:** keeps what was banked, like a Retreat (E-0039 round 4, ruling c; was 20% of the gold).
- **Quest star:** 1★; the War Room's effectiveness adds odds of 2★ and 3★ (each tier step about +15% for a star).

**Unknown value** R(★, L) = 20 gold × 1.6 a half star above 1★ × (1 + 0.15 × (L − 1)):

| Level | 1★ | 1½★ | 2★ | 2½★ | 3★ | 3½★ | 4★ | 4½★ | 5★ |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 20 | 32 | 51 | 82 | 131 | 210 | 336 | 537 | 859 |
| 10 | 47 | 75 | 120 | 193 | 308 | 493 | 789 | 1,262 | 2,019 |
| 20 | 77 | 123 | 197 | 315 | 505 | 807 | 1,292 | 2,067 | 3,307 |

- **Sell floor:** an Unknown sells at R of its floor star; a revealed relic or material at R of its star and level; a captive (Unknown or revealed) at R, × (1 + 0.15 × (captive level − 1)) once revealed (E-0039 round 3: at 1.5 × R an early captive sold for about four quests' gold).
- **Market:** buys at 2 × value, Unknowns and goods alike (a T1 unit 20 gold, a T4 unit 160); about 7 wares a week plus one plain 1★ recruit Stranger, and always every tier-1 good (wood first), the build materials up to its tier and, from Market T2, the goods of the built need buildings' items up to its tier, in bundles of 5 / 8 / 12 / 16 units by Market tier (E-0039 round 4, ruling e; round 5: gold buys Morale without a production chain). About 30% of the wares are 5-unit goods bundles, three in four of them a good the base uses or builds with (its served goods and the build materials up to its next tier step); quest goods drops lean the same way (E-0039 round 2: gold piled while the base waited on wood, and the Market showed a given good about once in 30 weeks).

### Foes by quest level (D-0297, D-0315)

Bare merc at level L (CON 10): HP 100 × 1.2^(L−1); base damage 10 × 1.2^(L−1) a second per 100%/s of ability. The foe table scales with g(L) = 1.2^(L−1) × lead(L) × 1.1^(quest star − 1), with **lead(L) = 1 + 0.02 × (L − 3)** past Lv 3: the foes run ahead of skill alone, 14% at Lv 10, 30% at Lv 18, for gear, Morale and the answers (10–40%) to close.

| Quest level | 1 | 3 | 5 | 8 | 10 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| lead(L) | 1.00 | 1.00 | 1.04 | 1.10 | 1.14 | 1.18 | 1.22 | 1.26 | 1.30 | 1.34 |
| Foe HP per squad member, a fight | 500 | 720 | 1,078 | 1,971 | 2,941 | 4,384 | 6,527 | 9,706 | 14,421 | 21,405 |
| Foe damage/s per squad member | 0.6 | 0.9 | 1.3 | 2.4 | 3.5 | 5.3 | 7.8 | 11.6 | 17.3 | 25.7 |

A fight's foes share the totals (2–4 foes; Swarm 5, Single target 1); a boss takes two shares. Each foe hits on a 3-second timer (boss 4 s): hit = its share of damage/s × timer. Aim: a fight lasts about 35 s and a medium quest costs a typical squad about a third of its HP before answers. The bench tunes this table first.

**The estimate** (the board's odds and the auto-player's) is calibrated against the sim (E-0039 round 4, `calib.ts` on real auto-player squads, about 22,000 fights), `P.fight.estimateCal` = [fight length, foe damage a second], sim ÷ the raw estimate: by squad size 1 / 2 / 3: [1.18, 0.85] / [1.22, 0.80] / [1.16, 0.64]; then × each battle mod: Swarm [1, 1.09], Single target [0.93, 1.29], Evasive [1.06, 1.17], Thorns [0.97, 1.26], Regenerating [1.09, 0.89]. Win chance = 1 / (1 + (ratio ÷ 1.5)^−3); a quest carries 1.3 × each fight's HP loss to the next. Refit with `calib.ts` whenever the foes, abilities or mods change.

### Tickets, gear, forge (D-0289, D-0300, D-0304)

- **Inn:** 1 recruit Stranger per staffed week. Floor-star row = 1 + Inn tier step count + running Inn toggles (v4's rows, % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★): I 90/8/2 · II 82/12/5/1 · III 74/15/7/3/1 · IV 66/17/9/5/2/1 · V 58/19/11/6/4/1.5/0.5 · VI 50/21/13/8/5/2/1 · VII 43/22/14/10/6/3.5/1.5. Never a 5★ floor.
- **Pull ladder** stop chances: as quests.md (v4).
- **Gear mod:** +0.6 skill levels a star (+3 at 5★); mod counts as quests.md; forge outcomes 70 / 20 / 5 / 5%.
- **Forge cost** = 30 gold × (1 + 0.15 × (L − 1)) × 1.3^(★ − 1): 30 at L1 1★, 119 at L10 3★, 330 at L20 5★.

### Injuries, healing, captives (D-0299, D-0305)

- **Healing:** one injury needs 2 + the merc's level WP. A Patient heals 0.4 of an injury a week with no Doctor (round 5, was 0.2); the Doctor adds 2.5 × the Infirmary's output, split by the Patients (max 2); the Infirmary's mods (tiers, effectiveness, toggles) scale both (E-0039 round 4, ruling d: at 1 × output, 1.7–2.8 WP a week against 9–12 an injury). A Lv 10 fighter's injury heals in about 1–2 weeks with a Lv 5–10 Doctor, about 2–3 with none.
- **Captives:** no wage; their only upkeep is the dread baskets (4Q); Terror needs the Morale table. Captive Unknowns are 20% of Unknown drops.

### Starting state (D-0309)

60 gold and 6 WP of wood: the Library (2 WP + 25 g) in week 1 plus about 4 weeks of wages (3 Lv 1 mercs at 2 gold). The opening Prestige (the 5 starting buildings at 3 each, 15) covers the Mess Hall research (4) and the first Prestige research (5).

## 4. The rough path (a sketch, never a target; D-0321 principle 2)

A sensible player, walked with `walk.mjs` (iteration 17): one quest a week (hard every third week, easy while a goer has 2 injuries); a goal list per tier (rooms, then Prestige buildings, the relic-slot node and Market at tier 2, Prestige tiers and toggles, need buildings and items with the production they need, captives from tier 2, quest buildings); a worker pulled for a material chain; one Prestige building per 5 workers; idle gold staffs the Trader, buys up to 4 relics a week and buys missing goods at the Market. Combat is not simmed: win odds 92 / 78 / 55% by difficulty.

**Weeks 1–10 (seed 1).** Mo = Morale (needed for the next level); Pr = Prestige held / in use.

| Wk | Mercs / rooms | Top Lv | Mo | Pr | Gold | Progress |
|---|---|---|---|---|---|---|
| 1 | 4/4 | 1 | −2 (0) | 10/9 | 32 | Library; Mess Hall researched and built; Garden researched; recruit |
| 2 | 4/6 | 3 | 1.3 (1) | 28/14 | 110 | first level-ups (Food served); 2 rooms |
| 3 | 5/6 | 4 | 1.3 (1.5) | 32/14 | 119 | Garden built; recruit |
| 4 | 6/6 | 4 | 1.3 | 54/14 | 153 | recruits; the Garden's Gardener lifts Prestige |
| 5 | 6/6 | 4 | 1.3 | 58/44 | 161 | Infirmary built (a goer has 2 injuries); Tavern, Bathhouse researched; level-ups |
| 6 | 6/6 | 5 | 1.9 (2) | 60/44 | 212 | Doctor staffed: Medicine's service adds Morale; 5 level-ups |
| 7 | 6/6 | 5 | 2.0 | 62/44 | 226 | a recruit replaces a Lv 1–3 junk merc |
| 8 | 6/6 | 5 | 2.0 | 62/44 | 270 | level-ups |
| 9 | 6/6 | 5 | 2.0 | 62/44 | 304 | recruit; level-up |
| 10 | 6/7 | 6 | 2.0 (3) | 66/50 | 132 | Dormitory T2, a room; 4 level-ups |

**Coarse, the median of 12 seeds.** Need tier = the highest need-item tier served.

| Wk | Mercs | Captives | Top / mean Lv | Morale | Prestige held / in use | Gold | Stock (WP) | Supply / demand (WP/wk) | Need tier | Buildings |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 8 | 0 | 6 / 4.8 | 2.4 | 89 / 76 | 585 | 4 | 2.7 / 2.4 | 1 | 11 |
| 30 | 10 | 2 | 9 / 6.0 | 6.2 | 178 / 119 | 1,877 | 9 | 4.8 / 4.6 | 1 | 15 |
| 60 | 10 | 5 | 11 / 8.4 | 21 | 337 / 261 | 4,220 | 16 | 13.5 / 13.4 | 2 | 19 |
| 90 | 14 | 6 | 13 / 9.3 | 32 | 483 / 422 | 8,675 | 27 | 17.8 / 20.8 | 2 | 22 |
| 120 | 14 | 6 | 14 / 10.4 | 45 | 704 / 609 | 1,246 | 30 | 30 / 25 | 3 | 24 |
| 150 | 14 | 9 | 15 / 11.9 | 65 | 780 / 751 | 1,477 | 129 | 40 / 30 | 3 | 26 |
| 180 | 15 | 9 | 16 / 12.2 | 75 | 850 / 848 | 2,321 | 536 | 51 / 33 | 3 | 27 |
| 240 | 18 | 9 | 18 / 13.4 | 97 | 1,029 / 910 | 1,809 | 1,870 | 63 / 41 | 3 | 28 |

**Checks over 12 seeds:** 0–3 no-progress weeks a seed, never 2 in a row; longest big drought 2–11 weeks (median 4); big events per 30 weeks 118 → 131 → 113 → 121 → 93 → 70 → 64 → 38 (slows, never stops). The top merc reaches Lv 9 in weeks 20–39, Lv 14 in weeks 107–174, Lv 18 in weeks 190–226 (7 seeds; the rest end at 15–17). In step: Morale-walled mercs 19% on average; the wanted purchase waits on goods in 47% of blocked weeks, Prestige 29%, gold 23%.

**By phase.**
- **Weeks 1–10:** the Library, Mess Hall and Garden in week 1–3 carry the opening; Morale (1.3–2) caps levels at 4–6 while 6 mercs staff only 2–3 need buildings; recruits and rooms fill the weeks.
- **Weeks 10–30:** Dormitory T2 and a second Prestige building; tier-2 Food and Drink items lift Lv 9 by week 30.
- **Weeks 30–90:** captives arrive and staff the need buildings; Lv 10–13 wait on tier-2 breadth; gold rises (median peak about 10k, up to 26k) before tier-3 costs absorb it.
- **Weeks 90–180:** tier 3 opens; growth slows to about 1 level in 30 weeks for the top merc.
- **Weeks 180–240:** Lv 17–18; the first tier-4 items wait on Prestige and gold (median need tier still 3 at week 240); goods pile.

**Risks the walk found** (for the bench): manpower, not goods, is the wall (one worker per need building and per Prestige building; rooms and captive cells gate growth); Prestige is a held level, so every non-Prestige buy is net negative and an early wrong buy can lock the opening until Disable; gold peaks mid-game (median about 10k) and goods pile late (about 1.9k WP) because tier 4 runs late; Prestige dips when its workers quest; a run whose two fighters are injured lives on easy quests until the Infirmary stands.
