# Quests, tickets and Materials
The weekly board of three quests, the value budget and its rewards, the run, injuries, tickets (Unknowns) and their one reveal, Materials (forged in forge.md), and the Market.

Every number on this page is a starting sketch that testing may change (D-0321). Week order: [loop.md](loop.md). Fights, foes, HP and abilities: [combat.md](combat.md). The merc card, injuries as traits, the pickers for mercs and Materials, relics and slots: [mercs.md](mercs.md). Forging Materials into relics: [forge.md](forge.md). Buildings, Jobs, effectiveness and goods: [base.md](base.md). The AI calls for the card, the run and the reveals: [ui-ai.md](ui-ai.md). Research that unlocks the Market: [prestige.md](prestige.md).

## Beside the quest: the Contracts Office board (D-0405, D-0428)

The [Contracts Office board](requests.md) holds the weekly offers beside the one big quest: Supply, Merc loan, Relic buyer and Captive buyer (D-0405, D-0418, D-0428). Thrall loans, competitions, prisoner loans and War Room leanings stay cut (D-0390 point 5, D-0405, D-0428). [Training](training.md) records the trainer/student rows, the captive skill lessons and the real/effective-unit-level and independent-skill rules (D-0389, D-0405, D-0428). Required result flavor remains in the existing weekly report. Factions after v5; rejected types stay rejected.

## The board

- **Three quests a week: one easy, one medium, one hard** (D-0305).
- **The world level sets the board** (D-0507 item 1, D-0520, D-0521): the land's threat grows with the base's progress, not with the squad: world = round(5 + Prestige rungs paid ÷ 5), held to the board squad's fighting level − 2 at the lowest and + 1 at the highest (levels 1 to 25; D-0522: 5, not Fable's 4, which left the world under the competent squad in weeks 31-120 and the board a level easy, E-0177). The cards sit at world − 1, world and world + 1. A squad behind the world (one level under) still meets an easy card at its own level that pays more than before; a squad that outgrew its base meets a sure, poorer board, and paying Prestige raises the pay. The board's header shows it in one line: "🛡 Threat Lv 7 · your band Lv 8 · rises in 3 rungs" (green when the band is at or above the threat, amber one under; "held to your band" while the clamp holds it), its tip "The land's threat grows with your Prestige; quests are set to it." The AI never sets the level.
- **Skipping eases the threat** (D-0750, the designer: "if you skip on quests, it should drop threat level by 1 next week (and raise again after ocne you do. threat level keeps dropping otherwise)", "(this is safeguard against spiral of doom)"; built): `QuestState.skipped` counts the weeks in a row ended with no quest sent (none picked or the squad not full); the board is made at world − skipped, never below Lv 1, each card marking `eased`. The week a quest is sent resets it, so the board after it is back at the current threat. With the preload (D-0721) the copy resolves the week first, so the prepared board carries the right count. In the open: the threat line reads "Threat Lv 5, eased to Lv 3: no quest for 2 weeks · your band …", and the End week popup and `do end` say "No quest this week: next week's quests ease by one level (to Lv N)". An eased quest pays what its own level pays. The auto-player is unchanged: it takes the best quest it wins at least 60% (`minWin`) and skips only when none qualifies, so it rests only when its band cannot win, and then takes the easier board.
- **One quest a week, or none.** The player sends one squad on one quest; skipping is a legitimate choice, and the whole roster stays on home jobs (D-0289, D-0305).
- **Difficulty rises with quest level** through the foes' level table; battle mods do not ramp (D-0297). Detail: [combat.md](combat.md).
- **Squad size grows 1 → 2 → 3** over the game, set on the card (D-0293). A merc with no battle skill may go, for checks (D-0308), and fights with its two weak abilities (D-0331).
- **The engine works without the AI:** difficulty, level, length and rewards are the engine's; the AI only picks from the engine's deals and writes (D-0289, D-0310, D-0321).

## The quest card

The card shows, before the pick (D-0305, D-0310):
- **Difficulty** (easy, medium, hard), **level**, **star** and **squad size**.
- **Family** (Humanoid, Beast, Undead, Construct, Eldritch, Unknown) with its Weak and Resist (D-0310).
- **Battle mods** of its fights (D-0295, D-0310).
- **Each check's skill**, so a check that can fail the quest is answerable (D-0305).
- **Drops** (each Unknown and goods bundle, with the node it sits on) and the **gold** (D-0305).
- **Length:** the line of nodes, fights and checks in order (D-0305).
- **No branches and no "???" nodes** in v5 (D-0305).

## The value budget

