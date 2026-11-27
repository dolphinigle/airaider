---
id: E-0409
title: "T1 played by hand against the paper (seed 7, Plains) after the goods paper pass"
date: 2026-11-28
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Played by hand as the paper's sensible player, does v5 after D-1139 follow the T1 walkthrough (levels, mercs, gold, goods, Morale, Prestige week by week), and where it does not, what in the engine or the paper causes it?
verdict: "Not playable as the paper says. The company survives and levels, but runs far behind: at week 41 it is Lv 3-6 (median 5) with 8 mercs, 95 gold, about 14 Prestige purchases and every T1 good at 0-4, against the paper's T1 peak at week 39.5 (Lv 6 to 7, 8 mercs, 323 gold, about 80 purchases, 157 WP of goods). The worst break is a manpower soft-lock spiral (held Prestige falls, the limit falls, every merc loses 6 levels a point over, the Scribe with them), hit in the deviation run at week 40. The main economic gap is R1: the paper counts the squad's week as goods, the engine pays it in gold that buys goods at x1.5."
decisions: []
commit: 58523c4bd
---

## Question

balance.md principle 5 ("if benching found it not playable, the fix is to go back to MATHING and REPRODUCE it"): a reproduction, not a tuning run. Tonight's goods rework (D-1136), the unlimited stall (D-1138) and the paper pass (D-1139, E-0411) re-derived every key; E-0411 saw the auto-player lag the paper and called it a habit. Does a careful human, following the walkthrough's purchase order and the R104 winter stocking, stay on the paper? No game number or code was changed.

## Setup

