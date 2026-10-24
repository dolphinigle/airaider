# Playtest: the core loop (steps 2–3), 2026-10-25

Played by hand through the text UI only (`npm run -s cli -- new --mode campaign`, then `do`). Every base decision was made by hand. Fights were played by hand at key moments and auto-played otherwise.
- Campaign 1: seed 11, weeks 1–13 (12 weeks played). Save: `saves/pt1.json`, with week checkpoints in `saves/pt1-w*.json`.
- Campaign 2: seed 23, weeks 1–4. Save: `saves/pt2.json`.

**Tally:** 17 quests, 14 wins, 3 retreats, no wipes, 1 death on the main line (2 more in a branch I replayed after a bug fix). Every system was used:
- the board, the reserve and a deed;
- squads of 3 and of 4, with formation changes between nodes;
- Short, Medium and Long quests, checks and the ??? reveal;
- retreats between nodes and inside a fight;
- the Infirmary and the Tavern;
- Training Hall level ups, including four Lv 3 picks;
- tickets, hiring and the Merchant;
- the Forge (buy material, then forge) and the Mine;
- Prestige II, III and IV, and the Barracks upgrade.

## Week log

**Campaign 1 (seed 11)**
- W1: won Crooked Manor (Lv 1 Short); Drax and Howl reached Lv 2. Hired Throk (★½) from the quest ticket and pulled the free ticket (Imani).
- W2: found the reserve bug (B1). Won Frozen Harbor (2★). Bought Prestige II and hired Imani.
- W3: Throk to the Infirmary. Won Broken Sewers (material ticket). Drax's Lv 3 pick was blind (B2) and took Executioner.
- W4: won Broken Old Fort with the reserve juggled. Howl picked Shooting. Bought Arcane iron. The 3-trait Masterwork material expired unbought, too costly.
- W5: won Crooked Old Fort (Lv 3), the 5th win. Bought Prestige III. Throk picked Carousing, the squad's first heal.
- W6: the deed (2★ Medium). The front line was on Death's Door by node 4, and the room opened with 3 foe crits in round 1, so I retreated (+20 stress × 4).
- W7: Drax and Howl to the Tavern. Won Watchtower (Short, 3 mercs). Purr took Holy ★★★★★ and Imani took Performance.
- W8: won the deed (Red Sewers, 2★ Medium). Bought Prestige IV. Forged the Arcane kit for Purr (★½, no mods).
- W9: won Frozen Mine (Lv 3 Medium), but Throk died in the room: Death's Door, then 3 more hits; the room had a 5★ Hexer with 3 mods. Bought a ticket and hired Eirik (Lv 1).
- W10: won Lost Market Town (Lv 4, 3★ Medium). Forged a Lv 3 ★★ kit for Drax (+1 STR) and bought Serene iron.
- W11: Purr to the Tavern. Won Red Sewers (Lv 2 Medium); a hone dropped. Hired Tendai, and the Barracks were full (6).
- W12: Long quest (Lv 4). The first try had both Lv 1–3 mercs dead by node 5 (B4, auto-policy friendly fire). I replayed after the fix: Eirik on Death's Door with Bleed, so I retreated. I also found the Beneath-me trap on the Lv 1 quest (B3).
- W13: Howl to the Tavern. Burning Mine (2★ Medium): Drax was on Death's Door after the ??? node, so I retreated before the room. Upgraded the Barracks (126g). Roster stress: 84 / 73 / 73 / 56 / 54 / 23.

**Campaign 2 (seed 23)**
- W1–W4: four Short wins. Prestige II in week 2, two hires, and two Lv 3 picks with the new labels. Gold at each week's end ranged from 10 to 68. The early game is smooth.

## Bugs found and fixed (regression tests in test/playtest-step3.test.ts)

- **B1. Reserving over the reserve deleted the old quest.** You couldn't take your reserved quest and reserve a new one in the same week, so the slot was wasted in exactly the weeks you cash it in. Fix: the old quest goes back on the board unreserved; it can still be taken this week and expires at week end (D-0122). campaign.test updated.
- **B2. The Lv 3 / Lv 5 skill pick was blind.** The choice gave only the skill name, and the merc screen still said "hidden until then" at the pick. Now the label reads like `learn Holy ★★★★★ (first card: Smite)`, and the merc screen lists all 3 offers with each first card's full text (D-0104: hidden *until then*). Engine: `pickOffer`.
- **B3. Beneath me was unannounced, and its stress was raised twice.** Lv 4 mercs on a Lv 1 quest took +38 stress at node 1: its own 50% increased stress applied to the 25. Nothing in the preview warned of it, and no line explained it. Fixes:
  - the per-node stress is now the flat 25 / 50 (D-0105);
  - departure prints "😤 X and Y think a Lv 1 job is beneath them…";
  - the quest preview names every merc it would hit, and roster lines carry a 😤 beneath me tag.