- **Every reward has a value; a quest has a value budget** set by its level, star and length (D-0305). Values are in the one value unit pegged to gold (D-0321).
- **Starting sketch (v4's formula):** V = P(L) × star factor × 0.25 × fights (the boss counts 2), with P(L) = 100 × (1 + 0.25(L − 1)) and star factor 0.6 / 0.8 / 1 / 1.25 / 1.5 for 1★–5★; v4's risk factor is dropped, since length now comes with difficulty (D-0305; the balancer's). The budget in play, in weeks of the squad's home work, and the Unknown prices and forge cost are balance.md's.
- **The engine rolls the drops first, takes their value out of the budget, and pays the rest as gold** (D-0305).
- **Three reward kinds** (D-0305):
  - **Gold**, at full value.
  - **Unknowns:** Strangers (recruits, captives) and Unidentified items (materials). Priced from v4's curve as a start: value R(1★) × 1.686 per half star above 1★, rising with level (D-0305; the balancer's).
  - **Goods:** a bulk amount of one good. **Goods are discounted in the budget:** a quest pays more goods than the same value would make at home (sketch: goods count at 50% of their value, so a quest pays 2×) (D-0305).
- **Harder quests pay more** (D-0321): the difficulty's budget factor and a higher level raise the budget. A harder quest is no longer a longer line (D-0604): its pay sits on fewer nodes.
- **Squad CHA and Temperate/Greedy traits adjust the quest's gold,** on top of the budget (D-0298). Detail: [mercs.md](mercs.md).

## The War Room

- **The War Room has no Job; its effectiveness raises board quality, not the number of quests** (D-0300, D-0305). It needs no worker and consumes nothing (D-0300).
- **Board quality** means a richer board: higher level, star and budgets. There is no separate harder-quest unlock (D-0300, D-0305). How it is rolled: Open details.
- **Reward targeting (War Room T2)** (D-0300, D-0305):
  - The player ticks reward kinds and, for goods, names one wanted good.
  - **Targeting applies only to next week's board** (D-0305).
  - **It is a guarantee:** one quest on next week's board carries the wanted drop, inside that quest's budget. The targeted drop is rolled first and its value comes out of the budget (shrunk to fit). The quest it lands on is one of the three at random (D-0305; NOW build notes).
  - **Ticked kinds only tilt the other drops;** they pick the kind, never the exact item or its roll (D-0289, D-0305).
- **Current targeting has no person gender/trait/skill filter.** D-0389 accepts War Room-unlocked costly ticket leanings so a player can pursue a request candidate; that capability is not implemented.

## A run

- **A quest is a line of fights and checks that resolves on its own, one event after another;** nothing waits for a click (D-0289, D-0305). The squad walks from the left; foes or obstacles come from the right (D-0320).
- **Three fights only on a hard quest; the difficulty is still mostly the enemy budget** (D-0644, the designer: "quests are still too long. make the medium ones two fights instead of three. reserve three for long / hard quest"; amends D-0604's "harder quests should have LESS combat nodes"). Easy 2 fights + 1 check, medium 2 fights + 2 checks, hard 3 fights + 1 check; the last fight holds the boss (D-0305, D-0310). Before D-0644 (D-0604): easy 3 + 1, medium 2 + 2, hard 2 + 1. Every quest keeps two fights. Before D-0604: easy 2 fights + 1 check, medium 3 + 2, hard 4 + 2.
- **The enemy budget** (D-0604; `P.quest.enemyBudget`, `bossShare`): one number a difficulty, how much foe the whole quest holds, in **plain fights**: a plain fight is the quest level's table row of foe HP and damage × the squad size (with the battle mods' threat, the squad-size factor and the two foe scales, as every fight; balance.md "Foes by quest level"). The budget is shared over the quest's fights: each normal fight takes budget ÷ (normal fights + bossShare), the boss fight bossShare of that, on HP and damage together. Easy 1.9, medium 2.3, hard **2.75** (D-0792, E-0350: 2.8 -> 2.75 after the decay retune; 2.8 read 43% in bench weeks 41-80, 2.7 read 67%), bossShare 1.2 (E-0240, refitted for D-0644's 2 / 2 / 3 fights so the odds stay where the game had them: won 97-100 / 92-94 / 89%, hard's shown odds 53-54%; before: 2.7 / 2.4 / 2.4 for 3 / 2 / 2 fights, E-0217, E-0220). In each fight: a normal fight's foes are × 0.86 on easy, × 1.05 on medium and × 0.86 on hard (a level up besides; × 0.88 at 2.8), the boss fight's × 1.2 of that: a hard quest's fights are each a little smaller than a medium's, and there are three of them. It replaces `difficultyThreat` (easy 1, medium 0.97, hard 0.92 a fight) and the boss fight's HP × 1.4.
- **Fights** are autobattles; HP carries between fights. Detail: [combat.md](combat.md) (D-0293, D-0305, D-0315).
- **Checks name one skill; the engine sends the squad's best merc** for it (D-0305, D-0308). The check's skill gains XP (D-0298).
- **A check has immediate impact only:** its outcome is one of the quest fails, the reward shrinks, or the reward grows. No buff or debuff carries to a later fight (D-0305).
- **Drops sit on nodes;** passing a node banks its drop (D-0305).
- **No Retreat** (D-0730, the designer: "remove retreat. its not working anyways."): a quest sent plays to its end. A run that ends early (a wipe, a failed quest-ending check, a fight past the hard stop) keeps what was found plus the gold of the fights cleared (D-0289, D-0308).
- **Win:** the full reward. **Wipe** (every goer at 0 HP): the quest ends (D-0305).

## Injuries and healing

- **A merc at 0 HP is out of the fight and takes 1 injury;** it comes back with 1 HP in the next fight. No Death's Door (D-0305).
- **At most 3 injuries; the 4th kills** (D-0305). The injury count always shows. Injury traits: [mercs.md](mercs.md).
- **After each fight in a run, every merc in the squad heals a fixed share of max HP** (sketch 15%; the downed from their 1 HP); injuries stay (D-0324). The autobattler stays light on healing (D-0293).
- **HP heals fully when the squad comes home; injuries stay until treated** (D-0305, D-0450). **Medicine shortage** (D-0451, built): from week 1, if every Medicine good is out of stock when the squad comes home, the wounded do not heal that week and carry their HP into the next quest; the Week plan and the home report say "no medicine: the wounded stay wounded", and the squad picker and the shown odds read the carried HP ([mercs.md](mercs.md) "Injuries and death").
- **The Infirmary's Patient bed heals one injury a week as long as its fee is paid, as in Darkest Dungeon** (D-0671, built: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon"): an injured merc in a Patient slot (max 2) heals its oldest injury each week the treatment fee is paid; no work is counted toward an injury and no Doctor is needed (the Doctor is the Medicine need's staff, as a server is a Tavern's). Detail: [base.md](base.md).
- **The treatment fee** (D-0662, D-0670, built): a base plus a part a merc level (`P.roster.healFee`: 15 + 8 × level, the balancer's: [balance.md](balance.md)). Short of the gold, the injury stays, the merc keeps its bed, and it heals the first week the fee can be paid ("Ines's Cracked Ribs is ready to heal: 40 gold short"). The fee shows in the open on the Infirmary (each Patient, "can't pay" when short; the line "A bed heals one injury a week for its fee. The Doctor serves Medicine."), on the merc's card beside its injuries and in the End week popup ("treatment −N" in the expected gold; an unpaid heal on its own line); the report lists each fee paid.

## Tickets: Unknowns

- **One ticket system for recruits, captives and materials** (D-0300, D-0304, D-0427). There are no relic tickets: a relic is a forged Material (D-0427).
- **A ticket is a real thing you haven't met yet** (D-0304):
  - recruit and captive tickets are **Strangers**, people you **Meet**;
  - material tickets are **Unidentified** items you **Identify** (D-0427).
- **"Ticket" is the design name; the game says what the unknown is** ("Stranger (recruit) ★★: a drifter from the salt marsh"; D-0467: the words name no trait the chips lack). The inventory tab is **Unknowns** (D-0304).
- **A ticket carries a kind, a star, a level, its leans and a text line** (D-0300, D-0304, D-0466). The text is flavor beside the lean chips, never the source of a fact (D-0467): the template line names only the Guaranteed leans, and the reveal never contradicts it (D-0304, D-0472 item 9).
- **A ticket is its leans** (D-0466, D-0467): (group, name, optional star, strength: Guaranteed 100%, Probably 75%, Maybe 40%), shown as chips beside the flavor text; the engine rolls them first and the AI writes flavor around them. A starred lean that applies is a floor on the one fixed curve (stars below it removed, D-0464). The board's, Inn's, Market's or drop's star roll is the ticket's quality: it sets how many leans and how strong (a 1★ quality is a plain ticket, no leans). A unit ticket's star is computed from its leans, a label only (D-0464 item 2); a Material's star is inherent (it becomes Craftsmanship) and only a Material's reveal climbs v4's pull ladder, upward, never downward (D-0304, D-0466 item 8); Strangers and captives have none. Build readings: D-0472. Stop chances at each step (sketch, v4): 1★ 50% · 1½★ 60% · 2★ 70% · 2½★ 52% · 3★ 70% · 3½★ 75% · 4★ 80% · 4½★ 85% · 5★ 100%.
- **Sources** (D-0300, D-0304): recruit Strangers from the Inn, quests and the Market; captive and material Unknowns from quests and the Market only, each only once the feature that uses it is unlocked (D-0426). **Captive tickets appear only once the pens are built** (the Captives' Yard, Claude's reading) and are common from then on; a good captive is the rare part (D-0428). Materials stay rare and gated by the forge (D-0427). No home Job makes them.

### The reveal

- **Revealing is instant in game time;** the only wait is the AI. Several run at once while the player does other things (D-0289, D-0304).
- **Every reveal is one operation with one picker** (D-0304):
  1. The engine rolls the numbers: the leans first (D-0466), a Material's star (the ladder), how many graded picks, each pick's stars (one fixed curve, a lean that applied a floor, D-0464; a Material's capped by the level), the always-there parts, and **one wild pick, completely random**.
  2. The engine deals about 2 × the remaining count from the kind's pool, plain random, filtered by its rules; binary traits are dealt with a hidden rarity weight.
  3. **One AI call** reads the ticket's text and seed nouns, picks from the deals and names the thing. Without the AI, the engine's deal stands.
- **What each kind rolls:** mercs and captives, Materials: [mercs.md](mercs.md). What a Material becomes: Materials, below.
- **After the reveal** (D-0300, D-0304): a recruit is hired (needs a free Dormitory room) or passed; a captive is kept (needs a free pen), sold or passed, and can later be upgraded to a thrall (a free cell and a gold fee; [mercs.md](mercs.md), D-0428); a material becomes an identified Material.

### Rare finds (D-0426 item 4)

- **A rare find gets a clear reveal moment in both UIs** (D-0426: "Each rare find gets a clear reveal"): a material Unknown or a recruit or captive Unknown whose ticket star (computed from its leans, D-0466 item 4) is 2★ or more when it comes home from a quest (the Reward screen shows it too) or an event gives it free; every Material identified and every recruit or captive met with a best skill star of 4★ or more (its unit star, D-0464 item 2; D-0472 item 10); every Prestige prize (prestige.md "The ladder"). The engine words a short headline ("A 4★ Material!", "A rare find: a material Unknown!", "A Prestige prize: a 3★ relic!"); the text UI prints it framed, the GUI shows it as a card above the screen until closed, with the thing's name and line as they stand now (the AI's name and flavor line, once it lands; the headline never waits on the AI). The Unknowns list marks a rare Unknown. Thresholds `P.finds`; Claude's reading.

### The Inn

- **The Inn requires research before building (D-0352).** Building it at T1 includes its first and only Recruiter slot (D-0349). Ticket reveal/hiring works without the Inn; the staffed Inn is a source of weekly tickets.
- **The Inn's Recruiter (Leadership, max 1) ends each staffed week with recruit Strangers** (D-0300). Unstaffed, it makes none (D-0300).
- **The Inn's effectiveness raises recruit quality, not their number:** its output shifts the odds of the Strangers' quality star upward (D-0300), and the quality sets the ticket's lean budget: more and stronger leans (D-0466 item 7, D-0472 item 1). Starting sketch: v4's Merchant star odds table as the quality rows (1★ 90%, 1½★ 8%, 2★ 2% at the lowest row), one row up per point of output above 1 (E × the Recruiter's W, so the Recruiter's Leadership counts too); never a 5★ quality.
- **Inn toggles:** wood T2, beer T3, feast T4, each raising effectiveness (D-0300).
- **The Wanted notice (the Inn's tier-1 upgrade, D-0669, D-0690, D-0712):** bought like any first upgrade (Prestige 1 plus the tier-1 goods and gold), it lets the player name one skill on the Inn's screen, change it or switch it off. While a skill is named, every recruit the Inn brings comes with it at EXACTLY the skill's minimum star (D-0712, E-0290 option B: its ticket carries a Guaranteed lean on that skill marked exact; a dealt lean on the same skill gives way and the curve never raises it; the recruit's other skills roll as before), and the Inn's star odds are read `P.quest.innSeekRows` (2) points of work lower, never below the first row. A skill whose minimum star is 3★ or more (`P.quest.innSeekBelow`; today Alchemy) cannot be named: it is not offered in either UI, the command refuses it, and a save that named it looks for nothing. The Inn's screen and How it adds up say it in the open ("every recruit comes with it at its lowest star (1½★)") beside both odds rows. The Inn ticket is made at the End week click on the prepared week (D-0721), its recruit rolled then, so the named skill and its star are fixed there. The auto-player names a skill only when a built building's Job has nobody who can take it (never a 3★-minimum one), or the squad is short of fighters.
- **Recruits are never artificially enhanced;** the junk rate rises by itself as the roster improves (D-0321).

## Materials

- **A material ticket is identified into a Material** (D-0304, D-0427): a base star, a level, 1 to 2 found qualities with stars (Element, Style, Attribute), and its ticket's Type leans and Skill leans with their strengths, kept for the forge (D-0466 item 5, D-0472 item 7). It never holds a Skill quality, and it has no mods. Detail: [mercs.md](mercs.md), [forge.md](forge.md).
- **Materials are rare and drop only once the forge is unlocked** (D-0426, D-0427). Raw relics no longer drop (D-0427).
- **An identified Material is sold or forged into a relic** at the forge for gold: pick the Type, optionally the Skill quality; the picks cost Craftsmanship (D-0427). The whole forge is in [forge.md](forge.md).

## The Market

- **Without a Trader the stall sells a small stock; the Trader (Negotiation, max 1) opens the full stall** and its premium tickets; selling always works, Trader or not (D-0300, D-0329).
- **Premium tickets are the late gold sink** (D-0329): with a Trader at work the stall also sells Unknowns better than the week's wares at a higher price, more of them as the Market's tier rises.
- **The stall sells every Unknown kind, and goods,** at a markup (D-0300, D-0305); captive Unknowns only once the pens are built, Materials only once the forge is unlocked (D-0426, D-0428). It restocks weekly with about seven wares (D-0320).
- **The Trader's output raises the wares' quality, never lowers the price** (D-0300).
- **A bought ticket costs more than its expected sale,** so buying and selling never loops gold. Sketch: buy at 2 × value (D-0300, D-0305).
- **Market toggles:** linen T2, iron tools T3, glassware T4 (D-0300).
- **What sells for gold** (D-0300, D-0301, D-0304; NOW build notes): relics, captives (priced by their best BASE skill), thralls (by level), identified (unforged) Materials, and captive and material Unknowns at their value from their leans (D-0428, D-0472 item 5; [balance.md](balance.md)). Goods, currency, mercs and recruit Strangers never sell. A Captive buyer at the Contracts Office pays above that floor ([requests.md](requests.md)).
- **Goods bought here also seed production:** a raw gatherable's yield upgrade of a tier-2 or higher good costs some of that good, from a quest drop or the Market (D-0305; tier-1 goods take no seed, D-0644). Detail: [base.md](base.md).

## Not in v5

- Branches and "???" nodes in quests (D-0305).
- Player skills used during a quest, from buildings (D-0289).
- Harder or elite quest unlocks, a second squad, scouting by region, the Inn's role focus beyond the one named skill (D-0300; the skill is D-0669).
- The AI game master; AI-written merc quests (D-0289).
- Hone, Chaos Orb-like relic rerolls, the relic star reroll (D-0289, D-0299). Material currencies come later, after the core settles ([forge.md](forge.md), D-0427).
- Tier 5 for the War Room, Inn, Smithy and Market (D-0303).
- A separate Surgery building (D-0305).

## Open details

- **Difficulty levels:** quest level is the world level (The board, above; D-0521) − 1 for easy, + 0 for medium and + 1 for hard, the foes' strength a fight set by the enemy budget (Length, above; D-0604); the squad's fighting level (below) only clamps the world level. Before D-0521 the level was set from the strongest squad of the card's size: easy at that level − 1, medium and hard at it + 1; hard was the longer line (4 fights; 2 since D-0604) with two battle mods and pays more (6 against medium's 4). Against the squad that would take them, at the median over weeks 20–120: easy wins about 99%, medium 92%, hard 70%, so each is a real pick (E-0039 round 7; round 6: D-0324's heal after each fight took medium and hard at + 0 to 96% and 88%; round 4 had them at + 0 for 76% and 54%). The AI never sets the level. Claude's reading of D-0305, D-0308, D-0310 (E-0039 round 4: at + 1 / + 2 on the old estimate the medium read 59% and the hard 15%, and play came down to "the medium").
- **Squad size** steps up when the extra fighter can fight: 2 once the second-best fighter (a merc with a battle skill) reaches Lv 2, 3 once the third-best reaches Lv 6. Claude's reading of D-0293 (E-0039 round 4: off the top merc's level, squad 3 came with a third fighter at Lv 2–5 while the foes tripled).
- **The board's squad** is the card's size from the mercs with a real battle skill, by Power, then level; a merc with only weak abilities (D-0331) fills a seat only when fighters run short. Claude.
- **The squad's level is its fighting level** (E-0039 round 1; since D-0521 it clamps the world level and sets nothing else): each merc counts its best battle skill's ability level (trained level and attribute factor in, D-0332), a merc without one its merc level. Merc levels also rise from home work while battle skills rise only in fights, so a board set by merc level ran about 5 levels ahead of what the squad fights with and stalled the quests. Claude's reading of D-0297, D-0298. The squad's level is the level whose strength (HP × damage at that level) is the squad's mean strength, not the plain mean of the levels: foes are sized per member, so a weak third fighter no longer pulls the board two levels below the top two (E-0039 round 7; playtest 5: squad 3 at week 29 dropped quests from Lv 9 to Lv 7 and made the rest of the game easy). The cards on one board also differ by the strength of each fight besides their whole level: since D-0604 the enemy budget shared over the quest's fights (Length, above); before it `difficultyThreat` (foes × 1 easy, × 0.97 medium, × 0.92 hard in HP and damage, D-0522), since one whole level moves a hard quest's odds from about 92% to 10%.
- **Board quality via the star:** the level stays set by the roster (above); War Room output raises the odds of a quest star of 2★ and up (1★ by default), a star makes the card richer only: the budget +40% a star (D-0477), the foes unchanged (D-0507 item 3, D-0518; was ×1.05 a star, D-0477, and v4's ×1.1, which made speccing into the War Room pay less than spreading, E-0136). Claude's reading of D-0305 rule 6.
- **Targeting stays set** until the player changes it; each board reads the setting as it stood when the week before ended. Claude's reading.
- **Drop count:** easy 1, medium 2, hard 3 drop slots, the rest gold; the boss's node always holds a drop when any is dealt. Claude's reading.
- **Drop mix** (D-0426 item 4, Claude's reading: quest drops are mostly gold and goods): a plain slot pays gold 30% of the time (its share stays in the gold), a goods bundle 25%, an Unknown 45%, the Unknown's kind by weight recruit 30, captive 20 (only once the pens stand, D-0428), Material 2 (only once the Smithy stands): about 1 Unknown in 26, so a few Materials per 100 weeks of play. The War Room's ticked kinds tilt it ×3. These replace balance.md's old split (recruit 30, captive 20, material 25 of 75). The Market's wares, premium tickets and a free Unknown draw the same kinds by the same weights.
- **Drop levels:** quest Unknowns carry the quest's level; their quality star (the lean budget, D-0472 item 1) is 1★, with ½★ steps more likely on higher-star quests. Claude's reading of D-0299.
- **Goods drops** are dealt from goods whose tier is at most the base's highest unlocked tier + 1; three in four are a good the base uses or builds with (last week's used goods and the build materials up to its next tier step), the rest any such good. Claude's reading (E-0039 round 2: random goods piled unused).
- **The wanted drop** may also be one Unknown kind, not only a good: a recruit or (once the pens stand) a captive, never a Material (D-0426 item 4: a Material is a rare find, so the War Room cannot order one; an old save's Material tick is cleared on load). A targeted goods bundle takes at most 50% of the budget (sketch). Claude's reading of D-0305.
- **Gold on the line:** the budget's gold is split evenly over the fights and banked as each fight is won; that is the "share for the fights cleared" an early end keeps. Claude's reading of D-0289.
- **Wipe:** keeps what was banked, gold and drops; the injuries are the price. Claude's reading (E-0039 round 4; was v4's 20% of the gold and no drops).
- **Check odds:** a check ignores the skill's stars; the skill's attribute counts instead, through the level the skill works at: effective level × (1 + 5% × (attribute − 10)) (D-0324, D-0346, D-0325). pass = 70% + 65% × (that level ÷ the quest level − 1), clamped 5–95%: trained to the quest level 70%, with a 12–13 attribute about 77–80%, at half the level 38%, a merc without the skill 5%, so who goes is the answer (D-0305); the engine sends the squad's merc with the highest such level. The curve is Claude's reading (E-0039 round 6; rounds 4–5 counted the stars, which D-0324 drops).
- **Check skills lean on the squad:** the card's check-skill deal (about 5) leads with up to 3 skills the board's own squad (the strongest of the card's size) answers (passes at least 50%), drawn at random among all it answers; the rest are skills someone on the roster answers, never a skill nobody holds; a squad that answers fewer than two takes the roster's answers first, then its own best odds. Each check takes a squad skill 70% of the time, else one of the rest (bring a specialist). A check is a gate (its fail ends the quest) only if that squad passes it at least 50%, so a gate is always answerable (D-0305); when the quest card call swaps a prepared quest's check skills, a gate on a skill that squad passes less than 50% becomes a shrink check (D-0721). Claude's reading (E-0039 round 5; playtest 4: about 3 in 4 checks asked a skill nobody in a 2–3 fighter squad held, and 5% gates ended quests the fights would clear; round 7, playtest 5: the top two skills made nearly every check Nature or Athletics, off-squad checks asked skills nobody had, and 48% gates were the only hard losses; E-0043 round 8b, E-0042: the random fill still named skills nobody held, 5% checks at 48–84 g each).
- **Check outcomes:** each check is dealt one pass outcome (reward +10% of budget as gold) and one fail outcome (reward −5%, half a pass's gain: a fair stake for a check the squad can't answer; or on medium and hard quests, rarely, the quest fails); the card shows both. A failed quest ends early, keeping what was banked. Claude's reading of D-0305 (E-0043 round 8b: an even −10% made every unanswered check about a third of a medium's gold, E-0042).
- **Send says what the squad leaves at home:** the Send choice names each need whose only workers go (nobody home at its building: Morale about −N for every merc, its last score plus the Food penalty) and the Prestige held lost next week (Prestige buildings left unstaffed), beside the brink warning, so the player plans who goes and who serves (Jobs are standing, D-0320). Claude's reading (E-0043 round 8b; E-0042: fighters holding need Jobs swung Morale 4–9 points a week).
- **Unpicked quests** vanish at week's end; the board rerolls every week. Claude's reading. Next week's board is made at the End week click, on the prepared week, from the roster as the week resolves before the Reward screen's hires (a one-week lag), and shown on leaving the report; after a Retreat it is made on leaving the report (D-0720, D-0721, [preload.md](preload.md)).
- **Inn count:** 1 recruit Stranger per staffed week, at 1★ quality odds raised by output, one row a point of output above 1 like the Market's Trader (the audit: the row read tiers and toggles alone, leaving out the Recruiter's skill and the effectiveness nodes D-0300 counts). Claude's reading.
- **Market wares:** Unknowns at the roster's median level, every one needing the Trader (D-0788, the designer: "i think you want recruit tickets in market to be rarer in general or the more expensive variants so putting merchant there becomes worth it."; the always-stocked plain 1★ recruit is gone, and D-0787 with it). Claude's reading (v4).
- **Market stock:** besides the week's wares the stall always stocks every tier-1 good (wood first), the build materials up to its own tier (planks and stone at T2, iron and clay at T3, steel and glassware at T4) and, from its T2, the goods of the built need buildings' items up to its tier, each a bundle at the 2× markup that deepens with its tier (5 / 8 / 12 / 16 units), so gold always has a use, Morale included. Claude's reading (E-0039 rounds 4–5; gold piled while every build waited on wood the stall never offered, then from week 20 while tier-2 items waited on a production chain).
- **Hunting a rare skill goes through leans** (D-0466 Consequences, replacing the earlier "trust the RNG" wording): a Stranger's ticket shows its skill leans as chips before it is met, so the hunt is visible on the board: about 3–4 recruit Strangers a week for a player who buys them (Inn, the stall's Unknowns with a Trader at work, quest drops and War Room targeting), and the Inn's and Market's upgrades raise the quality, which deals more and stronger leans, a skill lean at 3★ or more reaching the rare skills (Dark and Holy Magic need 3★). A free-rolled skill can still land one. Claude's reading (E-0039 round 4, D-0472 items 1, 2).
- **Market quality:** a ware Unknown's quality star (its lean budget) uses the Inn's rows read at the Trader's work exactly as the Inn reads its own (D-0770, the designer: "market rarity increase should follow inn. but since it has a 0 WP, the 0 WP should stay like current.": the rows blend and the last step repeats past the table, D-0667, D-0668; a premium reads `premiumRows` above). With no Trader at work (work 0, and always below the Market's tier 2, where the Trader place opens, D-0780) the stall keeps its old odds, `P.quest.marketNoTrader` (1★ 90%, 1½★ 8%, 2★ 2%); the rest of the old Market table is gone. The Market's work lines print the Inn's odds for the Trader's work; a goods ware is 5 units of a good of tier ≤ the base's highest building tier + 1, three in four a good the base uses or builds with, and about 30% of the wares are goods (sketch). Claude's reading (build; E-0039 round 2: D-0308 makes the Market the way gold buys bulk, but it showed a given good about once in 30 weeks while gold piled and the base waited on wood).
- **Board star roll:** odds of 2★ = 20% per War Room tier step run (0.2, D-0477; was 0.15), plus a step per 0.15 of War Room output above 1 (gold levels, a relic: its Effectiveness less the steps' own +5%; D-0639: the steps are read off the tier, `P.quest.warRoomEffPerStep`), and the same odds again for 3★; squad size never exceeds the roster. Claude's reading (build).
- **Battle mods:** dealt from all but Boss (every quest's last fight holds the boss); Swarm and Single target never share a quest, nor Regenerating with Single target or Evasive (those stall any squad without a Wounding answer). Claude's reading (build; E-0039 round 5: hard read 0% or about 100% by its two mods more than by its level).
- **Drops that don't fit:** an Unknown that overdraws the budget left falls to a plain ticket (1★, no leans), else that slot pays gold; a plain goods drop is whole units of a good that fit its share, 20% of the medium's budget at the quest's level whatever the difficulty (E-0039 round 5: at 20% of its own budget, hard's three bulk bundles ate its gold and twice paid less than the medium). The wanted drop counts as one of the quest's drops. Claude's reading (build).
- **Targeting detail:** the wanted drop is the named good's bundle, else one Unknown of a ticked kind, on a random quest it fits in; ticked kinds weigh ×3 in the other drops' kind roll, and ticked gold only tilts toward gold; a board rolled while the War Room is below T2 ignores the setting. Claude's reading (build).
- **Check odds below level:** the level term is signed (a skill below the quest level lowers the odds); a tie for the best merc goes to squad order. A shrink comes off the banked gold first, then the gold still on the line (later fights first) (E-0039 round 4). A check's drop banks unless the check fails the quest. Claude's reading (build).
- **Small stock and premium tickets (D-0329):** without a Trader (none in the Job, the Trader away on the quest, or a tier-1 Market whose Trader place is closed, D-0780) the stall sells goods only (D-0788: recruits and other Unknowns need a Trader): the goods among the first 2 of the week's wares and the tier-1 always-stocked goods (wood, water, vegetables, flax, herbs, linen) in the smallest bundle (5 units, at the same 2× price a unit; `P.roster.marketSmallGoodTier`; the exit check found every standing good open made 26 of 34 wares buyable without a Trader, not a small stock); the rest of the week's wares and the premium tickets show greyed, "needs the Trader". With one, everything, the standing goods in their tier's bundle (planks, stone and the need goods only with a Trader). Premium tickets: 1 per Market tier, each an Unknown of any kind (the stall's kind odds) at the roster's top level (the wares: its median), its quality star 2 rows up the Inn's rows from the wares' plus half a star (row 0 → row 2, +½: never the plain 1★, mean about 1.7★ against 1.06★, higher with Trader output; capped at 4½★), at 4× its value. A unit premium also carries a Guaranteed skill lean at that star (`promiseLean`, D-0472 item 8), so its ticket star is at least that. A recruit's level, or a captive's skills, do not follow the ticket's level (only its sale price does), so a premium Stranger's level makes it dearer, not stronger; its leans are the gain (D-0428 for captives). Claude's reading (E-0044).
- **Market stall:** wares appear once the Market is built; selling works from the Market and Unknowns screens with or without it. Claude's reading (build).

