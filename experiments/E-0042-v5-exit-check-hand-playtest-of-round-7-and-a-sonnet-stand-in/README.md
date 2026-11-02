---
id: E-0042
title: v5 exit check: hand playtest of round 7 and a Sonnet stand-in run
date: 2026-11-02
status: done              # planned | running | done | abandoned
type: playtest                # sim | playtest | lab | judge | research
question: "Does round 7 (commit 4e59422f) pass D-0323 exit item 3: two 40+ week text playtests judged good and hard by D-0321, plus a Sonnet stand-in run with no errors?"
verdict: "No: both 40-week playtests scored 6/10 (under the 7 line); the Sonnet run had 304 calls with no errors. Top problems: the odds under-read a fight's HP cost by about 2x, the fighter curve has cliffs, and Morale swings with fighters who also hold need Jobs" # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 4e59422f          # the commit or tag of the code it ran on, if any
---

## Question

D-0323 exit item 3 asks for two of Claude's 40+ week text playtests judged good and hard (D-0321 principle 1) and one run with the Sonnet stand-in AI that ends with no errors. Playtest 5 (7/10) played round 6; round 7 changed the board level, battle-mod threat, checks and wood, so it needs fresh play. A score under 7 or a new top problem sends the build back to tuning before the `v5-playable` tag.


## Setup

Workflow `wf_e7f29f60-cb5`: two Opus playtesters, one after the other, each playing 40 weeks of commit `4e59422f` (round 7) through the agent text UI (no auto-player). Playtest 6: seed 106, AI off. Playtest 7: seed 107, `--ai sonnet` (the Claude stand-in; `ailog` read at the end). Each could fix small bugs with a test, uncommitted; Claude committed after typecheck and the full test run (256 pass).

## Result

- **Playtest 6 (seed 106, AI off): 6/10.** The board's choices are real, but combat runs in cliffs: a squad-2 drought (medium and hard 0–6% for weeks 5–21), then a squad-3 jump (medium 1–5% → 96%), then an injury freeze. Quests shown at 84–87% wiped with 4–5 injuries, and the two Infirmary Patient slots made weeks 23–39 a rotation. Morale swung 9.4 → 5.7 → 11.5 → 4.1 → 13.6 because every fighter also holds a need Job. Checks fall back to roster skills nobody in the squad has (5%, 56–84 g each). Prestige piled up (70–119) with nothing to buy.
- **Playtest 7 (seed 107, Sonnet): 6/10.** Squad 3 no longer jumps (medium 72% → 91%). The fight estimate under-reads the HP a fight costs by 1.3× (squad 2) to 2.3× (squad 3); with HP carried between fights, boss fights shown at 36–85% won 0 of 400 simulated tries, and three runs at 83–96% wiped (likely `P.fight.estimateCal` squad 3 = [1.1, 0.59]). Hard was never cleared after week 3. Tier-1 wood walls weeks 5–13, then gold idles until the Market. Captives stay at Terror 0. **AI:** 304 calls, 0 fallbacks, 8 partial (5 boss names lost to a formatting quirk, fixed; 3 long report lines; 1 long drop line); prompt weak spots: drop lines that describe an object as a person, catchphrases repeated across weeks, every merc ready to level asking for "a sharper blade".
- **Bugs fixed (one test each):** Relic slots shown without a cost; buying at the Market while the Trader is away; Fill picking mercs resting in the Infirmary; the End week shortage warning missing recipe inputs and knock-on shortages; Send naming the mercs whose next injury kills; Sonnet text fields sent as one-item lists. Seen, not fixed: the header's level cap shows the roster's lowest; the run line's paid-vs-banked gap is unexplained; met recruits pile up on Unknowns.

## Verdict

D-0323 exit item 3 is **not met**: both playtests scored 6/10 (round 6 scored 7), so the build goes back to tuning before `v5-playable`. The Sonnet part passes (no errors). The new top problem is the fight estimate: odds that ignore the HP a fight costs make 83–96% runs wipe, so the player can't trust the board.

## Next