- Code at `58523c4bd` (branch `check/play`), text UI `npx tsx src/cli/main.ts ... --save .tmp-play/<file>.json` (saves under `v5/.tmp-play/`, not committed), AI off, no bench, no auto-player.
- Seed 7: base on **Plains** (no biome effect). Seeds 7 and 8 are the Plains seeds in 1-30.
- Main line: weeks 1-41 by hand, one quest a week. The plan followed the walkthrough: Library, then the Mess Hall, the Farm and the Work Yard's clay yield; the Tavern with the water yield, the Contracts Office and the Market at Lv 2; one need building a level after that; the stall for shortfalls; veg bought ahead of each winter on the forecast. Where the paper says nothing, I played the way a sensible player would (choices noted in the log).
- Deviation (R27): the week-28 save played to week 41 with no Laundry and no linen ever, Quarters from hides instead (the Dormitory's free Hide Rugs toggle, hides at 15 g on the stall). The Mess Hall's T2 goods path was checked and is out of reach (below).
- `row.cjs` prints one log row from a save. `samples/main-week-log.txt` and `samples/deviation-week-log.txt` are the raw week logs. Weeks 20 and 27 have a second row, taken in the plan phase on a week with no quest.

## Result

### The week-by-week log against the paper

Stock in units. A T1 basic good is 1 WP a unit; linen is about 2.1 WP a unit. "Paper" is the T1 opening weekly ledger (balance.md section 5, `balance:opening`) and the walkthrough rows. Morale is the company's average; the need is for the next level.

| Wk | Lv (each merc) | Mercs | Gold | veg / water / wood / linen / herbs / clay | Morale avg → next need | Prestige held / in use | Bought, notes | Paper: Lv, mercs, gold, veg / water / wood / linen / herbs |
|---|---|---|---|---|---|---|---|---|
| 1 | 1/1/1 | 3 | 128 | 5.8 / 8.2 / 9.5 / 0 / 0 / 2.7 | −1.9 → 0 | 10 / 0 | Library (research needs ◆, none until End week) | 1, 4, 81, 5.6 / 7.9 / 10.2 / 0 / 0 |
| 2 | 2/2/2 | 3 | 102 | 5.4 / 7.1 / 7.2 / 0 / 0 / 1.6 | 1.9 → 3 | 10 / 3 | Clay Pit, Mess Hall, Farm | 2, 4, 74, 5.6 / 7.4 / 9.5 |
| 3 | 2/3/2 | 3 | 43 | 5.5 / 5.9 / 4.7 / 0 / 0 / 1.3 | 6.2 → 6 | 15 / 7 | Tavern, Well, Market, Contracts Office. No quest: squad 2 would take Xiu, the one Lore merc, and a dark Library dims every purchase | 2, 4, 68, 5.6 / 7.0 / 8.8 |
| 4 | 2/3/2 | 3 | 40 | 4.2 / 4.7 / 3.5 / 0 / 0 / 1.3 | 6.5 | 20 / 7 | Ines + Sela at 58% odds: wiped, 0 gold | 3, 5, 63, 3.8 / 5.1 / 6.4 / 0 / 4.3 |
| 5 | 2/3/3 | 3 | 23 | 4.2 / 3.6 / 3.0 / 0 / 0 / 1.0 | 10.3 | 20 / 8 | Bathhouse (Hygiene from the wood ration, before Medicine); no quest | 3, 5, 57, 8.0 / 3.2 / 4.0 / 0 / 2.4 |
| 6 | 2/3/3 | 3 | 64 | 3.0 / 2.4 / 1.9 / 0 / 0 / 0.9 | 10.7 | 20 / 8 | quest 45 g; Farm and Yard idle | 3, 5, 52, 8.2 / 2.2 / 2.7 / 0.1 / 2.6 |
| 7 | 2/4/3 | 3 | 103 | 1.8 / 1.3 / 0.7 / 0 / 0 / 0.9 | 9.3 | 20 / 8 | quest 44 g | 3, 5, 46, 8.4 / 1.1 / 1.4 / 0.1 / 2.8 |
| 8 | 2/4/3 | 3 | 25 | 5.4 / 1.1 / 1.9 / 0 / 0 / 0.9 | 9.7 | 25 / 8 | 3 veg, 2 wood (75 g); ◆24 reached: the first recruit prize | 4, 6, 47, 8.8 / 1.1 / 1.4 / 0.1 / 3.2 |
| 9 | 3/4/3/2/2 | 5 | 41 | 3.4 / 0.2 / 0.6 / 0 / 0 / 0.5 | 9.2 | 12 / 8 | hired Olga (prize) and Leif (an Inn walk-in; room 14 g); Leif in the Library while Xiu quests: held 25 → 12, limit 7 → 5 | 4, 6, 49, 6.5 / 2.3 / 2.7 / 0.2 / 3.6 |
| 11 | 3/4/3/3/3 | 5 | 74 | 0 / 0 / 0 / 0 / 0 / 0.5 | 6.7 | 18 / 8 | first winter: every ration OUT; Xiu **lost a level** (Morale) | 4, 6, 52, 2.0 / 3.4 / 4.1 / 0.2 / 6.9 |
| 13 | 3/4/3/3/3 | 5 | 42 | 0.1 / 1.2 / 1.0 / 0 / 0 / 0.5 | 10.1 | 25 / 8 | about 30 g a week of shortfalls; Market Closed next week | 4, 6, 54, 5.4 / 3.4 / 4.1 / 0.2 / 5.1 |
| 16 | 4/4/4/4/4 | 5 | 43 | 2.0 / 0.6 / 0.9 / 0 / 0 / 0.1 | 9.6 → 9 | 25 / 9 | Yard Timber Sheds | 4, 6, 59, 6.6 / 3.4 / 4.1 / 0.3 / 6.2 |
| 19 | 4/5/4/4/4 | 5 | 60 | 2.3 / 0.8 / 0 / 0 / 0 / 0.8 | 10.0 | 25 / 10 | Market Closed again. The Inn (Ines as Recruiter, week 18) brought 3 recruits, but I had no room and no wood to build one. The Yard was capped at 2 tiles, so I bought tiles 3 and 4 | 5, 7, ~75, 13.2 / 1.1 / 1.4 / 4.5 / 4.9 |
| 20 | 4/5/4/4/4 | 5 | 57 | 5.2 / 0.3 / 0 / 0 / 0 / 0.8 | 8.5 | 30 / 10 | 3 veg for winter (45 g); Xiu lost a level | 5, 7, 79, 13.8 / 1.4 / 1.7 / 5.3 / 5.6 |
| 23 | 4/5/4/4/4 | 5 | 85 | 0 / 0.5 / 0 / 0 / 0 / 1.0 | 8.2 | 30 / 10 | second winter; Hungry Week (veg ×2); Xiu lost a level; 2 rooms built | 5, 7, 106, 5.9 / 5.0 / 5.8 / 7.6 / 10.6 |
| 24 | 4/5/4/4/4/2 | 6 | 92 | 0.7 / 0.4 / 0.2 / 0 / 0 / 1.0 | 9.2 | 25 / 10 | hired Orla (Inn) | 5, 7, 114, 9.8 / 5.2 / 6.1 / 8.3 / 8.0 |
| 25 | 4/5/4/4/4/2 | 6 | 68 | 0.4 / 1.4 / 0 / 0 / 0 / 1.3 | 11.2 | 26 / 12 | Hunter's Lodge + Infirmary. Olga hunts at Survival 1 (1 WP; she makes 2.6 at the Yard) | 5, 7, 123, 10.4 / 5.4 / 6.4 / 9.1 / 8.6 |
| 27 | 4/5/5/4/4/3/2 | 7 | 90 | 0 / 0 / 0.4 / 0 / 0 / 1.3 | 10.1 | 30 / 12 | hired Fenn (Inn) | 5, 7, 141, 11.6 / 5.9 / 7.0 / 10.6 / 9.8 |
| 30 | 4/5/5/4/5/4/3 | 7 | 68 | 0.8 / 3.0 / 0.5 / 0 / 0 / 0.9 | 9.9 | 30 / 12 | Yard place 3 (14 g) + tiles 5, 6; Olga back to the Yard (Lodge empty) | 6, 8, 174, 20.7 / 7.0 / 8.2 / 9.8 / 11.9 |
| 32 | 4/5/5/4/5/4/3 | 7 | 51 | 7.1 / 4.3 / 1.8 / 0 / 0 / 0.9 | 14.3 → 13 | 30 / 12 | 8 veg over weeks 31-32 for winter (120 g) | 6, 8, 205, 22.4 / 9.9 / 11.4 / 16.0 / 13.6 |
| 34 | 4/6/5/4/5/4/4 | 7 | 85 | 1.6 / 8.2 / 2.3 / 0 / 0 / 0.2 | 16.7 | 31 / 14 | Laundry + "Stall: Cloth and Remedies, T1" (28 g); linen 32 g a unit; Xiu Lv 6 | 6, 8, 236, 16.5 / 14.6 / 16.6 / 22.1 / 19.2 |
| 35 | 5/6/5/4/5/4/4 | 7 | 62 | 0 / 8.7 / 3.0 / 0 / 0 / 0.2 | 17.0 | 36 / 14 | 1 veg (30 g, winter), 1 linen; ◆34: limit 8 | 6, 8, 251, 13.5 / 16.9 / 19.1 / 23.1 / 23.9 |
| 37 | 5/6/5/5/5/4/4/2 | 8 | 59 | 0 / 6.6 / 4.3 / 0 / 1.5 / 2.0 | 19.2 → 17 | 36 / 14 | hired Yara (Inn), room 8 | 6, 8, 282, 22.9 / 18.1 / 20.4 / 25.2 / 25.6 |
| 40 | 5/6/5/5/5/4/4/3 | 8 | 113 | 0.2 / 2.9 / 3.4 / 0 / 0 / 4.6 | 16.9 | 36 / 14 | about 47 g a week (1 veg + 1 linen); next week's projection: Xiu 10.8 against Lv 6's 13 | T1 peak (39.5): 6 → 7, 8, 328, 29.3 / 23.3 / 26.2 / 28.4 / 28.2 |
| 41 | 5/6/6/5/6/5/4/3 | 8 | 95 | 0.1 / 2.1 / 3.6 / 0 / 0 / 4.7 | 19.2 | 36 / 14 | 1 veg, 1 linen, 2 hides (77 g); stopped here | (T2) |

Level pace, leading merc against the paper: Lv 2 at the end of week 2 (paper week 1), Lv 3 week 3 (3), Lv 4 week 7 (7), Lv 6 week 34 (28.6), no Lv 7 by week 41 (39.5). The whole company was at Lv 4 by week 16 (paper 7-17.8), and its median was Lv 5 at week 41 (paper Lv 6 from week 28.6). Levels are close to the paper's because they are XP-gated. The economy behind them is not.

Money, weeks 1-41: about 1,770 gold of quest pay, about 1,220 of it spent at the stall on rations, materials and linen, about 200 on wages, and about 350 on purchases. Prestige in use was 14 at week 41: about 14 Prestige purchases, plus about 10 tiles, places and rooms. The paper buys about 80 purchases by week 39.5 (4 / 4 / 7.9 / 21.5 / 21.5 / 21.5) while its gold climbs from 130 to 328. Prestige was never short (17-22 free from week 13), so gold and materials were the binding limit. With few purchases the held Prestige stayed at 25-36, so the threat level, and with it the easy card's pay, stayed at Lv 2-3 (52-72 g) until week 36.

### Disagreements, ranked by how badly they hurt play

1. **The manpower soft-lock spiral** (cause **a + c**). The paper's R41 checks only that "a row's Prestige held [is not] under the row before's"; on the table the held never falls. In play the held is the Scribe's work this week, and three engine rules feed one another:
   - the limit follows the held (D-1076, `base/manpower.ts` `manpowerLimit` → `rungsHeld`);
   - a merc whose Morale falls under its level's need loses the level (`week/notes.ts:81`, "lost a level");
   - over the limit, every unit supports `overLevels` 6 levels fewer a point over (`params.ts:557`, `syncOver`), and that includes the Scribe.

   So one short week can start a slide: the Scribe drops a level, the held falls under a manpower rung, the company is 1 over, everyone loses 6 levels, the Scribe works at Lv 1, the held falls further, the limit drops again, and everyone loses 18 levels. The deviation hit it. At week 38 one veg-short week put Xiu at Morale 12.8 against Lv 6's 13. The held went 35 → 30 (under ◆34, limit 8 → 7 with 8 mercs), then 12. By week 40 the header read "👥 8 / 5 manpower: everyone −18 levels (OVER the limit)": every merc at Lv 1 (HP 49-51) and no XP. Week 41, with every shortfall bought, did not recover. Dismissing 3 mercs ended it (5/5). The main line sat 2 Prestige above the same rung with 8 mercs; its week-40 projection had Xiu at 10.8 against 13. The same structure showed in week 9, when Leif replaced Xiu in the Library (held 25 → 12, limit 7 → 5, at 5 mercs exactly).
2. **R1: the squad's week counted as goods** (cause **a**). The paper's hands include the squad. `derive.mjs:726` has `hands = (r.producers - openScribe(L) + r.squad) * r.p - r.pGoods` ("its 1x part as goods"), and the weekly ledger's `n0` at `derive.mjs:779` does the same. The gold column is only the surplus over the 1x part. The engine pays the easy card in gold (`P.loot.easyReward`, `params.ts:1135`, about 90% coin), and every need good it buys costs its value × `P.quest.goodsMarkup` 1.5 (`params.ts:924`). Converting the 1x part (4.1 WP at Lv 3, 5.3 at Lv 4) into goods buys only 2.7 / 3.5 WP. The quest pay therefore goes to rations, with nothing left over for the walkthrough's two purchases a week. This is the row that reproduces the whole gap above: about 69% of the quest gold went to the stall, and the T1 goods sat at 0-3 where the paper holds 5-29.
3. **Three starters against the row's four at Lv 1-2** (cause **a**: the paper is inconsistent with itself). The paper has `MANPOWER: { 1: 4, 2: 4, ... }` (`tunables.mjs:31`, D-1073's "initial manpower should be 4") and also `STARTERS: 3` (`tunables.mjs:184`); the engine has `start.starters: 3` (`params.ts:26`). From Lv 2 the easy card wants 2 fighters, which leaves one merc home. The Library needs the one Lore merc, who is also the only safe second fighter, and a dark Library takes the held to 0 and dims every purchase (Mess Hall, Farm, yields). The fourth merc comes only with the ◆24 recruit prize: week 8 here, against the paper's held 25 at the end of Lv 2 (week 3). Weeks 3-8 cost two skipped quests, one wipe and stock down to about 1 of each good.
4. **The reward check is booked as passed** (cause **a**). R95 and R101 say "the shown odds read every check as passed", "no luck is budgeted". The prize is 30% of the card (`prizeGold`, `params.ts:883`), on a skill rolled from the location's curio. A squad of 2 rarely holds that skill (Roguery, Negotiation, Crafting, Lore, Tailoring; 5% when nobody has it), and about 60% of my quests lost the 16-21 g prize.
5. **A merc in a new job works at that skill's level, not the row's merc WP** (cause **a**). The paper staffs every producer at P(L) (`keyRow` producers × p). In play Olga made 1.0 WP at the Lodge (Survival 1) against 2.6 at the Yard (Athletics 4). Each maker the walkthrough adds (the Lodge at Lv 3, the Tailor at Lv 5) starts near 1 WP, and the Lodge's hides yield needs Survival 3.
6. **Level losses and events in a deficit company** (cause **a**). The walkthrough never loses a level. In play Xiu lost one three times (weeks 11, 20, 23), and each loss also cut the Prestige held. Heat Wave (water ×2), Hungry Week (veg ×2) and two Market Closed weeks (14, 19) each pushed the stock under.
7. **Winter** (cause: a consequence of 2). R104's forecast stocking needs about 8 veg at 8 mercs (about 120 g). The first winter (week 11) ran every ration out and cost Xiu a level. The second (weeks 33-35) held only because I bought 8 veg in weeks 31-32 and nothing else.
8. **Clothing is dear** (cause **d / a**). Linen is a 2.1 WP good: 31.5 g on the stall, behind a stall upgrade (D-1138). The Tailor needs stone (Works line), a Tailoring worker and Farm flax. The company never afforded the Tailor, and Clothing from the stall cost about 42 g a week at 8 mercs.
9. **Week 1 cannot make the Lv 1 purchases** (cause **a**, minor). Research needs Prestige held, and the Library's first held arrives at End week. The Mess Hall, Farm and clay yield wait until week 2, so Lv 2 comes at the end of week 2 (R28 says one week).
10. **The Work Yard starts with 2 tiles at 1.1 WP each** (cause **d**, minor). A Lv 4 laborer (2.6 WP) wastes work until tiles are bought (10-13 g). I found it in week 19; the only warning was on the building card.

