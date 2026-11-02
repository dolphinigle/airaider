---
id: E-0039
title: v5 balance in code: bench tuning and text playtests
date: 2026-11-02
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does v5 meet D-0321 in play: progress every week, next goal in reach, XP, Morale and Prestige in step, currencies used, and does it feel good and hard to play?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0323 stage 5. The paper walk (E-0038) set starting numbers; the first bench (12 seeds, 120 weeks) shows Morale walling most mercs, tier-3 materials stalling, Prestige fragile and gold piling mid-game. Tune params on the bench's progress metrics and judge feel by playing the text UI; iterate (D-0321 principles 11-12).

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

### Round 1 (balance tuner, D-0323 stage 5)

Bench: `npm run -s cli -- bench --seeds 8 --weeks 240`, offline, before and after.

**What the bench showed, and why (read in the code paths):**
- **Hands, not goods, walled Morale.** Every need building takes one worker with a specific skill; 6 rooms at tier 1 and 10 at tier 2 left the base 6 mercs for 30–60 weeks. The bot staffed servers with nothing to serve (a Tavern with no water), never bought rooms past 6 mercs, and researched Captive Quarters only after a need reached tier 2.
- **Three tier-1 needs could not start:** water, flax and herbs are yield upgrades that cost a seed of the good, and the seed came only from a Market goods ware (about once in 30 weeks for a given good). balance.md already said "Market price if not in stock"; the engine refused.
- **Quests stopped late:** the board's level came from merc levels, which home work raises, while battle skills rose 4 XP a fight; fighters ran about 5 levels behind their quests, the easy quest fell under 20% and the bot skipped (12% of weeks, 236 of 1920; later runs saw debt spirals).
- **Prestige swung 50–130 a week:** goers kept their Prestige Jobs (their slots idle), and the bot's "is this Prestige building needed" test flipped each week; a Prestige-walled goal pushed more Prestige research while built Prestige buildings stood unstaffed.
- **Tier-3 materials stalled** because planks and stone open at the maker's tier 2 and the bot never pushed that tier step; nobody forged.

**What changed:**
- Rules: a short seed is paid at the Market price (base/rules.ts; base.md Open details); the board's level is the strongest squad's fighting level, best battle skill per merc (quest/board.ts; quests.md Open details); wages rise 5% a level (roster wage, `P.roster.wagePerLevel`).
- Params: rooms 4/8/12/16/20, cells 2/4/8/12/16; service × 0.4 (was ÷ 4); Prestige 3 a building, a Prestige building 10 × tier + 20 × ΣW ÷ slots (was 2; 8 and 12); battle-skill XP 10 a fight (was 4); wage +5% a level.
- Auto-player: the squad is the best estimated combination of the top 6 fighters (Weak/Resist, mods), less a little for a goer who alone works a Job; goers take no slot; a need server only where something can be served (the Doctor always, while anyone is injured); Prestige buildings staffed by one stable test with the margin; Inn at the top while fit fighters are short of a squad, a fighter recruit worth more then; rooms bought while Jobs wait for hands; Captive Quarters when the rooms are full; need-building tier steps once staffed; yields of goods served now; the goods wall pushes a maker's tier step when the yield waits on it, and the input maker only while its input runs low; Needs access unticks a short good for the mercs it helps least; Prestige margin 3% (was 8%).

**Before:** pass lines `no 3 no-progress weeks in a row: NO · under 1 in 10 without progress: yes · no big drought over 8: NO · gap<4 in 80%: NO`. Morale-walled 59–80% of mercs a seed; walls Prestige 36–86% / goods 10–61%; big droughts 8–59; no quest 12%.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse gold goldIn wages stockWP usedWP bldg upgr resch relics gear gap
 10     5    0     4    2.4  1.2    1.2  3.7      1       1     49    18   47     27    17    18.4    0.8    8    4     9      0    0 3.4
 30     6    0     6    4.5  1.3    1.5  4.5      3       1     78    65  435     31    28    45.3    0.9   11   14    12      0    0 0.8
 60     6    0     7    5.8  1.5    1.9  5.1      5       0    117   108 1433     63    35      83    0.9   13   22    13      0    0 1.7
120    10    0     9    6.7  1.6    1.6  4.8      7       0    151   165 3401     90    59   195.7    1.6   16   32    16      6    0  99
180    10    0     9    8.7  1.7    6.3    9      8       0    215   198 6513    191    78   402.8    2.9   19   42    20     15    0  99
240    10    3     9      9  1.7    4.8  8.2     10       0    327   211 9602    219    78   690.6    2.2   23   61    23     31    0  99
```
**After:** pass lines `no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: NO · gap<4 in 80%: NO`. Morale-walled 27–39% a seed (the 10–40% band); walls Prestige 22–59% / gold 0–26% / goods 15–76%; big droughts 2–13 (5 of 8 seeds ≤ 8); no quest 1%; big events per 30 weeks stay above 5 to week 240 on every seed.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse  gold goldIn wages stockWP usedWP bldg upgr resch relics gear gap
 10     5    0     5    2.6  1.2    1.7  4.6      1       1     63    28   102     66    19    17.3    0.8    9    5    10      0    0 4.4
 30     8    1     8    5.6  1.3    4.2  7.8      1       5    131   119   778    189    53    76.6    2.3   15   23    16      0    0 1.2
 60     8    4    10    7.1  1.5     11  9.1      2       5    233   227  1755    170    80   154.8    5.9   20   47    21      4    0  99
120    12    4    11    9.4  1.6   14.5   10      3       3    361   350  2805    208   135   546.7     10   23   81    23     16    0   6
180    12    4    12   10.3  1.6   19.3   11      4       2    388   384  7013    304   153   757.5   14.9   23   92    23     27    0  32
240    12    4    12   10.1  1.9   21.4   11      8       4    429   432 17065    321   164   983.3   18.7   24  105    24     34    4  99
```
**Still off:** gold piles again from week ~150 on most seeds (7k–27k at week 240): its sinks (Market Unknowns, forging) wait on specific skills (a Trader's Negotiation, a Smith's Smithing) and Smithy goods; goods walls 65–76% on 3 seeds (wood: three laborers make ~2 wood a week while hot baths, planks and every tier-2 cost draw it); the gap metric is under 4 weeks only 23–42% of weeks (Prestige rises in steps, so its 4-week income is often 0); hard quests win 52% though picked at an estimated 60%+ (the estimate is optimistic on long runs); the bench runs at 12 s per 100 weeks (was 6).


