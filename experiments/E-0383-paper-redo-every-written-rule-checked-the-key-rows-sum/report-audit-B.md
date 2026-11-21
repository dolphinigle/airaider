# Paper audit B: D-1070 to D-1100, loot / captives / relics / Values (agent report, E-0383)

After D-1100 the paper's pull is still the engine's, rule for rule: the odds come from the engine's dump, the paper uses two draws and the flat share, and requests split the same way. The misses are around it. About 70 rules checked; 9 misses (6 substantive, 3 low).

A note on the `sum` indicator: of the 216 WP it flags at Lv 21, 112 is the squad's WP; the other 104 is the Morale staff's toggles (mStaff × base × tog, derive.mjs:94), missing by design. So a sum check has to count that slice.

## Misses, most severe first

1. **The 5★ Value band still uses D-1099's formula** (D-1096 §51: "5* is like a full nightmare gold reward"; §45: "extmreley, extmreley hard to get").
   - Paper: writes.mjs:92 and derive.mjs:223 use budget × COIN_SHARE.nightmare = 2,553. That equalled the coin only under D-1099's fitted split. Under D-1100 the coin is 58% of the reward, so the rule gives about 3,701.
   - Effect: the mean Lv 21 Material is 3,207, which makes it 5★, so nearly every Lv 19-21 nightmare Material clears the band.
   - Fix: band = quest('nightmare', 21).budget × 10 × quest('nightmare', 21).coin.
2. **keyRow counts every good a pull deals as a build material** (derive.mjs:106, :108, :619).
   - Prices are paid in wood / wood / planks + stone / iron + clay. Only 1 of the 6 tier-1 goods is wood, and none of the 23 tier-2 goods is.
   - Effect: if only build materials pay, progress at Lv 3/9/14/19 is 8.9/26.1/97.5/231, against the paper's 11.2/33.3/150/456; one price a tier becomes 44/174/975/4,626 gold, against 56/222/1,501/9,129.
   - Fix: qGot = payF × Σ_t goodsBy[t] × (build materials among the tier's goods / the tier's goods). What the other goods are worth is under Unsettled.
3. **The starting wood of 10 (D-1100 point 5) isn't built.** params has 4.44, and the next apply would overwrite a hand edit.
   - Fix: a tunable START_WOOD = 10; wood = max(START_WOOD, derived).
4. **The engine runs the ticket weights fitted before D-1100.** params has 0.0279 / 0.0241 / 0.199; the paper fits 0.0456 / 0.0495 / 0.453.
   - Effect: the engine deals 21.8 recruits, 9.1 captives and 88 Materials a game, against 29 / 14.5 / 141. It hid because `--check` only says "keys differ".
   - Fix: apply, and add an indicator that runs the model at the written weights.
5. **A loss loses more of the drops than the paper assumes.** One drop always sits on the boss node (board.ts:277) and is banked only on a win (run.ts:152), but the paper pays the pull × payF.
   - Effect: drops are overstated by up to 6% (medium), 14% (hard) and 22% (nightmare).
   - Fix: dropF = odds + (1 − odds) × lossKeep × E[(drops − 1) / drops].
6. **The Inn's and the Captive Market's k assumes they have no toggles** (derive.mjs:933). Both have three toggles, and the engine reads the full E (roster/index.ts:837).
   - Effect: at E 2.4 they give +686% at Lv 21, not 300%.
   - Fix: k = 3 / (11 × 2.4) = 0.114. The designer signed off 0.26 on the wrong premise, so this goes to them.
7. **Nightmare Mythic** is called 0.1% "(kept)", but it was 0.148%, and D-1100's fill-in rule gives 0.177%. Low.
8. **Two values for a Material made outside loot:** tickets.ts:178 uses easyReward / 2; value.ts:26 gives 30% since D-1100. Low.
9. **Stale text and dead code:**
   - Text: loot.md :10, :19, :24-28, :49, :72, :77; captives.md:75; relics.md §6 ("half in gold"); the params and tunables comments; loot/index.ts:10.
   - Dead: quest.unknownValue, innWork and the QG plumbing.

## Unsettled (to the designer)

- What a non-build good from loot is worth on the paper: home value as freed work, a Market sale, or only what a need eats. This decides miss 2.
- Lootboxes are still high after D-1100: 0.15-0.27 a quest on easy, about 0.48 on medium at Lv 2-6 ("too many lootboxes").
- An easy 2★ box can hold Rare or Epic things (+167% rarity inside, up to Mythic), against "max at uncommon".
- Decay comes from Morale only; the designer's example was "49% morale 49% prestige 2% decay".
- The outside Material's value fell from half to 30% of the easy reward.
- Tier-3 goods drop from Lv 2 (Claude's reading of the first tier step).

## Rulebook lines (rule · designer's words · row · check)

1. Flat gold share · "70% is gold, then 30% is GIVEN to the loot engine" · every quest and request · questGold = COIN_SHARE, and goldShare(d) matches.
2. Two draws · "two at most" · the pull · draws = 2.
3. Odds by difficulty · "easy: 90% common 10% uncommon …" · per word · difficultyOdds within 0.5 of the quoted numbers.
4. Base odds · "E and E+ are 2%", "R and R+ are 10%" · per word · the base sums by word.
5. Price multipliers · gold 1, goods 0.8, box 0.9, the rest 1.0 · the table · per-row equality.
6. Ticket counts a game · D-1098 point 37, D-1099 points 11 and 21 · the game · the model at the WRITTEN weights within 3% of 29 / half / 141.
7. Box rungs · "a week of progress where it lands" · Lv 1/6/11/16/21 · worth = row(L).progress × 10.
8. Ladder prizes · "keep its first two recruit prizes" · rungs · 2 recruits; later recruit prizes are boxes.
9. Inn rarity · "300% at 21" · Lv 21 at the Inn's real E · k × 11 × E(21) = 3.
10. Forge upgrades · "10% when fuly upgraded" · Lv 21 · ×1.1.
11. Value bands · "5* … full nightmare gold reward", "extmreley hard" · Lv 1/6/11/16 easy, Lv 21 nightmare coin · the bands, and the mean Lv 21 Material star at most 4.
12. Item levels · D-1097 points 9-12, 20, 25 · the levels named · itemLevel = the table.
13. Skill XP items ×5 · D-1097 point 32 · value = 5 × easyReward.
14. Ticket value · "10 for a one star, and 100 for a five star" · 10 + 22.5 × (star − 1).
15. Forge at tier 2 · D-1099 point 19 · buildTier = 2.
16. Manpower · D-1070, D-1081 · Lv 16 / 21 · 27 / 34; the limit 5/6/7/8 at Lv 1-4.
17. Level weeks · "1->2: one week. 2->3 two weeks. 3->4: four weeks." · weeks 1 / 2 / 4.
18. Effectiveness at Lv 21 · D-1079 · EFF[21] = 2.4.
19. Supply pay · D-1085 · the Supply multiplier = (1 + markup) / 2.
20. Starting wood · "10 wood" · start.stock.wood ≥ 10.
21. A loss and the drops · the engine's drop placement · the paper's drop factor = the engine's expected banked share.
22. Goods pay the goods part · D-1087 point 2 · the tier middles · only build materials offset the stall.
23. Easy is mostly gold and goods · "mostly just gold and goods" · easy at Lv 1-11 · in-kind value under 5% (now 0-2%).
