# Play log

## Week 1

**Starters, take 4** (`dice.mjs starters 1019230464 wolfkin:4`: Ulfar, Rask, Faelin) void: "reroll, dislike these".

**Starters, take 5** (seed 791857370: Ulfar Unarmed/Leadership, Hask W&S/Executioner, Mirri Polearm/Doctor) void: "reroll, dislike these".

**Starters, take 6** (seed 956417258: Ulfar HP 18 W&S/Warfare, Torvald, Sabra) void: "reroll until the 4* wolfkin rolls a two handed."

**Starters, take 7** (seed 123158153: Ulfar Two-handed + Doctor, Brokk, Amara) void: "dislike the two-handed doctor combination."

**Starters, take 8** (seed 250858971: Ulfar Two-handed + Retaliation, Caelan, Wren) void: "dislike ulfar traits". Designer: "body traits should be rarer, so most dont have, sometimes you have 1, having 2 is very rare" → D-0168; dice updated.

**Starters, take 9** (seed 63545624: Ulfar Two-handed + Retaliation, Patient, Proud; Corin; Grenna) void: "reroll again until ulfar gets the strong trait."

**Starters, take 10** (`dice.mjs starters 892978840 wolfkin:4`; 190 seeds tried for Ulfar = Two-handed, not Doctor, Strong; the other two unfiltered):
- **Ulfar**, wolfkin ♂ **4★** Monk · STR 12 DEX 9 INT 11 CHA 13 CON 11 LUK 13 · talents CHA, INT · HP 33 · Two-handed 5★ (Headsplitter: 110%, ranks 1–2 → foe 1; ◆ Lucky) · Leadership 3½★ (Forward, Pack!: all allies Emboldened for 1 attack (working: +25% damage), + Headsplitter at 70%; ◆ Quick → cd 1) · Intimidation 4★, Persuasion 4½★ · 💪 Strong, 💥 Reckless, 🐂 Stubborn
- **Takeshi**, human (eastern) ♂ 1★ Farmer · STR 12 DEX 10 INT 10 CHA 11 CON 11 LUK 8 · talents LUK, CHA · HP 33 · Polearm 1★ (Bleeding Thrust: 90% + Bleed, ranks 2–3 → foe 1–3) · Animal Companion 1★ (Shiro Drags: the dog pulls foe 2–3 forward 1, 50%, any rank) · Thievery, Survival · 🕊 Chaste, 💥 Reckless
- **Yuki**, human (eastern) ♀ 1★ Sailor · STR 10 DEX 8 INT 7 CHA 11 CON 11 LUK 8 · talents LUK, CHA · HP 33 · Holy 1★ (Smite: 60% any foe, any rank) · Doctor 1★ (Triage: heal 40% ×0.8, up to 100% more the more HP lost, ranks 2–4, no cd) · Persuasion, Perception · 🩹 Scarred, 🐂 Stubborn, 🙏 Humble, 💋 Lustful

Designer on D-0121 (support rides the merc's own attack at 70%), asked what "+ Headsplitter at 70%" was: "oh followup attack with default attack is a good idea yea." (Claude's call, now designer-endorsed.)

GAP-3 (working call): Bleed and the other damage statuses count as debuffs for "per debuff" effects.

**Board:** Toll Bridge Lv 1 ★ Short (33) · Wolfden Hollow Lv 1 ★ Medium (🎟 1★ recruit + 40) · Chapel of Ash Lv 1 ★★ Short (🎟 1★ material + 29).