- **B4. A cleanse that costs HP was offered on clean allies.** Cauterize Wounds (hurt the ally + cleanse) was offered alone on allies with no ailment. Its preview hid the hurt. The auto policy burned Tendai every round until he died. Fixes:
  - alone (no foe in reach), a cleanse with an HP price is offered only on allies with an ailment;
  - every rider with `hurt` now says "hurts the ally (20% Fire)" in its preview.
- **B5. Text: "A orc monk", "with a unarmed skill".** Now "An orc monk", "an unarmed skill" (`T.an`).
- **B6. CLI screens left out two numbers.** The Forge listed materials without the forge price whenever you couldn't afford it, and a waiting recruit showed a hire price with no hire choice and no reason. Now every material shows `forge 43g`, and a blocked hire says why ("can't hire: the Barracks are full (6 beds)").

## Bugs and rough edges left open

- **Check stakes are shown only after the roll.** quests.md: "the node's text names one outcome each way". The preview shows the skill, heads and best goer, but not what a fail costs (−20% HP, +15 stress or +1★). In W1 I walked a 4-HP Purr into a check whose fail could have put her on Death's Door. → Q1.
- **Fail lines don't match their outcome:** "Howl snaps a pick and cuts a hand" with the +1★ outcome. Fallback lines are per skill; step 4's AI fixes this if the outcome is dealt to it.
- **Fallback text repeats:**
  - 3 "Silent …" titles on one board (week 6);
  - "Old Fort" titles in most weeks;
  - the same check line every time a skill comes up;
  - recruit lines reused ("Got thrown out of the guild" twice);
  - two catfolk named Purr.
  
  Step 4 replaces all of it; for now a cheap fix would be dealing adjectives without repeats on the board.
- **Small UI issues:**
  - Board numbers shift after a reserve: q3 becomes q2, and a chained `do r1 q3` misfires.
  - Reserving a "this week" quest is a dead choice.
  - Dead mercs stay in every roster list.
  - Foe speeds print with decimals ("Cultist Hexer 4.6").
- **Support cards are labelled with their rider's skill:** "Taunt (Unarmed)" is a Defender card, so Imani appeared to have no Defender card.
- **The auto-equip drops cards silently.** After a new skill or level, Throk lost Smite (his only ranged hit) for Healing Flask, and Purr's Holy Smite was never equipped. The level-up lines don't say what left the four. Throk then had nothing to do at rank 3.
- **Not checked:** whether the preview damage on a Warded foe accounts for Ward (Ward blocked the status, as it should).

## Economy

- **Gold is tight but alive.** I ended almost every week at 6–35 gold with things left unbought. Income at Lv 1–2 was 30–58 per Short; at Lv 3–4 it was 96–127 per Medium (retreats 76–105).
- **The first three weeks feel right.** Level ups (13–15g) and a hire (25–44g) fit one quest's pay.
- **From Prestige III the bills pile up:**
  - a ticket plus its hire costs about 84g;
  - a Tavern visit costs 44g, about 40% of a Medium;
  - a forge costs 43–59g plus a 19–38g material;
  - a building level costs 126g, more than a whole quest.
- **Stress outruns recovery (confirms the step-3 finding, by hand).** On-level Medium quests at Lv 3–4 grind the front two ranks: no HP comes back between nodes, and heals are tiny. So the squad reaches the ROOM with the front at 0–40% HP. The choice is retreat (+20 stress to all 4, +80 in total) or deaths. I retreated 3 of 7 Mediums or Longs before or in the room. Rest (−8) and two Tavern seats at 44g can't keep up. By week 13 the roster averaged about 60 stress with 3 mercs above 70.
- **Healing barely exists:**
  - Heal All Allies previews 0–3 HP per ally, under the 7.5% area cap;
  - Healing Flask is 1 per quest.
  
  So Death's Door is close to final: every Bleed or Poison tick is an injury, so a merc on Death's Door with any ailment dies in 2–3 turns unless you retreat. It killed Throk on the main line, and Eirik and Tendai in the branch. This is the owed "attrition: healing" item, and it shapes everything else.