### The deviation (R27)

- **Push the Mess Hall's T2 goods instead of linen: not reachable.** Every dish (Soup Pot, Cooked Meals, Grilled Meat) costs 121 g + 1.5 planks + 0.9 furniture, which are T2 materials. Furniture is not on the T1 stall, and the goods themselves cost 42-84 g. That is out of reach for a company holding 40-130 g.
- **A different need building first: viable.** The Bathhouse before Medicine (week 5) was cheap, because the wood is drawn anyway.
- **No linen ever, Quarters by hides (from the week-28 save):** hides at 15 g against linen at 32 g. Morale ran about 2 lower (14-16 against 16-17 at weeks 34-38) and gold about level (85-87 against 83-85). The thinner margin tripped disagreement 1: Xiu at 12.8 against 13, then the spiral to 8/5 manpower at −18 levels by week 40 (Prestige 12, gold 24 at week 41). On cost the path is viable. It breaks only on the spiral, which a full-Clothing company is one bad week from as well.

### Confusing on screen (text UI)

- The End-week preview tags a good **SHORT** even when its net is up (for example "water: made 2.2 · used 1.9 · net +0.3 · after 0.8 · SHORT").
- The Farm card gives one worker two figures: "Sela Thorne +0.9" and "Nature 1 (1.1 with INT 11.5)".
- The header's "Level cap 1" after a hire is the newest merc's cap, read as the company's.
- `show <screen>` leaves you on that screen. A later `do q3 a1 a3` then ran partly from the wrong screen, silently in a grep. `x<n>` removes merc n, not squad slot n.
- The bought tile 6 said "starts as wood" and came as water.
- The over-limit state is clear in the header ("everyone −18 levels"). The Prestige drop that causes it is not flagged at End week, and the end-week warnings do not name the cliff ahead (one rung over 8 mercs).
- No crash in 41 + 13 weeks.