Round 8 tuning: calibrate the fight estimate against simulated HP loss (squad 2 and 3, HP carried between fights) so shown odds match outcomes; smooth the fighter curve (battle skill growth, the medium/hard offset); look at need Jobs held by fighters; checks that fall back to absent skills. Then a fresh playtest pair.

## Playtest round 6

**Setup.** Opus by hand through the agent text UI, round 7 code (commit 4e59422f plus the fixes below): `npm run -s cli -- new --seed 106 --save saves/play6.json`, then `show` / `do <id…>` / `target` against that save, AI off. 40 weeks, one command chain per decision, no auto-player. Played to win: the board read by Weak/Resist, mods and per-fight odds, squads swapped to compare odds, node-by-node runs with retreats, Market buys, captives as cheap hands, research, forge.

**Where it ended (week 40).** 12 mercs (Lv 10, 10, 9, 8, 7, 7, 7, 6, 6, 6, 6, 5), 7 captives (all Lv 2, Terror 0), 22 buildings, Prestige 343 held (224 in use, 119 free), 498 gold, Morale 10.3. Against balance.md's rough path for week 30 (top Lv 9, Prestige 178, 1,877 gold, 15 buildings): Prestige and buildings ahead, gold well behind, top level about on it.

**Notes, by stretch.**
- Weeks 1–4 (squad 1): good opening. Library, Mess Hall, Garden; Garden's Gardener lifted Prestige 21 → 60 in one week. Odds swing hard on mods: week 1 easy 18% (Evasive against a slow single hitter) beside medium 84%. A hard quest at 57% paid 1 gold (the drops ate its budget) but brought two recruits.
- Weeks 5–21 (squad 2): squad choice matters (week 5 medium: Vane 76%, Gale 50%, Fenn 17%). Medium and hard read 0–6% in most weeks unless the foes were Weak to Fire (Mira's magic): hard was 0–1% in weeks 6–8, 11–12, 14, 16 and 19–20. Week 9's pick was the round's best read: hard 71% (Swarm + Evasive, Weak Fire) against medium 6% (Single target). Vane's battle skills are ★½, capped at 7, and the board level followed him up to Lv 8 while his odds stopped growing.
- Week 10: Tavern, Bathhouse and Common Room took Morale from 2.4 to 6 and every merc to cap Lv 9. From there XP, not Morale, held the fighters back.
- Weeks 11–16: Guild Hall (+45) and Zoo (+30) staffed, so Prestige stopped being a wall for the rest of the game. From week 20 on, 70–119 Prestige sat free with nothing it could buy, because hands and gold blocked every build.
- Week 14: the Market sells wood at 20 g a unit and recruits at 40–64 g. Surplus goods can't be sold: 26 vegetables piled up in week 15, and the stock had run out by week 32.
- Weeks 15–21: hands were the wall. The Training Ground was built and never kept staffed, every new building wanted a worker, and Dorm T3 needs planks or stone. Captives turned out to be the cheap hands (a cell costs 40–80 g, a captive 58–64 g at the Market, and they draw no wage), but they sit at Lv 2 forever with Terror 0.
- Week 22 (squad 3, once Gale Stone reached Lv 6): the board's level dropped to the squad's mean strength, and medium went 1–5% → 96%, hard 0% → 85% the week after. Quests paid 429 g and 465 g where they had paid about 120. The squad-3 cliff is still there.
- Weeks 23–35: injuries took over. With `goall`, Vane went down three times in one quest and ended at 3/3. Wipes came at 49% (week 24), 84% (week 31) and 87% (week 35; five injuries; Mira and Vane both left at 3/3, a 4th injury kills). The Infirmary has 2 Patient slots and heals about one injury a week per patient.
- Weeks 25–40: Morale whiplash. Each fighter also holds a need Job (Entertainer, Farmer, Attendant), so Morale moved 9.4 → 5.7 → 11.5 → 4.1 → 13.6 → 9.6 → 7 → 10.3 depending on who quested. In week 32 meat and fruit ran short, the whole Food basket fell onto 1.3 vegetables that the Pasture had left, and Food went to nobody (−2). End week had named meat but never vegetables.
- Week 37: with Mira and Vane healing, easy read 0% ("stalls": Regenerating against a Physical resist), so the squad skipped the quest (−90 g net). Week 38: retreated from a hard quest after one fight to keep Gale off 3/3.
- Week 40: a ★★½ Holy Magic ★★★ recruit and a ★★½ W&S ★★★★ captive dropped. The chase exists.
- Checks were more varied than in round 6 (Performance, Smithing, Roguery, Lore, Doctor, Alchemy, Animal Handling, Cooking). But once the squad answers nothing at the quest's level, the deal falls back on roster skills, and every one of those checks is a 5% fail costing 56–84 g, about a third of a medium quest's gold. Bringing a specialist works (Edda at Doctor 48% on an easy quest), but it empties her need Job for the week.

**Best moments.** Week 9: Swarm + Evasive at Weak Fire made the hard card the safe one (71%) and paid 235 g plus 3 drops. Week 22: squad 3's first medium paid 429 g. Week 28: Edda went along to take the Doctor check. Weeks 35 and 38: watched the HP line, retreated with the gold banked, and kept a merc off 3/3. Week 36: the Smithy put +0.9 Weapon and Shield on Mira and lifted her Power 78 → 90. Week 40: the ★★½ Holy Magic recruit.

**Worst moments.** Weeks 11–21: eight weeks where hard read 0–1%. Week 35: wiped at 87%, two carries left at 3/3, then three weeks of easy-or-nothing. Week 32: Food went to nobody with no warning that named vegetables, and Morale fell 11.7 → 4.1. Week 37: easy at 0% (stalls), so no quest.

**Top 5 problems (ranked).**
1. **The fighter curve has two cliffs.** Under squad 2, medium and hard sit at 0–6% unless a Weakness lines up (weeks 6–21). Squad 3 then turns them into 85–96% in one week. Squad 3 unlocks on a third fighter's merc level, but battle skills only grow by fighting, so that fighter arrives weak (Gale Lv 6 with Power 31), and ★½ fighters cap at Lv 7 and drag the board level along.
2. **The odds don't show what the injuries cost.** "Safe" and "favoured" runs (84%, 87%) wiped with 4–5 injuries, and medium runs at 85–96% still injured someone most weeks. With 2 Patient slots and about one injury healed a week, the top two fighters spent weeks 23–39 rotating through the Infirmary, and two weeks offered no quest worth taking.
3. **Morale whiplash.** Morale moves 4–9 points week to week because fighters double as need workers, and because a short good moves its whole share onto the need's other goods, so one short good can leave a need unserved for everyone. The level cap swings between Lv 5 and Lv 11 from one week to the next.
4. **Checks are mostly a tax.** Most checks fall back on roster skills nobody in the squad has, so they fail at 5% and cost 56–84 g, about a third of a medium quest's gold. Bringing a specialist works but empties their Job.
5. **Hands and need-good chains; idle Prestige and stuck goods.** Every tier-2 need item needs a producing building plus a worker. 70–119 Prestige sat free from week 20 on. Herbs were never served (the only source is the Market, 100 g for 5). Surplus goods can't be sold, and vegetables went from a pile to empty. (Wood is no longer the wall: 47 wood by week 35 from drops.)

Numbers left alone, as reported: Market goods at 2× value (20 g a wood); check stakes; hard quests at 4 fights with 2 mods; the injury rate against 2 Patient slots; Regenerating stalls; squad-3 gating on merc level.

**Bugs fixed (each with a test in `test/playtest.test.ts`, "E-0042 playtest round 6 fixes"; typecheck and all 254 tests pass).**
1. The research screen showed "Relic slots: open" with no cost, and the choice was missing while short of gold. It now prints the cost and what it is short of (`src/cli/screens/base.ts`).
2. A Trader away on the quest still opened Market buying. `traderAtWork` now leaves out the planned squad, and both the CLI and the GUI Market say the Trader is away (`src/engine/roster/index.ts`, `src/cli/screens/quest.ts`, `src/web/screens/Market.tsx`).
3. Fill put a resting Patient into the squad (Mira, off her Infirmary bed) although the board's odds leave Patients out. Fill now takes Patients last, through a shared `resting` helper (`src/engine/base/index.ts`, `src/engine/quest/index.ts`, `src/cli/screens/fight.ts`).
4. End week's SHORT line ignored what recipes draw and the shortage cascade, so it never warned about the week-32 vegetables. It now subtracts last week's recipe draws, runs the cascade as `consumeNeeds` does, names the recipes, and shows a second decimal when the two numbers round alike (it used to print "0.9 of 0.9") (`src/engine/base/week.ts`, `src/engine/week/index.ts`).
5. Send now names any squad merc whose next injury kills (`src/engine/quest/index.ts`).

Seen and not fixed: the header's "Level cap N" is the roster's lowest cap, so it read 1 while fighters were at cap 6. Run lines show "paid" below "banked" with no word of the CHA and trait multiplier. Met recruits wait forever and pile up on the Unknowns screen.

**Verdict.** The base side is engaging and the choices on the board are real, but combat runs in cliffs (squad-2 drought, squad-3 jump, then the injury freeze), and Morale whiplash keeps the next goal from feeling within reach. It is hard, but more of that hardness comes from swings than from choices.

**Score: 6/10** for "good for the designer to play" (round 6 scored 7).

## Playtest round 7

**Setup.** Opus by hand through the agent text UI, round 7 code (commit 4e59422f plus round 6's uncommitted fixes and the two below), with the Sonnet stand-in for the game AI: `npm run -s cli -- new --seed 107 --save saves/play7.json --ai sonnet`, then `show` / `do <id…>` / `target` with `--ai sonnet` on every call. 40 weeks, no auto-player. Played to win: quests picked by Weak/Resist, mods, per-fight odds and drops; squads and their order swapped to compare odds; node-by-node runs with retreats; Market buys; captives kept as hands; research, relics, a forge. One scratch probe (deleted afterwards) replayed the week-25 board's fights through `runFight` to compare them with the shown odds.

**Where it ended (week 40).** 11 mercs (Lv 10, 9, 8, 7, 7, 7, 6, 6, 5, 4, 3), 5 captives (Lv 1–2, Terror 0 all game), 18 buildings, Prestige 160 held (156 in use, 4 free), 615 gold, Morale 11.5 (cap Lv 10), no deaths. Quests: 16 easy (all won); 17 medium (7 won, 8 retreats, 2 wipes); 7 hard (1 won in week 3, then 5 retreats and 1 wipe).

**AI (Sonnet stand-in).** 304 calls (120 quest, 44 recruit, 40 run, 40 report, 39 abilities, 11 material, 9 relic, 1 forge). All landed with no errors or full fallbacks. 8 were partial: 5 quest cards lost the boss name because Sonnet wrote it as `"[\"Iron Fool\"][0]"` (fixed below), and 1 drop line and 3 report lines ran over length. Median 8.1 s a call, p95 18.8 s.
- *Good.* The quest cards and run lines hang together: a Lore check foreshadowed the boss ("the binding is tied to the smith's anvil", then Brine Smith), and the pass and fail lines are vivid ("Olwen trusts a mossy stone and goes in headfirst"). Backstories are wry and short ("He passed as a wine merchant until we tasted his vinegar"). The injury lines land ("Everyone's shouting at me, I think. All I hear is a bell that won't stop").
- *Weak.*
  - The quest drop lines describe an object for a person in 4 cards: Stranger (captive) "a dented toll chest", "a dusty copper mask", "a faded silk banner"; Stranger (recruit) "a salt-crusted bell". The prompt's "a [look] [person or thing]" shape and the place atoms (bells, chests) pull toward things.
  - Report lines recycle each merc's catchphrase across weeks. Henrik said "I've haggled with thieves and tax men…" four times, and Elspeth "stirred the pot all week" three times.
  - A level-up-ready speaker always wants "a sharper blade", even a non-fighter (Isolde, Elspeth). Retreat lines say the speaker "stayed on the bank" after two fought fights.
  - Battle-skill names lean hard on the background: a copyist got "Hasty Colophon" and "Fresh Ink Bolt", and a captive got "Burning Footnote" and "Cold Citation".

**Notes, by stretch.**
- **Weeks 1–4 (squad 1–2).** A good opening: Library, Mess Hall, medium wins at 53–58%. One level on Olwen (Lv 1 → 2) moved the week-2 medium from 0% to 58%. In week 4 squad 2 lifted the medium's pay from 23 g to 99 g. Early checks came from the squad's own skills (Survival and Lore at 34–53%).
- **Weeks 5–13 (the wood wall).** Every build, room, slot and bath draws tier-1 wood, and two Laborers made about 2 a week. By week 12, 472 gold sat idle with no wood to spend it on, and the Market only came in week 13. Captives became the cheap hands (Talisse as Gardener and later Doctor, Nesha as Attendant, Wilmar as Laborer). The water yield needs 3 water as seed, so the Tavern had to wait for the Market too.
- **Weeks 8–21 (squad 2).** The board follows the best battle skill, and medium and hard sit about two levels above it. Medium read 3–57% and hard 0–21% (Regenerating "stalls" read 0%). Easy was the best pick in 10 of 14 weeks: a medium's first fight paid less than the easy's whole quest. Merc levels and Morale rose (cap Lv 5 → 9 between weeks 9 and 15), but battle skills only grow by fighting, so Power sat at 47–68.
- **Week 14 onward.** Tavern, Bathhouse, Common Room, Infirmary and herbs took Morale from 1.6 to 6.2 in five weeks. Herbs do have a source: the Hunter's Lodge (week 27) makes them.
- **Week 23 (squad 3).** No cliff this time. The board stayed at Lv 7 and medium went from 72% to 91%, hard from 0–21% to 27–56%. Medium paid 385–452 g.
- **Weeks 23–40 (the odds).** "Safe" fights cost far more HP than shown:
  - Week 23: a 91% medium put Olwen from 1/3 to 3/3.
  - Week 24: the squad wiped in a fight shown at 94–96%.
  - Week 30: an easy fight at 98% put Henrik at 3/3.
  - Week 35: the squad wiped at 83% favoured with 848 HP standing.
  - Week 40: the squad wiped at 85% favoured.
  The probe on the week-25 board shows why. `estimateFight`'s HP loss runs 1.3× (squad 2) to 2.3× (squad 3) under the sim. After one fight, the carried-HP odds read 36–85% where the sim won 0 of 400 boss fights (Thorns medium: node 1 est 173 HP lost / sim 293; boss est 49% / sim 0%; easy, squad 3: est 36 / sim 84). `estimateCal`'s squad-3 foe damage is 0.59. It was fitted to the win rates, and that left HP loss under-read. The pattern I settled into was hit-and-run: one or two fights, then retreat. That was 13 of the 24 non-easy runs.
- **Week 30.** I built the Smithy from 11 dropped planks plus 400 g. A forge adds +0.6 to one skill (Tilda's Power 35 → 37). The Smithy's T1 Job does nothing (metalwork is an upgrade), and the report said "→ its effect" (fixed below).
- **Chores.** Buying needs the Trader at work at that moment, so on five buying weeks I swapped Caden from Entertainer to Trader, bought, and swapped him back, until I kept a captive Trader in week 34. Each week I also juggled who goes against who serves a need.

**Best moments.**
- Week 3: a lone Olwen took a 79% hard for 34 g and a captive.
- Week 9: the Bathhouse with a captive Attendant lifted every merc's Morale cap from Lv 5 to Lv 6.
- Week 11: Caden ★★★½ (Performance and Negotiation) walked in from the Inn. His Common Room alone added +1.5 Morale with no goods.
- Week 22: a 72% medium won outright for 244 g.
- Week 29: the planks drop on a medium's first fight built the Smithy.

**Worst moments.**
- Week 24: wiped in a fight shown at 96%, with all three fighters injured.
- Week 35: wiped at 83% "favoured" with 848 HP standing.
- Week 25: Food ran out (the Farm had been empty since week 10) and Morale fell from 8.7 to 4.9, cap Lv 10 → 7. End week had warned me.
- Weeks 8–21: hard read 0–21% for fourteen weeks.

**Top 5 problems (ranked).**
1. **The odds hide the HP cost, so the later fights' odds are wrong.**
   - The estimate under-reads HP loss by 1.3× (squad 2) to 2.3× (squad 3). Thorns and Regenerating are the worst.
   - With HP carried, fights shown at 83–96% wiped: three wipes, plus "safe" easies that injured. In the probe, boss fights shown at 36–85% won 0 of 400.
   - Hard becomes hidden-information hard rather than choice hard, and hit-and-run retreats are the dominant play. The cause is measurable: `P.fight.estimateCal` squad 3 = [1.1, 0.59] (number left alone).
2. **The squad-2 middle and an unreachable hard.**
   - The board sits about two levels above the best battle skill, and battle skills grow only by fighting. Weeks 8–21 were easy-or-nothing: medium 3–57%, hard 0–21%.
   - Squad 3 (week 23) fixed medium without a cliff, but no hard was cleared after week 3. Gear is the only other lever, and it is small and late: +0.6 a forge, with the Smithy at 400 g plus 12 WP of planks.
3. **Fighters double as need workers, and Prestige moves with who quests.**
   - Morale whiplash came back: Food in week 25 (8.7 → 4.9), Laundry in week 36 (11.1 → 9.8).
   - Free Prestige swung from 3 to 84 as the Library's Scribe and the Guild Hall's Steward came and went, then sat at 2–7 free from week 34 on.
4. **Tier-1 wood walls weeks 5–13, then gold piles.** Round 7's −25% on tier-2 wood doesn't touch the opening. Every build, room, slot and bath needs wood, and only the Market (week 13) turns gold into wood (472 g idle in week 12). After that, wood is just gold, and the Trader rule makes buying a swap chore.
5. **Checks fall back to a 5% tax, and captives never grow.**
   - Roguery came up at 5% on 6 cards, plus Intimidation 11% and Mining 16%, each costing 48–84 g. The early checks drawn from the squad worked well.
   - Captives stayed at Terror 0 and capped at Lv 2 all game: free hands, but no growth.

Numbers left alone, as reported:
- `P.fight.estimateCal` (squad 3 foe damage 0.59, squad 2 0.97).
- The medium and hard level offset over the best battle skill.
- Check stakes.
- Market goods at 2× value (20 g a wood).
- The forge's +0.6.
- The Smithy's 400 g plus 12 WP of planks or stone.

**Bugs fixed (each with a test in `test/playtest.test.ts`, "E-0042 playtest round 7 fixes"; typecheck and all 256 tests pass).**
1. Sonnet sometimes answered a string field as a one-item list literal (`boss: "[\"Iron Fool\"][0]"`, 5 of 120 quest cards), and the boss name fell back. `line()` now reads a one-item list literal as its item; a real list still fails (`src/engine/text/ai.ts`).
2. In the report, a gatherer or workshop worker who made nothing read "→ its effect" (a T1 Smithy's Smith, for ten weeks). It now reads "made nothing (no ticked good it can make now: see its card)", and the Training Ground and Pit read "trains the Trainees" (`src/cli/screen.ts`).

Seen and not fixed:
- The header's "Level cap" is the roster's lowest cap.
- Met Strangers pile up on the Unknowns screen (20+ by week 25).
- A T1 Smithy offers a Smith Job that does nothing.
- Fill puts the highest-Power merc at the front even when it is a ranged shooter or one injury from death (the Send label warns about the brink only).
- The AI text issues listed above (drop lines, catchphrases, level-up and retreat lines) are prompt work for the main session.

**Verdict.** The base and roster side is a good, busy game. Squad 3 no longer jumps, and the Sonnet AI ran 304 calls with no errors and mostly good text. But the shown odds under-read HP loss about 2×, so 83–96% fights wipe, hard stays out of reach, and the best play is hit-and-run. It is hard, but the hardness comes from odds you can't trust more than from choices.

**Score: 6/10** for "good for the designer to play" (round 6 scored 7; this round's other playtest, seed 106, scored 6).