- **The roster can't rotate.** From Prestige III every quest takes 4. With 6 beds that leaves 2 sitting out, often 1 because of Tavern bookings. "Aim for a roster of 8" needs Barracks Lv 2, 126g at company Lv 4, which I could afford only in week 13. With 5 living mercs (week 10) everyone went every week.
- **Lv 1 recruits put a trap on the board.** A Lv 1 recruit in a Lv 4 company makes the bottom slot a Lv 1 quest, and Beneath me makes that quest poison for everyone else. So the board is effectively 2 quests, and the recruit can't be levelled safely either. → Q4.
- **Gear:**
  - The kit cap starts to bite around Lv 3 (Throk's coins were at cap 14 on a Lv 1 kit).
  - Most material tickets expired unbought: buying plus forging costs about a week's pay.
  - Mine tickets come at Lv 4 while the Forge Lv 1 caps kits at Lv 3.
  - A ★½ material forged a kit with no mods (60/40 → 90/10 interpolated), a let-down after paying 67g.
  - The hone costs 175g at the Merchant plus 1.5 P to use, so I never used one.
- **Prestige IV unlocks only building levels and a title.** A company that can't afford Lv 2 buildings gets nothing from it but the deed, so it plays as a pure gold sink. Still worth buying early, since the price follows the top merc's level.

## Fun notes

- **The board creates real decisions,** once B1 was fixed. Examples: reserving the 3-week Long while cashing in the old reserve, or the deed quest versus a safe one. "Reserve the long one, take the expiring one" became a small weekly puzzle.
- **The ROOM at the end of a Medium is the best moment in the loop.** You look at four HP bars and choose between the room and +80 stress. Two of my retreats were real dilemmas, and the deed win in W8 after a near-wipe felt great.
- **Level ups feel good now that the pick is visible.** Purr's Holy ★★★★★, Throk taking Carousing to get the squad's only heal, Torvald's Lightning ★★★★½. This is the first moment a merc gets a personality.
- **Recruits feel flat.** Most pulls are 1★ farmers or labourers with INT 7–8. They join at Lv 1 into a Lv 4 company (see the economy), and the flavour line repeats. The ★★★ recruit ticket on the 3★ Long was the most exciting reward on any board.
- **INT 9 or lower misses the first level up by a hair.** 97/100, 94/100, 97/100: I saw it 5 times. It reads like a bug to a player. → Q3.
- **Formation is a chore with mages.** Advancing cards (Twin Bolt, Close Fire Sweep) pull mages to rank 1. I reordered between nodes in almost every quest, and a squad of mages leaves a mage tanking at rank 1 (Eirik at 3 HP twice).
- **Checks feel right:** 36–87%, all three pass kinds seen, and the ??? reveal worked. The Beneath-me stress was the nastiest surprise; fixed (B3).

Screen excerpt (the Lv 3 pick after B2):
```
   1. [lv2a] Level up Purr to Lv 3 (15 gold), learn Holy ★★★★★ (first card: Smite)
   2. [lv2b] Level up Purr to Lv 3 (15 gold), learn Unarmed ★★★★★ (first card: Grapple)
   3. [lv2c] Level up Purr to Lv 3 (15 gold), learn Polearm ★★★★ (first card: Advancing Back-Rank Thrust)
```
Screen excerpt (the room decision, W6):
```
  1. 🪓 Throk     ❤ 7/36 😰39
  2. 🔮 Howl      ❤ 23/30 😰27
  3. 🗡 Drax      ❤ 26/33 😰31
  4. 👊 Imani     ❤ 0/27 💀DEATH'S DOOR 😰18 🩹1/3 Sprained Wrist
   1. [go] On to node 5/5: ROOM
   5. [retreat] Retreat (keep what was found, +20 stress)
```

## Open questions for the designer

1. Should the quest preview show each check's pass and fail outcome before the squad departs? Today they appear only when rolled.
2. Healing and attrition: no HP between nodes, a 7.5% cap on area heals, and Death's Door where every ailment tick is an injury. Together they make Medium rooms a retreat-or-die gate. Is that the intended texture, or should one of these give (bigger heals, HP back at the ??? node, ticks not injuring)?
3. INT below 10 means the first quest's 100 XP falls short of the 100 threshold (97, 94). Should quest XP round up to the threshold, or should INT's reduction stop at 100?
4. Board levels follow the bottom merc. One Lv 1 recruit makes a Lv 1 slot that triggers Beneath me for everyone else. Should the bottom slot ignore recruits far below the median, or should Beneath me count the squad's median?
5. Foe stars come from the level mix, not the quest's star, so a 1★ quest's room can hold a 5★ three-mod foe. Intended?
6. Squads of 4 from Prestige III against 6 beds and a 126g Barracks: should the Barracks start at 8 beds, or should squads of 4 wait until Tier IV?