## Verdict

**Not playable as the paper says.** Levels roughly keep the paper's pace (XP-gated). The economy does not: the paper's player buys about 80 purchases by week 39.5 and banks 323 gold, while the hand-played company bought about 14, spent about 69% of its quest gold on rations at the stall, and held every T1 good near 0 for 40 weeks. Reproduced on paper, the main line is R1. The paper counts the squad's 1x part as goods one for one; the engine pays it in gold, and gold buys goods at ×1.5 (cause a). That combines with the paper's own 4-vs-3 starter inconsistency (a) and the reward check booked as always passed (a). Separately, D-1076 + level loss + `overLevels` make a soft-lock spiral (a + c) that the paper's "held never falls" check cannot see. The deviation run hit it at week 40, and the only exit is dismissing mercs. For the paper and the designer (no number changed here): R1's goods-for-the-squad line, MANPOWER[1-2] against STARTERS, R95/R101's check pass rate, P(L) for a new job's skill, and whether the over-limit penalty should reach the Prestige staff.

## Next

- Reproduce disagreement 2 on paper: convert the squad's 1x part to stall goods at the T1 markup (or have the engine pay it in goods) and re-derive the opening.
- Put the manpower spiral (disagreement 1) to the designer as a core question, with the week-40 deviation as the sample: `v5/.tmp-play/dev-wk41.json` is local, and the steps are in `samples/deviation-week-log.txt`.