### Playtest round 1 (playtester, seed 101, 25 weeks by hand in the text UI)

Played as a player who wants to win: base plan, quests and squads by odds, Weak/Resist and mods, retreats, recruits kept or passed, dismissals for better stars, research, Market. Save: `v5/saves/play1.json` (week 25). At week 25: 8 mercs (top Lv 9 and 8, the home six Lv 1–5), Morale ~5 (supports Lv 9), Prestige 83 held / 51 in use, gold 979, 11 buildings, Dormitory T2.

**Notes as played.** Wk 1–4: Library → Mess Hall; one fighter takes the hard quest and retreats after the safe fights; a single level-up turned a hard quest from 5% to 94%. Wk 5: a captive Stranger sold for 111 g (four quests' gold); a Lv 1 Zoo Keeper lifted Prestige 22 → 58 in one week. Wk 6–10: wood is the wall (rooms, slots, every T2 node); gold flat at ~110 (wages ≈ quest pay). Wk 11: squad size 2 more than doubled quest gold (40 → 100–200); moving the Scribe and Keeper to wood dropped Prestige 90 → 32 with End week projecting 91; the newest entry (a ◆1 Laborer slot) went to 0% and took the whole Work Yard to 0% (fixed the projection; disabling an unused research cleared it). Wk 12–25: easy and medium quests at 100% every week; checks fail at 5–14% almost every time (passed ~4 of ~40); gold climbs 136 → 979 with nothing to spend it on but Market Unknowns (bought at 2×, sell at about half); Food and Drink each went unserved once when a single slot idled (shared shortfall, −1.6 Morale); home mercs XP-walled (10 XP a week, 48–92 to level) while Morale already supported Lv 8–9; the top fighter now faces Lv 10 at Morale 12 (needs tier-2 goods, i.e. more wood).

**Best:** the recruit gacha: dismissing ★ workers for Ash ★★★, Vane ★★★½ (Cooking and Lightning ★★★★★) and Kael ★★★½ (Lore ★★★★★); per-node odds with Retreat mid-run; Bathhouse and Tavern each lifting every merc's Morale cap by 1–2 levels.
**Worst:** the silent Prestige crash in week 11; 979 gold waiting on 1–2 wood a week; checks as a flat tax; the board's choice reduced to "which 100% quest pays more".

**Judged by D-0321.** Progress every week: yes (every week had a level-up, Unknown, hire or Morale rise; big events most weeks). Next goal in reach: the goal was always clear (wood), but it was the same goal for 15 weeks. XP, Morale and Prestige together: no: Morale ran ahead of home XP; Prestige came in ±30 lumps from single workers; goods (wood) was the lone wall. Real decisions: early yes (who goes, retreat, which Job), late thin. Hard in a good way: no; easy/medium are free wins from week 2, hard swings 0% ↔ 95% on one level. Currency piled: gold from week ~15 (principle 7 broken); Prestige free 20–30 most weeks.

**Text UI as an agent tool.** Complete enough to play every screen. Problems: a fight printed ~150 lines (fixed); choice ids are list positions (`a<n>`, `m<n>`, `rs<n>`, `as<n>`) that shift after a hire, dismissal or research, so chaining ids from an earlier screen picked the wrong merc or research twice (not fixed: stable per-unit and per-node ids would cure it); the board shows check odds only for the planned quest; Stock shows last week's flows, and the shortage warning ignores this week's production; Unknowns can't be opened from the board without first making a plan; `show <screen>` works only from the base grid; lowest-stock-first split the Work Yard between wood and water and starved wood.

**Fixed (engine and screens, tests 186 → 187):** (1) next week's Prestige projection (End week label, Research, relic-move dims) read last week's output, so moving a Prestige worker showed no dim: it now counts Prestige buildings from the Jobs as they stand, less the squad (`base/week.ts` `projectedPrestigeOutput`, `projectDims`; test P24); (2) the CLI crashed with EPIPE when piped to `head` (now exits quietly); (3) fights print who falls and the result, `--fights full` every hit; (4) the report said "→ nothing" for service, Prestige and Inn Jobs (now "serves Food", "Prestige 43", "recruits"); (5) the Dormitory hid the next room when short (now "next room: ◆5 · 4 WP of wood · 80 g · short of wood"); (6) Needs scores now add up to Morale (traits, relic/Food penalty); (7) Unknowns and Reward say why a met Stranger can't be hired (no room / no cell) and list who waits; materials note the Smithy.

**For the next tuner (ranked):** 1. Goods, wood above all, is the lone wall and gold the pile: let gold buy basic goods (the Market always stocks T1 goods such as wood, water, vegetables at its markup) or lift raw-gatherer output, so gold has a use and rooms, slots and T2 come within reach. 2. Checks: odds against the quest level make trained home skills (L3–6) fail at 5–14% against Lv 6–9 quests; scale the check level below the quest level (or the per-level term) so a chosen check-taker passes about half the time and taking one is a real trade against fight odds. 3. Prestige lumps: one Lv 1 worker is +30 (twice a building's base); smooth the worker term, and consider (a designer reading) letting a dimmed entry scale only what it unlocked instead of the whole building. 4. Home XP: 10 a week flat lags Morale by 4–5 levels by week 17; scale work XP with the Job's WP or the merc's level. 5. Difficulty: easy and medium won 100% every week from week 2 and the step to squad 2 doubled pay; quests should stay set against the squad so the board is a choice (hard = good). Also: a captive sells for ~4 early quests' gold.

**Verdict (round 1):** the week loop plays end to end and every week moves something, but from week ~10 it is a wood-starved base on a growing gold pile, with free-win quests and checks that always fail: progress is real, the decisions thin out, and it is not yet hard in a good way.

### Round 2 (balance tuner, D-0323 stage 5)

Bench: `npm run -s cli -- bench --seeds 8 --weeks 240`, offline. "Before" is the code as round 1 and playtest 1 left it (the same numbers as round 1's "after").

**What the bench showed, and why (traced in the code paths, seeds 2, 4, 5, 6, 8):**
- **Wood was the lone wall and gold had no way into it.** T1/T2 costs are all wood, T3 planks or stone; 1–3 laborers made 1–4 wood a week. The Market (D-0308: gold buys bulk there) dealt its goods wares from every good of the tier, so wood showed about once in 30 weeks; quest goods drops were as random, so the stock piled useless goods (vegetables 350, woodenware 190) while T3 tier steps waited 50–99 weeks. The bot never staffed the Trader for goods.
- **Checks failed the quest:** 309 of 1,235 medium quests ended on a failed check (25%): fighters, at the full quest level, passed 5–15%.
- **Hands, again:** 23 buildings for 13 units by week 100; the bot built new buildings while built ones stood empty, scored Captive Quarters' tier at 35 (captives stuck at 4) and rooms below the need tiers.
- **Need items in stock went unbought** (games, coal, planks, water piled while their item toggles scored 62 behind tier steps at 80).
- **Prestige deadlocks:** with Prestige held just above in use, the Prestige-earning buys (a third Prestige building's research, a Library tier step) were themselves short of the 3% margin, and saving for the goal held them back too: seed 5 waited 96 weeks on one research, seed 6 110.
- After the goods fixes, gold became the wall (60–86%): goods-cheap costs with more gold, wages at +5% a level and 16+ mercs.

**What changed:**
- Rules (Claude's readings, quests.md Open details): the Market's goods wares are ~30% of the stall and three in four a good the base uses or builds with (`ownGoods` in base/rules.ts: last week's used goods and the build materials up to the next tier step); quest goods drops lean the same way; a check is set at half the quest level (`P.quest.checkLevelShare`); medium quests at the squad's level + 1 (was + 0).
- Params: build/upgrade goods from T2 up 0.6–0.75 × (T2 step 6 → 4 WP, T3 25 → 15, T4 80 → 48; gold unchanged); home XP 10 × (1 + 0.05(L − 1)); wages +3% a level (was 5%); quest budget +5% a level (was 4%), medium ×4 (was 3.5).
- Auto-player: the Trader is staffed when gold piles and the goal lacks goods, and buys the goal's materials (and, with spare gold, build materials up to 20 units); the squad may take a check-taker and weighs each check (its odds × ±10%, or the whole quest); rooms, cells and housing tier steps are top buys while wanted Jobs wait for hands with nobody in a low slot, and only while they cost under 5 weeks of wages; need items whose goods sit in stock score above tier steps; Prestige-earning buys may spend the margin and are never held back by saving; caches for the per-state reads (the bench ran at 30 s per 100 weeks mid-round).

**Before:** pass lines `no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: NO · gap<4 in 80%: NO`. Walls Prestige 22–59% / gold 0–26% / goods 15–76%; gap<4 23–42%; big droughts 2–13; Morale-walled 27–39%, longest 61–136 wk; gold pile up to 33 wk, stock pile 97–228 wk; quests easy 91% / medium 72% (309 failed checks) / hard 52%.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse  gold goldIn wages stockWP usedWP bldg upgr resch relics gear gap
 10     5    0     5    2.6  1.2    1.7  4.6      1       1     63    28   102     66    19    17.3    0.8    9    5    10      0    0 4.4
 30     8    1     8    5.6  1.3    4.2  7.8      1       5    131   119   778    189    53    76.6    2.3   15   23    16      0    0 1.2
 60     8    4    10    7.1  1.5     11  9.1      2       5    233   227  1755    170    80   154.8    5.9   20   47    21      4    0  99
120    12    4    11    9.4  1.6   14.5   10      3       3    361   350  2805    208   135   546.7     10   23   81    23     16    0   6
180    12    4    12   10.3  1.6   19.3   11      4       2    388   384  7013    304   153   757.5   14.9   23   92    23     27    0  32
240    12    4    12   10.1  1.9   21.4   11      8       4    429   432 17065    321   164   983.3   18.7   24  105    24     34    4  99
```
**After:** pass lines `no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: yes · gap<4 in 80%: NO`. Walls Prestige 20–45% / gold 10–59% / goods 15–47% (no lone wall over 60% on any seed); gap<4 47–59%; big droughts 2–3; Morale-walled 19–38% (inside 10–40% on every seed), longest 60–150 wk; gold pile 0–5 wk, stock pile 7–46 wk; quests easy 94% / medium 87% (21 failed checks) / hard 74%, picked 55 / 37 / 8%; deaths 0–5 a seed.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse gold goldIn wages stockWP usedWP bldg upgr resch relics gear gap
 10     6    0     5    2.7  1.3    1.7  4.7      1       2     74    40  132     96    23    15.1    1.1   10    6    11      0    0 2.1
 30     9    2     8    5.2  1.6    5.4  8.6      0       6    156   132  219    113    56    42.3    1.4   16   22    17      2    0 1.2
 60    12    5     9    7.3  1.6   11.6  9.5      0       8    313   229  313    191    91   141.3    6.2   20   43    21      8    0 1.2
120    15    8    12    9.1  1.9   21.4   11      3       6    778   684  508    371   146   283.6   22.1   29  134    29     22  4.5 1.3
180    16   12    13   11.4  1.9   31.4   12      9       5    990   959  622    375   185   337.5   28.5   31  177    31     35  6.5 6.9
240    16   12    14   12.8  1.9     34 12.4     10       2   1254  1196 2032    419   213     456   31.2   31  217    31     46  7.5  99
```
**Still off:** gap < 4 weeks holds in about half the weeks, not 80%: late goals are T4 steps and rooms whose price grows 25% a copy, so the gap lengthens as growth slows (principle 5 and this sketch line pull apart; the line may want "in 80% of weeks up to week 120"); single mercs stay Morale-walled 60–150 weeks at Lv 10–12 (the T2→T3 need items, which need production chains and hands); gold climbs again after week 200 (2k median, 4–5 weeks of pile at most); easy quests are still near-sure (94%) and hard ones won 74% when picked; the bench runs at 25 s per 100 weeks (was 12: bigger rosters and a busier bot).

### Playtest round 2 (playtester, seed 102, 25 weeks by hand in the text UI)

Played after the round 2 tuning, as a player who wants to win: node-by-node runs after an early wipe, squads by Weak/Resist and check odds, keep / pass / sell on every Stranger, relics by slot wants, research, three forges. Save: `v5/saves/play2.json` (week 26 board). At week 25: 10 mercs (one fighter Lv 9, the rest Lv 5–6), 2 captives Lv 2, gold 455, Prestige 173 held / 117 in use, 14 buildings (Dormitory and Mess Hall T2, Smithy), 6 relics placed, 3 kits forged.

**Notes as played.** Wk 1–4: Library, then a Mess Hall with no farmer cost −2 Food Morale; once fed, Food alone lifted every cap from Lv 1 to Lv 4. Squad size 1 for 8 weeks: one fighter (Ember) took every quest at 96–100% and 5× the home mercs' XP (64 vs 10 a week): Lv 5 by week 5, the rest Lv 1–2. Selling outpaid questing: a captive 89 g and a relic 131 g against quests of 24–72 g. Wk 6–10: Prestige walled (free 1–6) until one Lv 2 Gardener added +35 in a week; from then on Prestige was free 30–58 and never mattered again. Wk 9: squad 2 tripled quest gold (47 to 134–209). Wk 13–17: four medium quests in a row failed on a "fails the quest" check (36%, 27%, 21%, 57%) and a hard quest at an estimated 87% wiped (its 8 stone and 2 iron lost). Gold sat at 22–47 for four weeks while wages rose 37 to 51. This was the tensest and best stretch. Wk 15–25: hard quests stood at 0–4% on most boards, since Regenerating, Evasive, single targets and Construct's Physical resist counter a lone Physical fighter. The board's real choice was easy or medium. Wk 21: the Smithy (400 g + 12 WP planks/stone) after 9 weeks of saving; each forge after it was a small, satisfying upgrade (57–74 g). Wk 22–25: the fighter's XP stood full (349/228), but Lv 10 needs Morale 12 at 7.8. That means tier-2 goods: Mess Hall T2 150 g, then Woodenware 60 g and wood that the hot bath keeps eating. Wood was short again in weeks 23–25. Wk 25: a ★★★ captive sold for 374 g, about two medium quests.

**Best:** the ★★★ captive sale; the Garden breaking the Prestige wall; the four-week gold drought after failed checks (I changed how I played: node by node, sure quests); the first forge; End week's Prestige projection showing that each squad pick idles a Job.
**Worst:** checks barely care who takes them. Roguery ★★★★ passed at 36% against 31% for a fighter without it, because the odds read the trained level only. Roguery, Animal Handling and Negotiation have no Job, so they stay at L1 forever, and "fails the quest" becomes a coin flip nobody can improve. Also: a wipe loses every banked good; one merc is the whole army for 8 weeks; Morale steps 5 → 12 from Lv 9 to 10.

**Judged by D-0321.** Progress every week: yes, every week had a level-up, Stranger, relic, build, forge or research. Next goal in reach: mostly; the clear goals (Garden, Smithy, Mess Hall T2) took 1–9 weeks, but the Smithy's 400 g and planks showed only after its ◆4 research. XP, Morale and Prestige together: no. Prestige went from wall to pile in one week; home XP (10–12 a week) trailed Morale (all capped at Lv 9, home mercs Lv 5–6); the quester's XP ran past Morale at the Lv 10 cliff. Real decisions: yes at the base (every squad pick idles a Job, and Jobs compete for 10 hands); thin on the board (hard out of reach, checks a coin flip). Hard in a good way: weeks 13–17 yes, by RNG more than by choice; otherwise easy and medium fights were near-sure. Piles: Prestige from week 11; vegetables 28 and woodenware 7.6 unused; gold only at the end, from the captive sale.

**Text UI as an agent tool.** Compact, and every screen is playable. Problems: ids are still positional (`as`, `un`, `pass`, `x`); a chained `as2 un1 un1` moved the wrong merc twice. The Job board lists only empty slots, so a new recruit looked Jobless; the building card lists everyone. Assign lines show the level without stars (D-0320), so Orla's Nature ★★★ is invisible when picking a Gardener. Check odds show only for the planned squad, so finding the best check-taker means adding and removing mercs one at a time. "Morale 1.4 (supports Lv 4, was 1)" reads as if Morale was 1. Inn Strangers leave at week end without warning, while quest Strangers wait. Fixed below: duplicate names, captive lines saying Morale, an unbuildable Build with no reason, the yield seed's hidden 60 g, research without its build cost, and the blank Garden card.

**Fixed (screens and engine; tests 187 → 190, `test/playtest.test.ts`):** (1) fallback names skip a name already held in the fort, among captives or met Strangers: two "Jory Northway" and two "Gale Ashford" met within 20 weeks (`text/index.ts` `fallbackName`); (2) `costText(c, s)` adds the materials held when short and the seed's gold at the Market price: a 15 g water yield took 75 g (`base/rules.ts`; building cards, + Build, rooms, upgrade choices); (3) + Build says what each build is short of; (4) a research choice names its build's cost and Job ("Research Smithy (Production, ◆4; then build 12 WP of planks/stone · 400 g; Job Smith (Smithing))"); (5) a Prestige building's card says what it does (its data text is empty); (6) a captive's line shows Terror, not Morale.

**For the next tuner (ranked):** 1. Checks: let the skill's stars count, and give check skills a way to grow (odds from star and level, or the check level set against the skill's star cap), so picking the specialist is a real choice and "fails the quest" can be planned around. 2. Morale forLevel 5 → 12 from Lv 9 to 10 is a cliff in front of the top fighter for weeks; smooth it (for example 5, 7, 9.5, 12) or let T1 effectiveness and relics reach the first step. 3. Prestige: one Prestige worker (Library 33–42, Garden 35–62 a week) dwarfs every Prestige cost (◆1–19), so Prestige is a wall for three weeks and a pile after; scale the worker term down or research and upgrade costs up. 4. Squad 1 for 8 weeks makes one merc the game (5× XP); open squad 2 sooner or share some quest XP with the home mercs, and keep hard quests reachable for a two-fighter squad (0–4% from week 15). 5. Sale prices against quest pay: an early captive is worth 4 quests, a ★★★ captive 2 medium quests. Also: a wipe loses banked goods (rule or bug, for the designer).

**Verdict (round 2):** a real strategy loop where every week moves something and the base decisions bite, but the board is one fighter's job with coin-flip checks, Prestige snaps from wall to pile, and the hard is RNG-tense rather than choice-hard.

### Round 3 (balance tuner, D-0323 stage 5)

Bench: `npm run -s cli -- bench --seeds 8 --weeks 240`, offline. "Before" is the code as round 2 and playtest 2 left it (the same as round 2's "after"). Scratch probes (gap by phase and cause, who is Morale-walled, the base at a given week) ran on seeds 1–4.

**What the bench and the code showed:**
- **The gap line missed by goal choice, not only by price.** Of the weeks with a gap of 4 or more, most had a top goal 15–30 weeks off (T4 tier steps at 1,600 g and 48 WP of iron or clay, T4 builds) while nearer buys were made every week (2–6 big events). The goal list ranked by worth alone.
- **Slot copies bought for nobody:** a seed at week 200 had 13 Workshop and 13 Mine slot copies for 2–3 workers and 5 Smithy copies with no Smith placed, each copy 50% dearer than the last (the slot score and the goods-wall push never asked whether the Job's slots were full).
- **Prestige swung 600 ↔ 1,300 every other week** late on several seeds: each Prestige building's staffing test asked "is held enough without this one?" alone, so all five looked spare at once, went unstaffed together, held crashed below in use, production buildings ran at 0%, and the next week all were staffed again.
- **Production spread thin:** lowest-stock-first with seven ticked goods put one Workshop worker on planks and games every week; clay (every T4 step) came at about 0.1 a week. The bot never touched a checklist.
- **Gold sat while the goal waited on goods:** the Trader was staffed only above 15 weeks of wages (about 3,000 g late).
- **Housing:** T4 Dormitory and Captive Quarters steps waited behind need-building T4 steps (the gold limit on "hands short" applied to tier steps too), so the late game stayed at 16 mercs and 12 captives for 31 buildings.
- Playtest 2 (in play): check skills with no Job never grew (5 XP a check), the Morale step Lv 9 → 10 (5 → 12) was a cliff, squad 1 lasted about 8 weeks, a captive sold for about 4 early quests.
- The bench's goods gap read last week's making only; balance.md §2 says the average over the last 4 weeks (lowest-stock-first makes a given good only some weeks). `--set` split nested arrays and objects at their commas.

**What changed:**
- Params (balance.md updated): Morale for Lv 10–13 8 / 14 / 21 / 31 (was 12 / 18 / 25 / 34; anchors Lv 9 / 14 / 18 / 20 kept); a check's skill XP 20 (was 5); squad 2 from Lv 4, 3 from Lv 10 (was 6 / 12); a captive sells at R (was 1.5 × R).
- Auto-player (`policy.ts`): the goal list subtracts `reachCost` (2) a week a purchase is off, up to 20 (gold at the week's quest pay less wages, Prestige at its recent rise with a floor, goods at what is made); a Job slot copy only while that Job's slots are all taken in the wanted staffing; the Prestige buildings needed to hold up what is in use are counted together, biggest first (`neededPrestige`); `tickAct` unticks goods in good supply (a maker of the goal's goods makes those plus what runs out within 2 weeks), and nothing the goal or the Jobs read looks at the ticks, so it cannot loop; the Trader works once gold covers the goal's gold plus 4 weeks of wages while the goal lacks goods; housing tier steps rank as top buys while Jobs wait for hands, whatever their price.
- Bench: the goods gap averages the last 4 weeks' making; `--set` splits only on top-level commas. Test: the captive sell test reads the multiplier from params.

**Before:** pass lines `no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: yes · gap<4 in 80%: NO`. Gap < 4 weeks 47–59% a seed; walls Prestige 20–45% / gold 10–59% / goods 15–47%; Morale-walled 19–38%, longest 60–150 wk; piles gold 0–5 wk, stock 7–46 wk; quests easy 94% / medium 87% (21 failed checks) / hard 74%, picked 55 / 37 / 8%; 25.5 s per 100 weeks.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse gold goldIn wages stockWP usedWP bldg upgr resch relics gear gap
 10     6    0     5    2.7  1.3    1.7  4.7      1       2     74    40  132     96    23    15.1    1.1   10    6    11      0    0 2.1
 30     9    2     8    5.2  1.6    5.4  8.6      0       6    156   132  219    113    56    42.3    1.4   16   22    17      2    0 1.2
 60    12    5     9    7.3  1.6   11.6  9.5      0       8    313   229  313    191    91   141.3    6.2   20   43    21      8    0 1.2
120    15    8    12    9.1  1.9   21.4   11      3       6    778   684  508    371   146   283.6   22.1   29  134    29     22  4.5 1.3
180    16   12    13   11.4  1.9   31.4   12      9       5    990   959  622    375   185   337.5   28.5   31  177    31     35  6.5 6.9
240    16   12    14   12.8  1.9     34 12.4     10       2   1254  1196 2032    419   213     456   31.2   31  217    31     46  7.5  99
```
**After:** pass lines `no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: yes · gap<4 in 80%: NO`. Gap < 4 weeks 57–69% a seed (seeds 1 and 4, by phase: 73–75% in weeks 1–60, 87–93% in weeks 61–120, 5–53% after); walls Prestige 2–20% / gold 32–75% / goods 22–61% (seed 3 gold 75%, seed 5 goods 61%: over the 60% line); Morale-walled 23–35%, longest 51–131 wk; piles gold 0–5 wk, stock 1–36 wk; big droughts 1–4; 5 of 8 seeds reach 19–20 mercs (Dormitory T4); quests easy 94% / medium 87% (27 failed checks) / hard 68%, picked 64 / 30 / 6%; deaths 0–2 a seed; 25.6 s per 100 weeks.
```
 wk mercs capt topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse gold goldIn wages stockWP usedWP bldg upgr resch relics gear  gap
 10     6    0     5      3  1.2    1.8  4.5      1       1     84    35  314     79    20    15.8    0.9    9    6    11      0    0  2.1
 30     9    3     8    5.3  1.4    5.6  8.8      0       8    182   142  243    199    55    45.3    2.6   16   30    17      2    0  0.9
 60    13    7    11    7.6  1.5   13.4 10.2      1       9    404   330  667    246    96   128.7    9.9   23   65    24      9    0  1.1
120    16    9    13   10.3  1.7   27.9   12      3       8    796   670  502    340   174   261.1   22.1   30  133    30     22  4.5  1.6
180    16   12    14   11.8  1.9   40.6   13      7       4   1055   811  752    408   202   333.3   38.6   31  169    32     28    6  3.5
240    19   12    14   11.9  1.9   36.3   13     13       3   1186  1030  892    487   239   455.4   44.9   33  212    33     33    6   18
```
Tried and dropped: T4 tier steps at 1,200 g (the wall moved from gold to goods, gap unchanged); quest pay +6% a level with Prestige 16 a worker-W (gap 52–64%, early Morale slower).

**Still off:** the gap line holds up to week 120 (about 75–90%) and fails after it: every late goal is a T4 step or build at 1,200–1,600 g plus 36–48 WP of iron or clay, which one Workshop or Smithy hand makes at 1–2 units a week, so late goals sit 6–20 weeks off (principle 5 and this sketch line pull apart, as round 2 found). Gold (seed 3) or goods (seed 5) is the lone wall in over 60% of blocked weeks on two seeds, both from those T4 steps. The top fighters stay Morale-walled 50–130 weeks at Lv 12–14: quest XP outruns a Morale that needs tier-3 production chains and hands. Prestige is rarely the wall now (2–20%) and holds about 10–15% free. Easy quests are still near-sure (94%) and the bot takes them about two weeks in three. Not re-played by hand this round.

### Playtest round 3 (playtester, seed 103, 40 weeks by hand in the text UI)

Played after the round 3 tuning, as a player who wants to win: squads by Weak/Resist and front order, node by node with retreats, keep / pass / dismiss on every Stranger, captives kept as workers, relics to rooms, research, Smithy, Market. Save: `v5/saves/play3.json` (week 40 report). At week 40: 12 mercs (fighters Ashford Lv 10, Lark and Edda Lv 9; home hands Lv 3–7), 4 captives (Lv 2, Terror 0), gold 1,290, Prestige 162 held / 151 in use, 18 buildings (Dormitory, Tavern, Infirmary, Pasture T2), 18 research, Morale 16 (supports Lv 11). Scratch probes (estimate against 300 simulated runs of the same squad, fight by fight) checked the board's odds from week 24 on.

**Notes as played.**
- Wk 1–9: three starters. Edda's Depressive trait held her Morale at −0.6 under the Lv 2 need of 0, so she sat at Lv 1 with XP 168/32 for 9 weeks while questing every week; the ★★ recruit Lark the same at −0.4. The Tavern went up in week 6 and stood idle: its T1 item is water, which needs a Work Yard yield at 15 g plus a 60 g seed (gold 103 → 28). Drink then gave +1.2 Morale and both fighters levelled at once. Wk 7: a 91% hard quest, played with `goall`, wiped on the boss (my error). Wk 8: debt (−4 after 22 g wages), cleared by selling relics; quests paid 0–37 g a week.
- Wk 10–16: squad 2 at week 10 took quest gold from 5 / 24 / 38 to 30 / 78 / 117, then 48 / 131 / 169 by week 12; gold was never short again. Bathhouse and Common Room (week 12) gave +2.9 Morale each merc (cap Lv 7 → 9): from here home hands were XP-walled (Lv 4–6 under a Morale for Lv 9–10). Relic slots in week 16: a room relic adds score ÷ 3 Morale, a building slot +1% output a point, so rooms are the only real use.
- Wk 17–25: the front merc takes every hit, so Lark (front) went down at "94% safe" (2nd injury) and spent 8 weeks as a Patient (two injuries) (1.7–2.1 WP a week against 9 WP an injury). Week 23: a hard quest at 88%, fight 2 "99% safe", wiped Ashford and Edda; three fighters injured at once. Wood was short again (every T2 step and room is 4 WP of wood; 1–3 laborers).
- Wk 26–31: medium quests at 96–100% every week; a check before a retreat is free (a failed check's cut comes off the unclaimed later fights first). Smithy built in week 28, but every material dropped was +0.6 in a non-combat skill (Athletics, Performance, Survival), so I never forged. Milk (Tavern T2) +2.1 Morale.
- Wk 32–40: squad 3 when Ashford reached Lv 10: medium pay 230 → 477, foes ~3,000 HP each, and my third fighter was Lv 2–5. One shortfall of 0.4 vegetables (the Pasture eats them) left Food unserved for everyone: −3.8 Morale for all 12 in one week; the shortage warning had not flagged it. Bandages and salve (Infirmary T2, 5–7 dropped) gave +4.1 Morale each, cap Lv 10 → 11. Ashford reached 3 injuries in week 36 (one more kills) and sat out the last 4 weeks; her healing needs ~13 weeks. Gold climbed 300 → 1,290; the Market offered wood in none of 8 weeks (water 5 for 100 g, stone, herbs, Unknowns).

**Best:** the early Morale squeeze (two fighters stuck until the Tavern, then levelling together); squad 2 turning a broke base into a working one; keeping captives as laborers; Bandages + salve from drops lifting everyone a level; picking the front merc and retreating node by node.
**Worst:** "99% safe" fights that wipe or down the front (the estimate, below); three fighters injured by week 23 and an 8–13 week heal each; the board as "the medium at 100%" for 23 of the last 28 weeks (hard 4 times: one wipe, three retreats before the boss); checks failing ~75% whatever the stars; 1,290 gold with nothing to buy while every build waits on 4 wood.

**Judged by D-0321.** Progress every week: yes, every week had a level-up, hire, build, research, relic or Unknown. Next goal in reach: early yes (Tavern, Garden, rooms); late the goal was clear but slow (one wood purchase a week), and Morale steps (+2 to +4 a building item) made the next level arrive in lumps. XP, Morale and Prestige together: no. Morale walled the fighters for weeks 1–9, then ran ahead of home XP for the rest (home hands Lv 3–7 with Morale for Lv 10–11); Prestige was free 10–30 throughout and never the wall after week 8. Real decisions: yes at the base (who works what, captives, dismiss for a better Stranger, which need building), and in the squad's front order; thin on the board (medium every week). Hard in a good way: early yes (debt, Morale squeeze); late the hurt came from wrong odds, not from my choices. Piles: gold from week ~26 (principle 7 broken); Prestige 10–20 free.

**Text UI as an agent tool.** Complete and playable for 40 weeks; screens compact except the Dormitory once relics pile (12 rooms × 9 relics = 111 choices) and building cards (every unit listed for each Job). Choice ids were positional (`as`, `un`, `rs`, `bd`): a chained `as9 as3` moved the wrong merc in week 2, the third playtest in a row to hit it (fixed). Missing: the check odds on the run (fight odds were shown; fixed); who holds the front (fixed in the plan line; no way to reorder mid-run); the board's default-squad odds include a merc resting as a Patient; `show <screen>` also moves the save to that screen; three Larks, three Yaras and two Ash in one roster (the round 2 fix stops full-name repeats only).

**The estimate (measured).** In 694 two-merc fights the board rates 90%+ (five saves, weeks 24–40), the estimate's HP lost is 107 against 154 in the sim (×1.44; Regenerating ×1.79, Regenerating + Swarm ×1.94, Evasive + Swarm ×1.57, Swarm ×1.23) and the fight lasts 41 s against 56 s. HP carried through a quest is therefore too high, so late fights read safe: hard quests on the board at 68–98% won 0% of 300 runs with 72–100% wipes, and medium squad-3 quests at 80–93% wiped 97–100% with a weak third. It also pooled the squad's HP although the foes hit the front merc: a two-merc fight that downs the front read 97% safe. Fixed in part (below); the HP-loss and length gap is the tuner's (the bench's hard-quest overpicks come from it too).

**Fixed (screens and engine; tests 190 → 193, `test/playtest.test.ts`):** (1) stable choice ids: `as<unit>b<building>[j<job>]`, `un<unit>` (roster numbers as `lv<n>`, captives `c<n>`), `rs<n>` by place in the research tree, `bd<n>` by place in the ledger; chains no longer drift; (2) `estimateFight` counts half the squad's power front first (each merc's HP × the net damage of those still standing; `P.fight.estimateFrontFirst` 0.5, sketch): two-merc calibration over ~2,000 fights moved from est 0.63 → sim 0.46 to est 0.64 → sim 0.74 and est 0.54 → 0.49 (a lone merc unchanged; full front-first read 0.45 → 0.64, too pessimistic); (3) a need building's research names its T1 item and goods ("serves Drink: Water (water)"); (4) relic choices show their effect ("score 4.5: +1.5 Morale", "+5% output"); (5) the run shows the next check's taker and odds; (6) the shortage warning counts last week's making and recipe draws (new `flows.drawn`) and shows on the base grid; (7) a Patient's report line shows the healing left ("heals Broken Arm 5.6/9 WP (2 injuries left)"); (8) sale lines name a placed relic and a kept captive; (9) the plan line says the first in the squad holds the front; the captive line points to Unknowns for selling.

**For the next tuner (ranked):** 1. The estimate's HP loss and fight length: scale `hpLost` and the Regenerating/Evasive terms to the sim (×1.4 overall, ×1.8–1.9 with Regenerating), then re-check hard-quest picks; the bench's auto-player uses the same numbers. 2. The board: from squad 2 on, the medium wins ~100% and the hard ~0%, so the choice is gone; set the hard against the squad that would take it (or the medium one step up), and smooth the squad-size steps (pay ×3–5 and foe HP jump at 2 and 3, triggered by the top merc's level, with the third fighter far behind). 3. Checks: odds 9–47% whatever the stars (Alchemy ★★★ 20%, Lore 9–14%); let stars count, or set the check level against the squad's best trained level, so a specialist passes about half. 4. Injuries: healing 1.7–2.8 WP a week against 9–12 WP an injury at Lv 7–10 benches a fighter 5 weeks an injury; with 2–3 fighters and the front taking every hit, one bad fight costs a quarter of the game; heal faster or let the Infirmary's tier and effectiveness scale it. 5. Gold piles from week ~26 (1,290 at week 40) while wood (4 WP a T2 step, 3–5 made a week) gates every purchase: let the Market always stock basic goods (wood above all) with a Trader. Also: a 0.4 shortfall served to nobody cost −3.8 Morale for all (shortage all-or-nothing is a sharp cliff; a pro-rata cut would read fairer); Morale for Lv 11 (14, from 8) came only from a lucky T2 drop pair.

**Verdict (round 3):** the base loop is a real game for 40 weeks (every week moves something and the hands, needs and captives make good choices), but the quest side tells the player wrong odds, so the late hardness is arbitrary wipes and benched fighters rather than hard choices, while gold piles behind a wood wall.

**Bench after these fixes** (8 seeds × 240 weeks; the estimate change moves the auto-player's picks, and the tuner's or AI agent's concurrent edits may be in it too): pass lines unchanged (`gap<4 in 80%: NO`, the other three yes); gap < 4 weeks 51–67% a seed (was 57–69%); walls Prestige 6–21% / gold 18–69% / goods 25–61%; Morale-walled 22–34%, longest 60–141 wk; quests easy 96% / medium 90% (29 failed checks) / hard 68%, picked 56 / 39 / 5%; deaths 0–5 a seed; 27 s per 100 weeks. Medians at week 120: 16 mercs, 11 captives, top Lv 13, gold 418, gap 2.2; at week 240: 19 mercs, top Lv 14, gold 1,013, gap 5.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