**Week 1 pick:** Toll Bridge ("im scared so lets pick Toll Bridge"). Ranks (Claude's default, open to change): Ulfar [1], Takeshi [2], Yuki [3]. Reserve: asked.
- Fight 1 (hallway): Bridge Thug (Bruiser 22, Club 100% → merc 1–2) · Cutthroat (Skirmisher 8, Shiv 80% + Bleed) · Crossbowman (Striker 9, Bolt 100% any). R1 speed (`dice.mjs flip 1001`): Ulfar 6, Cutthroat 6, Thug 4, Crossbowman 4, Takeshi 3, Yuki 2.
- R1: Ulfar Headsplitter → Thug 10/13 heads, 12.3 (Thug 9.7). Cutthroat Shiv → Ulfar 5.2 + Bleed (Stubborn resist missed). Thug Club → Ulfar 6.6. Crossbowman Bolt → Ulfar 6.6 (target rolled 1 of 3). Ulfar 14.6/33: all three foes rolled him. Takeshi Bleeding Thrust → Cutthroat 7/13 heads, 6.4 (1.6 left); Bleed missed its 1-coin status flip.
- Designer: "do not have a 'mid fight' ai calls like that, too much work for now" (Claude had written a bandit bark mid-fight; D-0023 already says AI lines only before and after). Fights show numbers only from here.
- Designer asked: "damage is coin rolls right?" Yes: heads × power × bonuses; foes fixed.
- Designer: "in real game damage is just rounded i think, rounded up" → D-0169. Fight 1 re-stated in whole numbers: Thug 22 − 13 = 9; Ulfar 33 − 6 − 7 − 7 = 13, Bleed 2 a round; Cutthroat 8 − 7 = 1.
- Yuki Smite → Cutthroat 6/12 heads, 4: down. R2 speed: Takeshi 7, Ulfar 5, Yuki 4, Thug 4, Crossbowman 4.
- Designer: "for status effects etc, it should be like dakrest dungeon that it procs at start of turn" → D-0170.
- R2: Takeshi Shiro Drags → Crossbowman 7/12 heads, 4 (5 left), pulled to rank 1. Designer's read: "crossbowman should be weak at front right?" Yes (D-0118: kit usable from its own ranks; out of position it spends the turn moving). Working: moves always land, no flip. Ulfar Bleed tick 2 → 11.
- R2 cont.: Ulfar Headsplitter → Crossbowman 9 heads, 12: down. Yuki Triage → Ulfar 3 (11 → 14). Thug Club → Takeshi 7 (26).
- R3 (speed Yuki 6, Thug 4, Takeshi 3, Ulfar 2): Yuki Triage → Ulfar 3 (17). Thug → Ulfar 7 (10). Takeshi Thrust → Thug 8 (1 left; Bleed missed again: 0 of 3 status flips landed at skill Lv 1). Ulfar Bleed 2 (8), Headsplitter kills. **Fight 1 won**, no downs, no stress.
- Breather +15%: Ulfar 13/33, Takeshi 31/33, Yuki 33/33. Working (GAP-4): statuses end with the fight.
- 💬 INTIMIDATION (Ulfar, 14 coins vs T 5): 7 heads ✔ → the far-end bandits start fight 2 Weakened (1 round).
- Observation: at skill Lv 1 a status lands on one coin (≈50%); Takeshi's Bleed missed 3 of 3. Feels bad on a skill whose identity is Bleed; balance pass.
- Fight 2 (hallway): Shieldman (Guard 25, Shield Bash 80% → merc 1, from rank 1 only) · Cutthroat (8) · Lookout (Marker 9, Spot! Mark shown; Sling 70% any merc, defined when first used). All Weakened R1 (check pass). R1 speed: Takeshi 7, Ulfar 6, Cutthroat 6, Yuki 5, Lookout 5, Shieldman 3.
- R1: Takeshi Shiro Drags → Cutthroat 2 (6), pulled to rank 1, Shieldman out of position. Ulfar Forward, Pack! (Takeshi, Yuki Emboldened) + Headsplitter 70% → Cutthroat 8: down. The Shieldman stepped back into rank 1, undoing the pull → designer: "should we have corpses like in darkest dungeon?" → "yea lets add it. it has 50% hp. we can later add skills that interact with corpse" + "kill by non direct damage doesnt leave corpse yea" → **D-0171** (supersedes D-0041, D-0119's no-corpses line). Applied from this kill: Cutthroat corpse 4 at rank 1.
- Yuki Triage → Ulfar 3 (16). Lookout Spot! → Ulfar Marked (resist missed). Shieldman spends its turn swapping past the corpse to rank 1.
- R2 speed: Lookout 5, Takeshi 3 (DEX 10), Ulfar 3, Shieldman 3, Yuki 1. Lookout Sling → Ulfar 6 (10). Shown: Shield Bash → Ulfar ≈ 7.
- Kit gap (Claude): foe kits were shown by target only; "from" ranks and the Marker's attack were fixed on first use. The engine must show full kits up front.
- Designer: "the 15% hp recovery after each fight should be deleted" → **D-0172** (supersedes D-0121, D-0165; Death's Door persists after a fight until healed, Claude's working call to confirm). Applied from now (fight 1's breather stands: Ulfar would be at 5, not 10).
- Designer asked: "first few quests with only 3 mercs should probably only have two fight nodes right?" Short already has 2; Claude proposes 3-merc squads get Short only, Medium from squads of 4 (asked).
- Takeshi (Emboldened) Bleeding Thrust → Lookout 5/13 heads, 6 (3 left); Bleed missed (0 of 4 now).
- Designer: "agree. squad of 3 only get short quests." → **D-0173** (supersedes D-0172). Wolfden Hollow re-dealt as a Short when the board next shows. Death's Door persisting after a fight stays Claude's working call.
- Ulfar Headsplitter → Shieldman 5/13 heads, 7 (18 left).
- Shieldman Shield Bash → Ulfar 7 (3/33).
- Designer: "corpse hp should be 25% yea 50% is too much" → **D-0174** (supersedes D-0171). Live corpse 4 → 2.
- Yuki Smite → Lookout 2/12 heads, 2 (1 left; a 7% miss). R3 speed: Yuki 6, Lookout 5, Takeshi 4, Shieldman 3, Ulfar 2. Yuki Smite → Lookout 3: down (corpse 3).
- Designer caught a Claude slip: Shiro Drags on the 2-HP corpse would destroy it before the pull ("shiro drags doesnt work right because itll kill the corpse?"). Rule (D-0171 as written): damage first, so a pull/push on a corpse works only if the hit leaves it standing.
- Takeshi Thrust → Shieldman 8 (10 left), Bleed missed (0 of 5). Shieldman Bash → Ulfar 7: **Death's Door**, injury 1 Shaken. Stress: Ulfar +10, Takeshi +15, Yuki +15 (working: entering Death's Door counts as "downed").
- Claude slip: retreat gold after fight 1 + check is 2/3 of 35 = 23, not 12 (the check is a node).
- Designer: "you learn new skills from leveling the skill at 1, 2, 4, 7, 10 instead of 1, 3, 5, 7, 9" → **D-0175**.
  Why (designer): "so that once the first quest is completed and you level up for the first time you can get a full set of 4 skills". Working (Claude): both battle skills reach Lv 2 at that first level up, used or not (E-0010 catch-up).
- Ulfar (Death's Door, −25%) Headsplitter → Shieldman 10/13 heads, 10: down (a 9% roll). **Fight 2 won. Toll Bridge complete:** +35 💰 (33 × 1.05 squad CHA) → 135. Deed II 1/2.
- End state: Ulfar 0/33 on Death's Door, 1 injury (Shaken), stress 10 · Takeshi 31/33, 15 · Yuki 33/33, 15. All three reach Lv 2 (1 quest at level); level up 13 each (0.10 × P(2), rounded up).
- Level-up rolls (scratch lvl.mjs seed 1027): Ulfar +STR +CHA +LUK (13/14/14) · Takeshi +CHA +LUK +STR (13/12/9) · Yuki +LUK +CHA +INT (8/12/9). New abilities at skill Lv 2 (D-0175), Claude-as-AI picks from 3 dealt: Ulfar Three-Foe Cleave (Two-handed, over Swing Through on Kill, Stunning Blow) + Calm Ally (Leadership) · Takeshi Advancing Lunge (Polearm) + Pet Weakening Attack (Animal Companion) · Yuki Heal All Allies (Holy, 35% each, ranks 3–4, cd 2) + Bandage Ally (Doctor, Regen + removes Bleed; ◆ Calming).
- Reserve was asked twice, never picked: Wolfden Hollow and Chapel of Ash expire.
- Designer: "after first quest you should get a (part of tutorial?) recruit ticket." → **D-0176**. Pulled (`dice.mjs recruit 442069077`, new command): Zuri, human (southern) ♀ 1★ Doctor · STR 11 DEX 9 INT 11 CHA 10 CON 9 LUK 8 · talents INT, LUK · HP 27 · Single Weapon 1★ (Slash: 90%, ranks 1–3 → foe 1–2) · Doctor 1★ (Bandage Ally, Claude-as-AI over the dealt Cure Debuffs and Cure Damage Statuses) · Streetwise, Thievery · 🍂 Frail, 👑 Proud.
- Found: the hire price uses the roster's median level, so hiring before pressing level ups is cheaper (25 at median Lv 1 vs 32 at Lv 2). A small exploit; the balance pass could price by the level after pending level ups.
- Designer: "this ticket should be a generic ticket": no quest line, like the Merchant's; Zuri keeps her rolls, the bridge line is dropped.