## Core gaps

None.

## Build checklist

1. Each week's board offers exactly three quests, one easy, one medium and one hard, rerolled every week (D-0305).
2. The player can skip the quest, and then no merc is away (D-0305).
3. A quest card shows difficulty, level, star, squad size, family, battle mods, each check's skill, each drop on its node, the gold and the node line, and has no branch or "???" node (D-0305, D-0310).
4. As generated (before squad CHA, traits and check outcomes), a quest's drops plus its gold add up to its value budget, with goods counted at their discounted value and gold at full value (D-0305).
5. At equal star, a harder quest on the same board has a larger budget and a larger enemy budget than an easier one, and no more fights (D-0305, D-0321, D-0604).
6. With the AI off, the board, cards and rewards still generate in full (D-0289, D-0321).
7. Targeting set this week changes only next week's board, on which at least one quest carries the wanted drop inside its budget (D-0305).
8. Ticking reward kinds never fixes an exact item or its roll (D-0289).
9. War Room output never changes the number of quests offered; over many seeded boards, higher output gives a higher mean budget (D-0300, D-0305).
10. A run plays every node in order with no input (D-0305, D-0730).
11. A check names one skill, and the squad's merc with the highest level in it, attribute counted, takes it; its odds ignore the skill's stars (D-0305, D-0308, D-0324, D-0325).
12. A check's outcome is only: quest fails, reward shrinks, or reward grows; no effect reaches a later fight (D-0305).
12a. A check names a skill someone on the roster answers whenever the roster answers two or more; a fail's shrink is half a pass's growth (Claude's reading, E-0043 round 8b).
13. A run that ends early keeps every drop on passed nodes plus a share of the gold for each fight cleared (D-0289, D-0305, D-0308).
14. A merc at 0 HP leaves the fight, gains 1 injury, and starts the next fight at 1 HP (D-0305).
15. A merc's 4th injury kills it (D-0305).
16. After a quest every merc has full HP and keeps its injuries (D-0305, D-0450), unless every Medicine good is out of stock: then the wounded keep their HP into next week (D-0451, built).
16a. After each won fight in a run, every merc in the squad regains 15% of max HP (sketch), capped at max; injuries are unchanged (D-0324).
17. Only a merc in the Infirmary's Patient Job (max 2) loses injuries: one a week, the oldest first, each week its treatment fee is paid (D-0305, D-0671).
17a. The fee is base + perLevel × level gold; short of it the injury stays, the merc in the bed, and heals the first week the fee is paid (D-0662, D-0670).
18. Recruits, captives and materials are all tickets with a kind, star, level, leans and text; the player-facing text never says "ticket" (D-0304, D-0466).
19. A starred lean that applies never yields a skill or quality star below the lean's star; a Material's reveal never yields a star below its inherent star (D-0304, D-0466 items 3, 8). A unit ticket's star is a label: its unit's best skill star may come out lower when a lean misses (D-0464 item 2).
20. Revealing takes no in-game time, and several reveals can run at once (D-0304).
21. Every reveal uses one picker: engine-rolled numbers, one wild random pick, a deal, one AI pick; with the AI off the engine's deal stands (D-0304, D-0321).
22. A staffed Inn yields recruit Strangers at week's end; an unstaffed Inn yields none; higher Inn output raises their quality (more and stronger leans), not their count (D-0300, D-0466 item 7).
23. No home Job produces captive or material Unknowns (D-0300, D-0427).
23a. No captive Unknown is dealt (quest drop, Market ware or premium ticket) before the pens are built; a revealed captive is kept only into a free pen (D-0428).
24. Materials drop only once the forge is unlocked, and no relic Unknown exists (D-0426, D-0427).
24a. Materials are rare (a few per 100 weeks), never a War Room target; most drop slots pay gold or goods; every rare find (a Material, a high-star Unknown or Stranger, a Prestige prize) has a reveal moment in both UIs (D-0426 item 4).
25. An identified Material has 1 to 2 found qualities (Element, Style, Attribute) and no Skill quality (D-0427).
26. Forging needs an identified Material and gold, and no worker; its rules are forge.md's (D-0427).
27. Identified Materials and relics can be sold (D-0301, D-0304, D-0427).
28. Without a Trader the Market sells a small stock; a Trader opens the full stall and premium tickets; selling works without one; higher Trader output raises the wares' mean star, never lowers a price (D-0300, D-0329).
29. The Market sells every Unknown kind its unlocks allow and goods; a bought Unknown always costs more than its sale value (D-0300, D-0305, D-0426, D-0428).
30. Goods, currency, mercs and recruit Strangers never sell for gold (D-0301, D-0304).
