# Mercs, captives, thralls and relics
The merc card (level, XP, Morale, stars, attributes, skills, traits, injuries, relic slots), recruiting and dismissing, captives as pen stock and thralls with Terror, and the one relic shape for all eight Types.

**Principle (D-0468): players hate replacing units; replacing Materials and relics is accepted.** Starting characters should usually survive to the end game; the fun is their growth and growth is hard. No recruit should make a veteran obsolete, and any unit worth keeping has a way to grow.

Every number on this page is a starting sketch that testing may change (D-0321). Tickets, Unknowns and the reveal: [quests.md](quests.md). Needs, Terror goods, housing and Jobs: [base.md](base.md). Classes, moves, mods and HP in a fight: [combat.md](combat.md). Prestige from relics: [prestige.md](prestige.md). How Materials are forged into relics: [forge.md](forge.md). Images and AI calls: [ui-ai.md](ui-ai.md).

## Progression rules in force (D-0390, D-0389, D-0405; D-1094, D-1096)

> **Built 2026-11-22 (D-1094, D-1096; [captives.md](captives.md) sections 2 and 3):** a unit's level is its highest skill level; character XP, the level-up click and the Level lesson are gone; one lesson rule for the Training Ground and the Training Pit. Where the bullets below say "real level and XP", read the top skill's level and its bar.

Read [D-0390](../decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md) first (it amends D-0389 where they differ), then [D-0389](../decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md) for what it did not amend, [D-0428](../decisions/D-0428-captives-are-free-stock-in-pens-that-train-skills-sell-to-bu.md) for captives and thralls, and [training.md](training.md).
- **Real level and effective level.** A merc has a real level and real XP. The level it works and fights at is its **effective level**, which follows what its Morale supports; HP and usable skill follow the effective level, and **wages use the real level** (never the effective level or a skill).
- **The XP bar holds one level of overflow** (D-0390), for the real level and for every skill: it fills for the next level and then stops, nothing banks past one full bar. A level is never gained above what Morale supports at End week (D-0544). If Morale later falls, the earned level and its XP stay, the effective level and usable skills drop to what Morale supports, wages stay at the real level, and no more XP accrues until Morale catches up. D-0389's "cap 5, real 6" example is void.
- **Skills are an independent track** (D-0389): each skill has its own BASE level (permanent, XP-earned, before attribute and output modifiers), XP and star. A skill is not capped by the merc's level; Morale support caps its usable part and the star soft-caps it. Contracts Office asks (loans, the Captive buyer) and training goals read the **BASE** level, so an attribute cannot stand in for training (D-0428).
- **Training** is trainer slots with attached student places, a trainer teaching only up to its own BASE level (D-0405, [training.md](training.md)). Contracts Office offers ask BASE skill levels ([requests.md](requests.md)).
- **Captives and thralls** (D-0428; Captives and thralls, below): a thrall follows the real and effective level rules above with Terror in place of Morale; a captive in the pens has no level and earns skill XP only. D-0389's Docile, prisoner orders, thrall loans and competitions stay out, and so do War Room leanings (D-0390 point 5, D-0405, D-0428).
- The XP overflow and the support-limited effective level (HP, usable skills) are **built** (D-0390, implementation choices in [D-0413](../decisions/D-0413-d-0390-implementation-one-full-bar-stopped-above-support-hp-.md)): the bar holds one full bar and a unit above its support gains no XP; the card shows `FULL, HELD` / `STOPPED`. Skills still level only up to the merc's level until the training rework (D-0405) makes them independent.

## The merc card

A merc has a name, a star, a level with XP, Morale, five attributes, skills (each with a star and a level), traits, injuries and a room relic (D-0298, D-0304, D-0427, D-1022). The card shows all of it, with v4's emoji icons (D-0320). Its Morale gauge opens the Morale list, as RimWorld's mood tab: every need (a thrall's dreads) with its score and what it got, a need at 0 with why (its building not built, dark, no worker, a good out), the traits, the room relic and a penalty row for each basic need left unmet (D-0546), the total and the next level's need (D-0541; both UIs). Persona says who they are inside, not their habits, in a shape the engine deals (hashed from the request, twelve shapes): two short sentences under twenty-five words starting with a dealt pair of words (Wants/Thinks, Sure/Once, Loves/Distrusts, Misses/Wants, Thinks/Proud of, Hates/Treasures, Needs/Never forgave, Proud of/Fears, Trusts/Lost), or one sentence under fifteen words (Wants, Sure, Loves); checked at 180 characters. Kind traits give a kind inner life, harsh traits a harsh one that stays harsh, mixed traits a tug between them ("Sure that the strong are owed whatever they can take. Once sold a partner for a horse and never looked back."); what they do follows in their speech, not in the persona (D-0548, replacing D-0343's distinctive hook: the designer found it cheesy); Bio summarizes their life up to now, rooted in their former trade. Bio/history uses an A/An noun-phrase introduction (D-0343, superseding D-0342's descriptor-list interpretation); current captive, thrall or company status stays in the UI (D-0340). Both are short; the card and reveal show Bio first, then Persona, without labels, in GUI and CLI (D-0344). They come from the same recruit AI call and each keeps its own fallback if validation fails. Older saves may have only Bio, stored under the original backstory field. The same recruit artifact writes speech, the merc's tone in two or three plain words ("blunt, few words", "cheerful, chatty"), and up to two plain example remarks in that tone, three to eight words each; each valid example is kept (D-0358, D-0361, D-0548). Rarely (one recruit in ten, hashed) the engine deals a speech quirk from a table (`often ends a line with ", friend"`, `calls everyone "boss"`, …): it is stored after the tone words (`gruff, dry; often ends a line with ", friend"`), one example shows it, the run call sees it on one quest in three and the report on one week in three (hashed), and uses it in one bubble there (D-0548). Those fields guide quest bubbles without replacing Persona or Bio (D-0359); full merc details and CLI show the guidance/examples when present, while older saves keep ordinary speech without forced regeneration.

### Star
- **A unit's star is its best skill star, for display and flavor only** (D-0464 item 2, designer: "yea unit star is just best skill star -- as principle, unit star is for 'display/flavor purpose only'", "and should have NO IN GAME EFFECT, unlike material stars"). No rule, price, odds, cap or board reads it: the mod count reads the combat skill's own star, the sale price is built from the skills' stars, the art keys on the highest-star skill, the skill caps read each skill's star. (Was: the merc's star tilted the skill-star roll, D-0298 item 3, superseded by D-0464.)
- A ticket is its leans (D-0466): a skill lean that applies is a floor on that skill's star; units have no pull ladder (only Materials keep it). The player's character rolls with a Guaranteed 4★ combat skill lean (Melee, Ranged or Magic, never Spirit, D-0561 item 3); the two other starters are plain (D-0464 item 6). Detail: [quests.md](quests.md). Build readings: D-0472.

### Level, XP and the level-up (D-1094 point 33, built 2026-11-22)
- **Levels run 1 to 21,** for units and skills alike (D-0291, D-1031).
- **A unit's level is its highest skill level** (a captive's Obedience not counted); it levels up the moment a skill passes every other, a `levelUp` event both UIs pop (no click). Its XP bar is that top skill's bar. Character XP is gone.
- **Skill XP comes from use, by the level** (D-1094 point 30): a week of a Job gives the skill it works the bar at the unit's level ÷ the key table's weeks at that level (`P.roster.levelWeeks`); a quest gives the skills it used (its fights' and checks') that many weeks of it × the difficulty's multiplier over easy's, by the share of the line passed, split evenly; a lesson gives 10 skill XP a point of its Trainer's work. The skill XP table: [captives.md](captives.md) section 1.
- **Morale (Terror) caps every skill** at the level it supports, and so the level; a skill at its cap holds one full bar (D-0390). Nothing earned decays.
- **The level** sets HP (read at the level Morale supports) and the wage (D-0291, D-0297, D-1094 point 35).
- **The Training Ground** teaches one merc trainee at a time, a Trainer each lesson, a second Trainer at tier 3 ([captives.md](captives.md) section 3, [training.md](training.md)).

### Skill Star-up (D-0308, D-0468; readings D-0474)
**Switched off (D-0632, designer):** the designer ruled raising a star for gold and goods broken, so `P.starUp.on` is false and neither UI nor the auto-player offers it.
A star will rise only through a very rare endgame item, not built yet (FT-010), which will use the mechanism below; units last for now through levels, training and relics.

No unit is a dead end (D-0468 item 3: "Skill Star-up (D-0308) and training give a path for any unit"). D-0308 had deferred it to after v5 ("defer postgame"); D-0468 (designer, 2026-11-08) makes it the lever that keeps a unit worth keeping, and D-0464 left its price open within the frame "gold and goods, not Prestige, each step dearer".
- **Any held skill of a merc or thrall rises ½★ a step, up to 5★,** once the **Library** stands (D-0474, Claude's reading: learning, on every player's path, not the semi-optional Training Pit). Captives in the pens have none (they are stock, D-0428).
- **The cost is gold and goods, never Prestige, each step dearer:** gold 80 for the step to 1½★, ×1.6 each half star above (2,147 g to 5★); goods 4 WP for the first, ×1.6 the same way, paid in the base's cost-rung materials of the target's tier (1½–2★ wood, 2½–3★ wood, 3½–4★ planks or stone, 4½–5★ iron or clay). Placeholders for the balancer (BT-012). Nothing refunds it (D-0308 Q28).
- **The skill keeps its level and XP;** the new star lifts its soft cap (4 levels a star plus 1) and its XP rate past the cap, and its worth (the sale price of a thrall or captive is built from the skills' stars). The unit's star, a readout of its best skill star, follows (D-0464 item 2). A combat skill's move, mods and style stay as dealt.
- **Both UIs:** the merc card lists each skill below 5★ with its next star and cost ("Raise Doctor to 3★: 16.4 WP of wood · 328 g"), the buy when it can be paid, otherwise what is short.

### Morale below the level's need
- **A merc whose Morale supports only a lower level L works and fights at effective level L:** HP and every skill's usable trained level are capped at L. The earned real level, its XP and the wage stay; the cap lifts as soon as Morale recovers (D-0298, D-0390).
- **Nobody leaves** over unpaid wages or any need other than Food and Drink; gold just goes negative (D-0291, D-0298). A merc short of Food or of Drink several weeks in a row leaves (D-0426, D-0449; the ladder below).

### Food and Drink leave (D-0426, D-0449)
Built: the Food ladder (D-0426, D-0439), and the Drink ladder, the count from game week 1 and the rations drawn without their building (D-0449, D-0451).
- **Always on:** Food and Drink are requirements from week 1. Every merc takes a weekly ration of each from stock, with no building needed, and no access setting can switch either off. The same always-on ration and floor hold for Hygiene, Clothing and Medicine from week 1, but they never make a merc leave; Entertainment may be fully off (D-0450, D-0451, built). A ration gives no Morale until its need's core building (the Mess Hall for Food, the Tavern for Drink) is built and staffed ([base.md](base.md) "Morale: the six needs"). A new game opens with a starting stock of Food, Water, Herbs, Clothing (linen) and Wood (D-0452, built).
- **An unmet need costs Morale, never the merc** (D-0546; the designer, 2026-11-11: "it should give negative morale when unfulfilled"): a week a merc gets none of its Drink, Hygiene or Clothing goods (all out of stock) costs it Morale, Drink 2, Hygiene 1, Clothing 1; Food costs 2 whenever it gives no Food Morale, the bare ration before the Mess Hall included (as before). A ration drawn before the need's building counts as met, so the opening carries no new penalty. Only Food and Drink make a merc leave; Hygiene and Clothing are Morale only. Numbers: base.md, `P.morale.unmetPenalty`.
- **The ladder, the same for each:** a merc that eats well under its share of its Food basket, or drinks well under its share of its Drink basket, in a week is short of it (under half: a short good is shared out evenly, so a thin week is not a short week and the player never has to untick goods each week, D-0510; a basket of two food items with one of them nearly empty still feeds, D-0530; an item with none in stock leaves the basket, so the food in stock feeds the whole share, D-0531). The 1st short week it is **Hungry** or **Thirsty** (a thought on its card, the Roster and the report); the 2nd short week in a row End week and the Week plan warn that it **will leave next week**; the 3rd short week in a row it **leaves for good**. A fed (or watered) week resets that count. The other needs stay a score (D-0307). Thralls and captives have no Food or Drink requirement (D-0428).
- **The count starts at game week 1,** for every merc, Mess Hall and Tavern or not: there is no forage grace (D-0449, amending D-0426 items 1 and 2). The calendar and its winter food halt stay ([base.md](base.md) "Calendar").
- **Claude's readings (numbers in params `P.food`, the balancer's):** the ladder length 3; "fed" is eating at least `fedShare` (0.5, D-0530; 0.6 in D-0510; was 1, all) of the basket's food goods (each food item its equal share, an item with none in stock out of the basket, base.md "Shortage"; Woodenware and Pottery are not eaten and not counted; a need met free counts as fed); Drink reads the same way on its basket's drink goods; at most one merc leaves a week, the longest streak first, ties the lowest level (the others stay warned).
- **Leaving** is the dismissal path: out of its Job and room, its room relic back to the stock, its lessons and loan dropped, on the report with a clear line and in the Roster's Gone list ("left: Food short" or "left: Drink short"); it is not a death.

### Attributes
- **Five: STR, DEX, INT, CHA, CON,** fixed at recruitment, never raised by levels (D-0293, D-0298).
- **Rolled each on its own, 5–15 on v4's bell curve:** 5 and 15 0.1%, 6 and 14 1%, 7 and 13 5%, 8 and 12 14%, 9 and 11 19%, 10 21.8% (D-0298). Traits then shift them (below).
- **Fractional, kept in whole tenths** (D-0457): the whole value drawn from the curve is spread evenly over its tenths (a 10 becomes 9.5 to 10.4), clamped to 5.0–15.0, so the mean and tails stay and the steps go. Every part (the roll, race and trait shifts, injuries, the relic's Attribute quality) is stored as whole tenths (a 10 is 100, an injury −40); every formula reads the attribute unrounded, and the cards show one decimal: "CON 11.3", with the relic "CON 11.3 (11.8 with the relic)".
- **Minor effects, 1% a point from 10** (sketch) (D-0298, D-0320):
  - CON +HP%; CHA +quest gold, summed over the squad (D-0298). STR's fight-wide damage and DEX's attack speed are cut: those attributes work through their class skill (D-0556 item 5).
  - INT +1% a point to every non-combat skill's working level, on top of the skill's own attribute factor below, at home and in checks; merc XP no longer reads INT (D-0334, replacing D-0298's +merc XP). A merc with no combat skill fights at its best skill's level without it (Claude's reading).
- **Every skill has an attribute, and it changes the skill's level everywhere the skill is used:** at home (work points and Job output), in checks, and in the fight as its attack's level (D-0346, D-0325, D-0324, D-0332). The level it works at = effective skill level × (1 + 5% × (attribute − 10)): Athletics 5 with CON 12 works at 5.5; a 15 is +25%; points below 10 lower it the same way (Claude's reading). This replaces D-0298's "+1% worker output a point". Combat skills follow the same rule, one per attribute but CON (table below). The card shows both: "Cooking 5 (5.5 with CON 12.0)", and INT's 1% when it moves a non-battle skill: "Cooking 5 (5.7 with CON 12.0, INT 14.0)" (D-0334, D-0457: one decimal).

### Skills
- **Three kinds** (D-0296, D-0298); the list can grow with buildings.
  - **Combat (4), each a class with one attribute** (D-0556, D-0561 item 2): **Melee** (STR), **Ranged** (DEX), **Magic** (INT), **Spirit** (CHA). CON has none and still gives HP. The 15 old battle skills map to them (Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Berserk → Melee; Shooting, Throwing → Ranged; Fire, Frost, Lightning, Dark Magic → Magic; Holy Magic, Animal Companion → Spirit); data that named one (background skews, ticket leans, relic umbrellas, art, the magic workshops' Jobs: the Laboratory's Mage needs Magic, the Shrine's Priest Spirit, D-0574) reads the class.
  - **Common (3), every merc has them:** Nature (CON; was INT, [D-1249](../decisions/D-1249-nature-is-a-con-skill.md)), Athletics (CON), Survival (DEX) (D-1046: Survival replaces Mining, so the Work Yard, the Farm and the Hunter's Lodge, the early basic-needs producers, take any merc).
  - **Specific (14), only with a star:** Cooking (CON), Crafting (DEX), Tailoring (DEX), Mining (STR), Artistry (CHA), Negotiation (CHA), Leadership (CHA), Intimidation (STR), Lore (INT), Smithing (STR), Roguery (DEX), Animal Handling (CHA), Doctor (INT), Alchemy (INT).
- **Minimum stars** (D-0298): a skill can only be held at or above them.

  | Min | Specific | Combat |
  |---|---|---|
  | none | Cooking, Crafting, Tailoring, Survival, Negotiation, Intimidation | Melee, Ranged |
  | 2★ | Artistry, Leadership, Lore, Smithing, Roguery, Animal Handling, Doctor | Magic, Spirit (D-0561 item 2) |
  | 3★ | Alchemy | |

- **Skill stars run 1★–5★ in half steps.** An unstarred common skill sits at 1★; a starred skill is 1½★ or more (D-0291, D-0298).
- **Star caps on the trained level (soft):** 4 levels a star plus 1, floor 5: 1★ 5, 1½★ 7, 2★ 9, 2½★ 11, 3★ 13, 3½★ 15, 4★ 17, 4½★ 19, 5★ none. A skill's trained level grows past its star cap only slowly, and its usable part never exceeds what Morale supports (D-0291, D-0298, D-0389).
- **Past the star cap, skill XP falls steeply:** ×0.2 for the first level past it, ×0.02 for the next, ×0.002, ×0.0002 and on, a tenth each level more (D-0298; D-1103 point 1318), so a skill gets one, rarely two, levels past its star.
- **Lv 20 is the soft cap; there is no top level (D-1103 point 1319):** from Lv 20 on, each level's XP is the 19 → 20 bar ×3, ×9, ×27 … (100, 300, 900, 2,700), so Lv 22 and on are possible but unlikely. A worker's weekly XP stays the Lv 20 rate past it. Morale past the table's last row supports every level ("supports every level"). `P.roster.maxLevel` (21) stays the key table's last row.
- **A skill's XP bar holds one level of overflow,** like the merc's: full for the next level, it stops there until Morale supports the level (D-0390).
- **Effective skill level = trained level (whole, from XP).** Every formula that reads a skill level (attack damage, work output, check odds) takes it × the attribute's factor above, unrounded (D-0325, D-0332). The star and Morale-support caps apply to the trained level (D-0298, D-0389). Requirements (Contracts Office asks, training goals) read the BASE trained level before the attribute (D-0389, D-0428). A room or cell relic's Skill quality adds +0.4 working level a star ([forge.md](forge.md), D-1022).
- **Combat skills:** 0, 1 or 2 a merc; only one fights, and it is the merc's class (D-0556, D-0585). The one that fights is the higher star (a tie: the first rolled), fixed for life. On it sit a **move** (the rule: three dealt from the class's own pool, the AI picks and names it) and **mods** (count by the skill's star, Leech gone); a Magic merc's element is the AI's pick of two dealt, kept for life (D-0562; Chaos shown as Dark). Its fighting **style** is a trait (below, D-0584). The card shows the class, the move with its rule in plain words, the mods, the style and weapon. Detail: [combat.md](combat.md).
- **A second combat skill does not fight** (D-0585): it has a star, a level and a style trait, and nothing else (no move, mods or element; no place in a fight, the estimate or the matchups). Outside a fight it counts like any skill: a Job that needs it (the Laboratory's Mage: Magic; the Shrine's Priest: Spirit), a check, a ticket, a buyer, a relic quality. Both UIs list it with the skills, marked that it does not fight.
- **No combat skill:** an **improvised attack** with the merc's **best skill** (highest star, ties to the higher trained level, then the skill list's order), at that skill's effective level × its attribute factor: dealt as a fighter's is, from the class that skill's attribute pairs with (STR Melee, DEX Ranged, INT Magic, CHA Spirit, CON Melee), a move from that class's pool, mods by the skill's star, two elements for Magic; the AI picks and names it in the same fight call; everything it does at half (`P.fight.improvised`, [combat.md](combat.md)); a fight trains that skill at the fight's rate (D-0556 item 1, D-0561 item 11, D-0631). It is still no combat skill: no style trait, the art and look its work skill's. Shown like any attack with an IMPROVISED tag, −50% effectiveness.

### Rolling a merc's skills
One reveal call builds the merc (D-0298, D-0304):
1. **Combat count:** 0 / 1 / 2 at 50 / 35 / 15% (D-0585; was 50 / 50 for 0 / 1, D-0561 item 3). A ticket may lean two. The class is dealt evenly (one weight a class, × the background's skew), the AI picks from a deal of two. Of the 3 starter mercs, the player's character rolls with a Guaranteed 4★ combat skill lean, never Spirit (D-0464 item 6, D-0556 item 12), holds exactly one combat skill (D-0585), stands first in the roster and is the one sure to fight; the other two are plain recruits (no leans) and roll like any recruit.
2. **Starred-skill slots:** 2: 5%, 3: 55%, 4: 37%, 5: 2.7%, 6: 0.29%, 7: 0.01% (D-0345, replacing D-0298's count sketch). Mean 3.3831 slots; 92% roll 3–4. It ignores the merc's star. Each combat skill takes one slot (D-0298, D-0585). Default 1★ common skills are outside this budget. Existing mercs retain their skills; this affects new rolls.
3. **Each slot's star** is rolled from one fixed curve over 1½★–5★, weight q^steps with q = 0.4, tilted by nothing (D-0464 item 1); a skill lean that applied takes a slot first and rolls on the same curve with every star below the lean removed (a floor: a Guaranteed 4★ lean rolls 4★ 64%, 4½★ 26%, 5★ 10%, D-0466 item 3).
4. **One wild skill, completely random,** sits outside the deal (D-0298, D-0304).
5. **The deal:** about 2 × the remaining count, plain random, slightly skewed by the background; it holds no more minimum-star skills than there are rolled stars that meet them. The class is dealt in the same call when the merc has the combat slot (two for one), with no hold-back: a Magic or Spirit pick is raised to its 2★ minimum (D-0561 item 3).
6. **The AI picks** count − 1 from the deal, in no order, and names the merc. The engine hands the rolled stars to the picks at random (stars are rolled per skill, as in v4; no AI ordering, D-0308), swapping only where a minimum isn't met; a pick still below its minimum is raised to it. Without the AI, the engine picks from the deal at random (D-0298, D-0304, D-0308).
7. **The fighter** (D-0561 items 4, 5, 8): for the fighting skill, the engine deals three moves of the class, the mod offer (D-0561 item 4's exclusions) and three styles (a background's old skill's style first where it is one; a Magic merc's: two dealt elements' own styles and one other, D-0562), and picks; the fight call (one a merc, after the reveal) lets the AI pick and name. Without the AI, the engine's picks and plain names stand.

### Epithets (D-1229)

A merc or thrall can earn an epithet for its first skill to reach trained level 10, its first to reach trained level 20, each distinct skill at 5★, and ten full years with the company. The skill that reached a level first gets the credit even when another title takes that week's announcement. After eight weeks of service, the company announces at most one title a week, rarest first. The week report and the unit's chronicle record the deed. Epithets are flavor only. [Approved epithet proposal](https://chatgpt.com/space/page_d2673da817888191b9715dbf0b390bf0)

An award takes a title at once from the epithet pool of its deed (the skill, or ten years' service; `data/pools/epithets.json`, about a thousand a deed, none already worn in the company), so the offline game names it too. The weekly report's AI call names it once in that word's place, from the deed and a personal detail. The unit card lists all earned titles with their reasons. The first is displayed by default; the player can display any earned title but never renames one (D-1103 point 1284, the designer: "epithet should not be changeable but instead a merc has a LIST of obtained epiteht they can switch between" / "by default they use their first epithet, if any"). The displayed title rides every quest call and the week's moment call, so the squad and the paper may call the unit by it (point 1284: "epithets were never referenced in dialgoues"; was a boss win only). In the text UI, `epithet m1 2` displays the second title.

### Traits
Everything about a merc that isn't a skill or an attribute is a trait. Traits are binary, show no star, and roll with a hidden rarity weight; the AI picks them from a deal (D-0298, D-0304). Effects stay mild.
- **Race (one):** the four human races Northern human, Western human, Eastern human and Southern human (no attribute shift: the five other races' shifts form a closed ring of one + and one − per attribute, and the humans are the neutral baseline, D-0827), wolfkin DEX +1 / INT −1, catfolk CHA +1 / CON −1, elf INT +1 / STR −1, dragonkin CON +1 / DEX −1, orc STR +1 / CHA −1 (D-0298, D-0818). "Human" is no race value; a rule meaning any human (the Beast form style, the unit art, which keeps the human sheets) reads the four.
  - **How often** (D-0826): every race is equally common, so humans are 4 in 9; one weights table, `P.roster.raceWeight`, read by the roll, a ticket's race lean and a Captive buyer's race ask.
  - **Their looks** (D-0823, D-0834; the table for art and prompts: [human-races.md](human-races.md)): Northern cold climate, Nordic and Viking, Slavic or Russian, the men hairy; Western European castle cultures (medieval), Roman, Greek and the like; Eastern Japanese, Chinese or Korean; Southern desert, beach, tribal and olive-skinned Mediterranean looks, skin often but not always tanned or brown, never black. Names (D-1186): the engine deals every name, a human from its race's real-name lists by strand (Northern Nordic and Slavic; Western Castle and Roman-Greek; Eastern Japanese, Chinese and Korean; Southern Persian-style, Polynesian-style and Island-style), the five other races' made in the game; no given name comes back in a game, a family name means kin, and the company can give a unit personal epithets. No religious cue in any mask, flavor line or name list.
  - **Names: one table** (`RACE_NAMES` in `v5/src/engine/data/content.ts`, D-0821, D-0825): each race's game name, shown in both UIs through `raceLabel` (the merc and captive cards show it as a named chip, the text UI's who line and lean words print it), and its mask, the phrase the AI is offered in its place (`raceForAi`: the recruit and fight calls' race word, a quest card's find words): Nordic or Slavic human, European or Greco-Roman human, East Asian human, Persian or Polynesian human. An answer in a mask maps back with `raceFromAi`. The player never sees a mask; non-human races have one name.
- **Gender (one):** flavor only (D-0298).
- **Background (one):** no gameplay effect; it slightly skews the skill deal, and the AI reskins it (Laborer → Quarryman). The 25 backgrounds and their skews are in D-0298 (D-0298); D-1071 adds three (28): Freed Thrall (Athletics, Intimidation, Survival), Shaman (Spirit, Nature, Doctor; it covers herbalists) and Courtier (Roguery, Artistry, Negotiation).
- **Style (one per combat skill, so 0 to 2):** how the merc fights with that class ("Polearm", "Bow", "Fire", "Holy"; lists in [combat.md](combat.md)). No effect of its own yet (D-0584). Tied to its class: a merc is never dealt the same style name twice (D-0585). The fighting skill's style is dealt three and the fight call picks one; its skin is the exact weapon or school the AI names ("halberd"), shown as a background's skin is. The second skill's style is the engine's pick at the roll (its background's hint first), with no skin. The fighting style is listed first. A captive buyer never asks for a style (Claude's reading).
- **Body (0–2 at 70 / 27 / 3%, sketch), one per axis** (D-0298):

  | Axis | One end | Other end |
  |---|---|---|
  | Strength | Strong: STR +1 | Weak: STR −1 |
  | Health | Tough: CON +1 | Frail: CON −1 |
  | Agility | Nimble: DEX +1 | Clumsy: DEX −1 |
  | Wits | Clever: INT +1 | Dim: INT −1 |
  | Height | Tall: +5% damage, +5% cooldowns | Short: +5% dodge, −5% damage |
  | Body type (D-1212) | The dealt body (hunk, bara, curvy, ...), no stat; Fat and Skinny are gone, and Tall and Short follow the dealt height (top and bottom fifth), not this deal | |
  | Looks | Handsome / Very Handsome: CHA +1 / +2 (Beautiful by gender) | Ugly / Very Ugly: CHA −1 / −2 |

  Marks (40%, at most one): Sharp-eyed +5% crit chance; Scarred, looks only (D-0298).
- **Personality (1–3 at 25 / 50 / 25%, sketch), never both ends of a pair** (D-0298):

  | Pair | One end | Other end |
  |---|---|---|
  | Brave / Craven | STR +1, DEX −1 | DEX +1, STR −1 |
  | Calm / Wrathful | CON +1, STR −1 | STR +1, CON −1 |
  | Humble / Proud | CON +1, CHA −1 | CHA +1, CON −1 |
  | Patient / Reckless | CON +1, DEX −1 | DEX +1, CON −1 |
  | Gregarious / Quiet | CHA +1, INT −1 | INT +1, CHA −1 |
  | Kind / Cruel | CHA +1, STR −1 | STR +1, CHA −1 |
  | Stubborn / Fickle | STR +1, INT −1 | INT +1, STR −1 |
  | Zealous / Cynical | CON +1, INT −1 | INT +1, CON −1 |
  | Chaste / Lustful | INT +1, DEX −1 | DEX +1, INT −1 |
  | Honest / Deceitful | CHA +1, DEX −1 | DEX +1, CHA −1 |
  | Temperate / Greedy | wage −20%, squad quest gold −5% | wage +20%, squad quest gold +5% |
  | Diligent / Lazy | +10% home output, −1 Morale | +1 Morale, −10% home output |

  Mood spectrum (at most one, on 30% of mercs, sketch): Depressive −2 Morale, Pessimist −1, Optimist +1, Sanguine +2 (D-0298).
- **Injury:** earned on quests (below).

### Injuries (no death, D-1112)
- **A merc at 0 HP is out of the fight and takes a down;** it returns in the next fight from 1 HP plus the fixed heal after each fight (D-0305, D-0324). Detail: [combat.md](combat.md), [quests.md](quests.md).
- **An injury has a kind and a star, 1★ to 5★ in half stars** (D-1112; stars, never rarity). Five kinds, one an attribute: arm STR, leg DEX, head INT, face CHA, chest CON (its names take sicknesses too: Flu, Dysentery, Plague). Each star, the half stars too, has four names, one dealt when the injury lands or changes star (D-1103 point 1300; the table is `INJURY_KINDS` in data/content.ts): an arm 1★ is a Pulled Muscle, Strained Wrist, Bruised Arm or Stiff Shoulder; a 5★ a Crushed Limb, Mangled Arm, Severed Fingers or Ruined Shoulder. **−1 to its attribute a star** (½ a half star), never under 5.0, until healed.
- **A down deals the quest's fixed star** (no roll): the highest whose fee is at most ⅔ × (1 − 1/mult) of the quest's whole reward (easy 29%, medium 33%, hard 37%, nightmare 40%; 1★ when none fits). **It lands on a random kind:** a new kind is a new injury at that star; a held kind rises to one star over the higher of the dealt star and its own, up to 5★; with 3 injuries a down always lands on a held one. Detail: [quests.md](quests.md) "Injuries and healing".
- **HP between quests:** HP is full when the squad comes home, at no cost: no Herbs are spent per HP (D-0305, D-0450). **The one exception is the Medicine shortage** (D-0451, built): from week 1, Infirmary or not, if every Medicine good is out of stock when the squad comes home, the wounded do not heal that week and their HP carries into the next week; the Week plan and the home report say "no medicine: the wounded stay wounded". A week with any Medicine good in stock heals everyone fully. The fight start HP, the shown odds and the squad picker read the carried HP. The balancer keeps it rare for a sensible player (the starting Herbs, D-0452; BT-006). *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
- **At most 3 injuries; nobody dies of them** (D-0305, D-1112: stacking replaced permadeath). Dismissing and the Food or Drink leave are the only losses (D-0291).
- **The Infirmary's Patient bed heals injuries, one a week, whole, for its fee** (the beds open with the Infirmary's tier-1 Patient beds upgrade, D-0799): the worst first; its fee is its star's (the ladder: 20 / 36 / 67 / 124 / 229 / 421 / 775 / 1,427 / 2,627 gold, 1★ to 5★, about ×1.84 a half star; D-1112, D-1113); short of it the injury waits in the bed; no Doctor needed (D-0305, D-0662, D-0671, D-1112). The card shows each injury's star and fee. A healing potion of a star heals one injury of that star or less. Detail: [base.md](base.md), [quests.md](quests.md).

### Relics on the merc
> **Built 2026-11-22 (D-1096):** [relics.md](relics.md) is the rule for a relic's Craftsmanship, score (the average effective stars of the wanted qualities, plus traits), Value's bonus and price; the Relic buyer is the Broker's Hall's relic request. The room relic's bonus reads each quality's effective stars.

- **A merc has one relic slot, its room's,** Type-gated; the AI picks the Type (D-0427). It gives Morale and the skill and attribute bonus, folded together; there is no equipped slot (D-1022). Slot rules: Relic slots and the rating, below.
- **A Skill or Attribute quality on the room relic applies to that merc** (D-1022, was the equipped relic's, D-0427): +0.4 working level a star on a held skill, +0.5 to that attribute a star, no cap, kept in tenths (D-0457, placeholder; [forge.md](forge.md)).
- **A thrall's cell has one relic slot** (D-0300, D-0427, D-0428).

## Recruiting and dismissing
- **Recruits arrive as Strangers** (recruit tickets) from the Inn, quests and the Market; Meet reveals them instantly, several at once (D-0300, D-0304, D-0320). Detail: [quests.md](quests.md).
- **After the reveal the player hires or passes.** Hiring needs a free Dormitory room (one room per merc) (D-0300). The overall manpower limit (mercs + 0.5 a thrall against 8 + 0.4 a Prestige rung paid; D-0813, D-0815, D-0843, D-0847) is a soft cap: a hire over it goes through, warned before the click, and while over only the limit's worth of units can work, the rest idle (D-0839, D-1242; [base.md](base.md) "Housing").
- **A Stranger just met waits 3 weeks, then leaves** (D-0605; the designer, 2026-11-14: "unhired recruits should have a timer"): the week it is met and two more (`P.roster.metWeeks`, a placeholder; met after the week resolved, on the Reward or the report, its wait starts next week), then it leaves at the week's end with a report line (`NAME LEFT: nobody hired them.`; a captive Stranger the same, "nobody kept them"). Its card shows a clock chip (`⏳ 2 wk`, red `⏳ leaves this week` on its last week; the tip names the week); the text UI prints `(leaves in 2 wk)` beside the name. An unopened ticket has no timer.
- **The roster grows by finding better recruits;** some are junk and the player dismisses them (D-0291, D-0321).
- **Dismissing removes a merc for good** and frees its room. Mercs never sell (D-0291, D-0301). A Contracts Office merc loan sends a merc away for a week and it returns (D-0405).

## Captives and thralls (D-0428, D-0857, D-0859)

> **Built 2026-11-22 (D-1094, D-1095, D-1096):** [captives.md](captives.md) is the rule for a captive's price, Obedience, lessons and level, the Broker's Hall's requests and the Captive Market's free ticket; the bullets below that say otherwise are history (marked).


Two states of one person: a **captive** is stock in the pens, a **thrall** is a worker in a cell. A captive's conversion lesson at the Training Pit makes it a thrall or wins it over into a merc (D-1244, D-1188; was the Captive Yard's Warden, D-0857), and a thrall goes back to the pens for free (D-0857). "Thrall" is the shipped captive system renamed; "captive" means only the one in the pens (D-0428). Both are **semi-optional**: a player who ignores them still reaches every Prestige rung, only slower (D-0428, BT-011).

### Captives (the pens)
- **Found like a merc:** captive tickets (Strangers you Meet) from quests and the Market, the same generator (stars, skills, attributes, traits, race, gender, battle skills included); finding one is common, a good one is rare (D-0299, D-0428).
- **Captive tickets appear only once the pens are built** (D-0428). Detail: [quests.md](quests.md).
- **The pens hold captives for free, up to a cap** of 4 for each Prison in the hold (D-1103 point 1238; the tier adds none). The pens belong to the Prison (D-1063; was the Yard's, D-0428; [base.md](base.md)). After the reveal the player keeps a captive into a free pen, sells it or passes (D-0300, D-0304, D-0428).
- **A captive does not work, quest or hold a Job,** and has no Terror, wage or needs; holding it costs nothing (D-0428). Its level is its top skill. Its **Obedience** (Lv 1 when made) caps no skill (D-1244): every captive request asks it at the request's level (D-1096 point 21).
- **Skill training:** at the Training Pit, one trainee at a time: a Trainer on Intimidation teaches Obedience, any Trainer a held skill it knows better (never Intimidation; a skill XP item still raises it), each up to its own level ([captives.md](captives.md) section 3, D-1244); the star soft cap applies, and training never changes traits, stars or the rolled skill set (D-0389 sections 3 to 5).
- **Price and selling:** its star's worth (10 + 22.5 × (star − 1) gold) + the XP its skills hold at 1 gold an XP; the Captive Market buys at half (D-1094 points 11, 13, 32 (4)).
- **The Broker's Hall's requests** pay a captive's full price and a bonus ([captives.md](captives.md) section 4). The Contracts Office's Captive buyer is gone (D-1094 point 32 (7)).
- **A captive becomes a thrall or a merc in a Training Pit lesson of its own** (D-1244, D-1103 point 1056; D-1188, points 775 and 776, had it ride on the Obedience lesson as a tick; was the Captive Yard's Warden, D-0857, D-0859). The designer: "make-a-thrall requires intimidation merc, but doesnt matter whta the intimdation elvel is. it gives intimidation xp to the trianer"; "for captive conversion remove the upgrade required for it". No upgrade opens it and no gold fee is paid: the Trainer's weeks are the price.
  - **Make a thrall:** a Trainer holding Intimidation, at any level, works on it that week (its Job XP goes there); the captive becomes a thrall at End week (1 week). Without Intimidation it is refused, with the reason.
  - **Win over as a merc:** weeks = 1 + 6.25 × (1 − share), `P.captives.slope`, D-0902; share = the Trainer's Leadership work (D-1103 point 1060, the designer: "yes win over should use leadership"; a Trainer with no Leadership can't win over; it works and gains XP there; was its best work skill) at the Pit ÷ the captive's Resistance, at most 1; under 20%, `P.captives.minShare`, refused: "too strong for this Trainer: needs work 3.3".
  - **Resistance** (winning over only) is the old need table by the captive's unit star (`P.captives.resistance`: 1★ 2, 2★ 3.3, 3★ 5.5, 4★ 9.2, 5★ 15.2, a half star midway) × 1.5 (`P.captives.winOverMult`).
  - **End week:** each week the lesson runs (its Trainer and the captive home), progress += 1 ÷ weeks (a thrall's is whole at once); the captive converts at 1. While it runs the conversion is the captive's one Pit lesson: starting it replaces the Pit's other lessons, and a skill or Obedience lesson for that captive ends it. A Trainer away pauses it (progress kept); stopping or replacing it loses the progress; set again with the same Trainer and kind it keeps it.
  - **Converting** needs a free cell (a thrall) or a free Dormitory room (a merc); with none, the captive waits in its lesson, progress full, and End week warns. Both keep identity, stars, skills (BASE levels and their XP) and traits, so their level stays their top skill (D-1094 points 32 (8), 33); both drop Obedience and their Pit lessons (D-1244: "when captive is turned into a thrall, obedience stop mattering, terror and control now is the way for them to level"). It joins against the manpower limit (0.5 a thrall, 1 a merc), never blocked; the soft cap's warning shows on the choice (D-0839, D-0840). A captive in a conversion still sells (its lesson goes with it).
  - **Both UIs:** each captive on the Pens says how ("make it a thrall in 1 week (Trainer, Intimidation N), or win it over as a merc (Trainer on its skill, about N weeks)") or shows its conversion's progress, with **⛓ Make a thrall · 1 wk** and **🤝 Win over · N wk** buttons (each starts the conversion with the Pit's best Trainer for it); the lesson picker lists both under the lessons, with their weeks; the running conversion's card shows the skill worked, the weeks done of the total and the progress. Choice ids `pp<captive>t<trainer>th` / `wo`; `px<trainer>` stops it.
- **Back to the pens** (D-0857 point 1): a thrall goes back to the pens for free and at once with a free pen (a button on its card and on the Pens screen, `pb<thrall>`). It keeps its identity, stars, skills (BASE levels and their XP) and traits (its level stays its top skill), a captive again at Obedience Lv 1 (D-1244); its cell relic goes to the stock, and its cell and its 0.5 of the manpower limit are freed. It is the third way back under the limit, beside dismissing a merc and selling a thrall.
- **No new trait group and no quality:** no temperament traits, no Clarity, no Docile, and captives never use the forge (D-0428; [forge.md](forge.md) rule 12). Obedience is a skill, not a trait (D-1096 point 21).

### Thralls (the cells)
- **A thrall is a merc that can't go on quests:** the shipped captive system under its new name (D-0299, D-0428).
- **One cell each, and cells are the few:** Prison's cells cap the thralls (by tier, then a soft cap, [base.md](base.md)); pens are the plenty. A thrall comes only from a captive made one in its Training Pit conversion lesson (D-0300, D-0428, D-1188, D-1244), and a thrall counts 0.5 of a merc against the overall manpower limit (D-0813, D-0843); a conversion over it goes through with the soft cap's penalty (D-0839, D-0840).
- **The thrall's trade (D-0812, D-0814, D-0816):** it consumes less than a merc (no wage, dread goods at two thirds of a merc's needs) and costs mercs' work to look after: one Thrall master (a merc) handles 4 thralls; with fewer at work every thrall's Discipline falls in proportion ([base.md](base.md) "Terror"). A master and his four thralls take the manpower of three mercs (D-0843); what a thrall saves is upkeep, what it cannot do is quest.
- **Thralls work Jobs and level from their Job skill's XP;** the Training Pit teaches a thrall as it teaches a captive (D-1096 point 40; the Trainee Job is gone).
- **Terror replaces Morale:** it caps the thrall's skills, and so its level, the same way, and a thrall has no needs of its own (D-0299, D-0308). Terror's dreads and goods: [base.md](base.md).
- **No Obedience on a thrall** (D-1244, the designer: "the issue with thrall is they have double duty with obedience and terror, whichi s very annoying"): Terror alone caps its skills, and Control holds Terror. It learns its held skills at the Training Pit like a merc at the Training Ground (any merc Trainer, up to the Trainer's level; never Intimidation, though a skill XP item raises it). Control / Defiance shows on the top bar once the company holds a thrall.
- **Worker slots are merc-only, thrall-only or either;** a thrall fills only the last two. The Colosseum's Gladiator is thrall-only (D-0299, D-0428).
- **A thrall's disposition** (D-1103 points 1141, 1383): the thrall table's temperament (D-0861: 20, Docile, Defiant, Cheerful survivor, ...) or one of ten captivity dispositions (point 1383, from E-0467's captivity tropes: Broken will, Perfectly trained, Content in slavery, Longing, Brainwashed, Willing, Blind loyalty, Violent, Gagged defiant, Gagged obedient (their voice only muffles; no gag drawn yet); only Brainwashed is also an archetype's temperament (the brainwashed archetype, point 1386), the rest come only from the player's pick; each has a gloss the art prompt reads and restraint shares), stored when it becomes a thrall (its first archetype's), flavor only: the AI's lines (its report comments) and the redraw's thrall look and voice set read it. The player changes it on the card (a Disposition line with its pencil, a pick of the 30; text UI `edit th1 disposition <name>`).
- **A thrall speaks** (D-1103 point 1388, amending D-0613 for thralls; a captive in the pens stays silent): its greeting is its card's speech line, and it says a line when put to work, picked for the squad or a loan, and given a relic or a Patient bed (the thanks line), as a merc does. The lines are its own, written by one AI call when its making is decided and again when the player changes its disposition ([ui-ai.md](ui-ai.md) "The AI calls"), else its disposition's written pool (E-0496), which is also the AI-off text; a gagged disposition speaks only muffles, its own written by the call like the rest (point 1389). Thralls know they are thralls and speak from that place; "master" now and then. The player edits a thrall's greeting and lines as a merc's (point 1259's edits); an edited line survives a disposition change and any AI reply.
- **A thrall's cell has one relic slot** (D-0300, D-0427).
- **Thralls sell for gold** at a captive's price, at the Market's half (D-1094 points 11, 13; captives.md section 7). Market: [quests.md](quests.md).
- **Thralls never become mercs, escape or revolt in v5** (D-0308, D-0428); a thrall can go back to the pens (D-0857) and be won over from there.
- **Saves:** a captive already in a cell becomes a thrall on load and keeps everything; a save with no pens has no captives until the player builds them (D-0428).
- **The Captives group comes into play around base tier 2;** the balancer sets when (D-0300).

## Relics

### The one shape
Every relic has the same shape (D-0299, D-0427):

| Part | Rule |
|---|---|
| **Type** | Required, one of eight: Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment ("Decorative Equipment" in game), Provision. No subtypes |
| **Level** | The ticket level the Material came from; static; it only caps quality stars |
| **Craftsmanship** | Always there; from the Material's base star, lowered by the forge's picks, drawn from a bell curve |
| **Qualities, 2–4** | Written "Group: Value". Found on the Material (1–2): **Element** (6, the damage types' names, D-0635: Enchanted: Fire, Frost, Lightning, Spirit, Dark, Physical; were Ice, Thunder, Holy), **Style** (11), **Attribute** (5: STR, DEX, INT, CHA, CON). Forged (1–2): **Skill** (19: the 17 non-battle skills, Combat, Magic) |
| **Traits, 0–2** | Binary, no star, mild; the forge rolls them, unaimed |

- **Styles, each linked to races** (D-0299): Elven (elf), Tribal (wolfkin), Arabesque (catfolk), Ancient (dragonkin), Martial (orc), Rustic (Northern human), Medieval (Western human), Japanese (Eastern human), Tropical (Southern human), one each (D-0818), Classical, Gothic. A Style's stars are its beauty.
- **Combat and Magic are relic-only umbrellas** over the combat skills: Combat covers Melee and Ranged, Magic covers Magic and Spirit (D-0561 item 12); no relic rolls a combat skill itself; skill minimum stars don't apply (D-0299).
- **Each quality has a display name and an AI name;** a Style's name is both (D-0299).
- **Level cap on quality stars:** level ≤5 1★, ≤7 1½★, ≤9 2★, ≤11 2½★, ≤13 3★, ≤15 3½★, ≤17 4★, ≤19 4½★, 20+ 5★ (D-0299). Claude's reading: a Material keeps the level of the ticket it came from, which caps its found qualities' stars ([forge.md](forge.md) does not say).
- **Relics have effects through their slot** (D-0427): a Skill or Attribute quality on a merc's room relic (a thrall's cell relic) applies to that unit (D-1022), and a trait carries a mild effect. What an Attribute quality does in a building slot is open ([forge.md](forge.md)).

### Where relics come from
- **Raw relics no longer drop** (D-0427). A Material is found rarely, once the Forge is built (D-0426, D-0802), as an Unidentified item that is identified instantly ([quests.md](quests.md)), then forged into a relic ([forge.md](forge.md)).
- **A Material is identified with the same picker as mercs** (D-0299, D-0304): the engine rolls the count of found qualities (1 to 2) and each one's star (on the one fixed curve from 1★, a found-quality lean that applied a floor, capped by its level; D-0464, D-0466); one is completely random; the AI picks the rest from an engine deal and names it from the ticket's text. Without the AI, the engine's deal stands. A Material never holds a Skill quality; the forge adds it (D-0427).

### Relic slots and the rating
- **Where:** one relic slot per building, one per thrall's cell (D-0428) and one per merc's room (D-0300, D-0303, D-0427); no equipped slot (D-1022). When each opens: [base.md](base.md).
- **Slots are Type-gated** (D-0427): each asks for exactly one Type (D-0589), shown as that Type's picture, picked by the engine or the AI (with the AI off, the engine deals it), and takes only a relic of that Type.
- **Score = Craftsmanship stars + the stars of every wanted quality the relic has,** plus trait bonuses; more is better, nothing caps at a grade (D-0299, D-0300, D-0427).
- **What a slot wants** (D-0299, D-0303, D-0427): a Type to fit (a gate, not a want), then wants that raise the score:
  - A building's slot: its Job's skill, the Style its theme sets, and one random want from the engine.
  - A merc's room: follows the merc; the AI picks the Type, one Style and one quality from a deal (the merc's race's Style dealt about half the time), and the engine adds one random want; the three are always distinct (a repeated want would count twice in the slot score; built 2026-11-16).
- **What the score does:** in a building, a small building mod (a trinket); in a room, that merc's Morale and its Skill and Attribute qualities' bonus; in a cell, that thrall's Terror and the same bonus (D-0299, D-0300, D-0303, D-0427, D-0428, D-1022). Each placed relic also adds a little Prestige: [prestige.md](prestige.md) (D-0292).
- **Relics move freely between slots;** nothing rewards rotating them (D-0292).
- **Relics sell for gold,** the emergency gold (D-0291, D-0301), at half their price at the Market; the Broker's Hall's relic request pays the whole price x its multiplier (relics.md sections 5, 6).

## Images
- **Unit art is a fixed set shipped with the game:** a merc shows the sheet of its race, gender and highest-star skill, and a captive or thrall shows the sheet of its own race, gender and top skill (D-0327, which supersedes D-0316; D-0428). **Thralls get their own set** (D-0861, superseding D-0855; not drawn yet, samples in E-0358): one per race, gender and top skill, a combat skill collapsed to its class (378 sets), one image for captive and thrall alike, designed for the thrall at work: prisoner rags touched by background and job, one keepsake from the old life, restraints of iron, rope, hide and sometimes wood weighted by one of 20 temperaments (from the merc archetype), the temperament shown in poses and faces; no fetish gear. A game never generates unit images.
- **A combat skill's art is its style's** (D-0561 item 13): a style named like an old battle skill keeps that skill's sheets (both Two-handeds (D-0576), Polearm, Weapon and shield, Dual wield, Single weapon, Unarmed, Throwing, Holy, Animal companion, and Magic's Fire, Frost, Lightning, Dark); the rest fall back to one picture per class (Melee: Single weapon; Ranged: Shooting; Spirit: Holy Magic; Magic: its type's). No art is generated in this build. A skill with no art row falls back to the unit's next-highest skill (`ART_PENDING`, empty now). Claude's reading (build).
- **The reveal shows the sheet at once,** the splash plus six poses (D-0319), in every AI mode (D-0327). Detail: [ui-ai.md](ui-ai.md).

## Not in v5
- Trait choice at level-ups; the incapable and renown trait classes (D-0298).
- Rerolls of a finished relic, and Hone (D-0299). Material currencies come later, after the core settles ([forge.md](forge.md), D-0427).
- Gear, kits and a locker: no item worn for skill mods (D-0427).
- Captive or thrall rerolls, escapes and revolts (D-0299, D-0308, D-0428). (Winning a captive over into a merc and a thrall going back to the pens are built since D-0857.)
- A Fear dread for thralls (D-0299, D-0428).
- Captive forging, captive quality bars (Obedience, Clarity), temperament traits and Docile (D-0428); thrall loans, competitions and prisoner loans (D-0405, D-0428).
- Training Ground skill focus (D-0300).
- Race preferences in needs (D-0300).
- Relationships, faith, evolving stories and the AI game master (D-0291, D-0298).
- Tier 5, the step past level 20 (D-0300).

## Open details
- **Recruit level:** recruits join at Lv 1 and captives arrive with every trained skill at 1 (a captive has no level; a thrall starts at Lv 1, D-0428); the ticket's level applies to Materials only. Claude's reading.
- **The wild skill** is drawn from the non-combat skills; combat skills come only through the combat slot. Claude's reading.
- **Background skew:** a background's listed skills are weighted ×1.5 in the deal. Claude's reading.
- **Found-quality count:** a Material rolls 1 or 2 found qualities; the split is the balancer's. Claude's reading of D-0427.
- **Cell wants** follow the thrall, as a room's follow its merc. Claude's reading.
- **Thralls draw no wage** (Claude's reading of D-0299 and D-0308); a captive has none (D-0428).
- **Sell prices:** a captive's follows its worth and its best BASE skill, R(1★) × its worth × (1 + 0.15 × (best BASE skill − 1)), so training raises it a little; a thrall's follows its worth and its level, as shipped; the worth is built from its skills' stars, never its unit star (D-0464 item 2, D-0472 item 6; [balance.md](balance.md) "Sell floor"); relics go by star and level; the balancer prices all of them (Claude's reading of D-0428, D-0404 item 4; BT-011).
- **Passing a revealed recruit** leaves nothing; a revealed captive not kept can still be sold. Claude's reading of D-0301 and D-0304.
- **Faces** (mercs, captives and thralls) come from their sheet's splash; initials remain only as a fallback for a missing file (D-0327).
- **Terror below the level's need** caps a thrall's skills as low Morale caps a merc's. Claude's reading of D-0299 ("works the same way").
- **Pens:** in the Prison (D-1063); the pen cap and its tier steps are the balancer's (D-0428, BT-011).
- **Not decided (D-0428, D-0857):** the conversion's numbers (the Resistance table, winning over's × 1.5, the 6.25 slope (D-0902), the 20% floor; D-1188 moved them to the Pit), the Captive buyer's premium and how often it appears, the skill price slope, how many captives the Training Pit trains at once and its rate (BT-011); the new screens' text and ids.
- **Trainee XP** (the Training Pit's Trainee Job, thralls only, D-0428) is character XP, scaled by the Pit's output (Claude's reading of D-0300). The Training Ground has no Trainee Job since D-0414: its students are programs ([training.md](training.md)).
- **XP edge cases:** a goer on a run that ends early (a wipe, the hard stop) gets quest XP by the share of nodes passed; a Patient gets no XP that week; each Trainee's XP is the Trainee XP × the training building's full output (Trainees don't split it); merc XP and each skill's XP bank at most one level of overflow (D-0390). Claude's reading (build).
- **Relic Craftsmanship** is drawn at the forge around the Material's base star less the picks' cost, and is not capped by level (the level caps quality stars only; [forge.md](forge.md)). Claude's reading (build).
- **Looks:** a Looks body trait is the Very step (±2 CHA) 25% of the time (sketch). Claude's reading (build).
- **The improvised attack's skill** is read live (the best skill as it stands, for its level and the XP it earns); its class, move and mods are dealt once and kept (D-0631). Claude's reading (build).

## Core gaps
None.

## Build checklist
1. A merc's level never exceeds 20, and no skill's trained level exceeds 20; a skill is not capped by the merc's level (D-0291, D-0389).
2. With a full XP bar, a merc levels up at End week, after the week's wages, only if its Morale meets the next level's need (D-0544); while blocked, the bar holds one level of overflow and takes no more, and earned XP is never lost (D-0298, D-0308, D-0390). The same holds for every skill's bar.
3. A merc whose Morale supports a lower level L works at effective level L: HP and every skill's usable level are capped at L; its real level, XP and wage are unchanged, and the cap lifts when Morale recovers (D-0298, D-0390).
4. Merc XP comes from quests, home work and training; skill XP only from using that skill or being taught it (D-0298, D-0308, D-0405).
5. A skill's XP gain is cut to 20% for the first level past its star cap and to 2% for the next (D-0298).
6. Star caps follow the table: 1★ 5, 2★ 9, 3★ 13, 4★ 17, 5★ none (D-0298).
7. Effective skill level = trained level, read by every formula × its attribute factor; caps touch the trained level; requirements read the BASE trained level (D-0298, D-0389, D-0427).
7a. Wages use the real level, never the effective level or a skill (D-0389, D-0390).
8. Every merc has Nature, Athletics and Survival at 1★ or more (D-1046); a specific skill appears only with a star of 1½★ or more (D-0298).
9. No merc holds a skill below that skill's minimum star (D-0298).
10. A merc has 0, 1 or 2 combat skills; the higher star (a tie: the first rolled) fights and is its class, the other never fights but counts outside a fight like any skill; a new game's first starter has exactly one, a Guaranteed 4★ one, never Spirit, the other two roll like any recruit (D-0556, D-0561 item 3, D-0585).
10a. A fighter's move comes from its class's own pool of three dealt; a Magic merc's element is picked from two dealt (D-0556 item 13, D-0562).
10c. Each combat skill has one style trait from its class's list, never the same name twice; the fighting one is listed first and its skin is the weapon the fight call names; the style has no effect of its own (D-0584, D-0585).
10b. A merc with no combat skill improvises: a move from the pool of the class its best skill's attribute pairs with, at half effectiveness, at that skill's effective level × its attribute factor; a fight gives that skill the fight's skill XP (D-0556 item 1, D-0561 item 11, D-0631).
11. Attributes are 5.0–15.0 at roll, stored as whole tenths, fixed for life except through traits, injuries and the room or cell relic; each attribute's effect is linear in its unrounded distance from 10 (D-0298, D-0320, D-0457).
11a. Every skill works, at home, in checks and as its ability's level in the fight, at its effective level × (1 + 0.05 × (its attribute − 10)) (D-0346, D-0325, D-0332).
11b. Every combat skill has an attribute (Melee STR, Ranged DEX, Magic INT, Spirit CHA), and the card lists it with its class rule, move, mods and style (D-0332, D-0556).
12. A merc has exactly one race, one gender and one background, 1–3 personality traits and never both ends of a pair (D-0298).
13. A background has no gameplay effect beyond the skill deal (D-0298).
14. A merc at 0 HP takes a down of its quest's star on a random kind (a held kind stacks to the lowest star whose fee is at least the two injuries' fees together, up to 5★ (D-1103 point 1292: "the new severity should be the lowest thats at least the value of A plus the value of B"); with 3 injuries always a held one); an injury is −1 to its attribute a star until healed; no injury kills (D-0298, D-0305, D-1112).
14a. HP is full when the squad comes home, unless every Medicine good is out of stock: then the wounded keep their HP into next week, shown as "no medicine: the wounded stay wounded" (D-0305, D-0451, built). *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
15. A merc's room has one relic slot and a thrall's cell has one, both Type-gated; no equipped slot (D-0300, D-0427, D-0428, D-1022).
16. A Skill or Attribute quality on a room or cell relic applies to its unit, a fractional amount a star kept in tenths, no cap, on top of the slot's Morale or Terror (D-0427, D-0457, D-1022).
17. A recruit can be hired only into a free Dormitory room, a captive kept only into a free pen, and a captive broken into a thrall (won over into a merc) converts only into a free cell (room), waiting locked until one is free (D-0300, D-0428, D-0857); the overall manpower limit blocks neither a hire nor a conversion, but while the company is over it everyone's Morale (Terror) supports fewer levels (D-0813, D-0815, D-0839, D-0840).
18. Dismissing removes the merc for good; no action sells a merc (D-0291, D-0301).
19. A thrall can never be put on a quest squad or into a merc-only slot; a captive never quests, works or holds a Job (D-0299, D-0428).
20. A thrall levels up at End week like a merc, gated by its Terror (D-0544); a captive has no level or character XP and gains skill XP only from Training Pit lessons (D-0299, D-0428).
21. Captives, thralls and relics sell for gold at any time (D-0301, D-0320, D-0428).
21a. A captive's conversion lesson at the Training Pit makes it a thrall (1 week, a Trainer with any Intimidation) or wins it over into a merc as the weeks end (weeks = 1 + 6.25 x (1 - the Trainer's Leadership work / Resistance; point 1060), D-0902, refused under 20%; D-1244, D-1188, was the Captive Yard's Warden, D-0857); stopping the lesson loses its progress; the new unit keeps its identity, stars, BASE skills, traits and trained skill XP, and starts at Lv 1 with 0 XP; a thrall goes back to the pens for free (D-0428, D-0857, D-0859).
21b. Every Job slot the shipped game kept for captives takes thralls only (D-0428).
22. Every relic has one Type of eight, Craftsmanship, a static level, 2 to 4 qualities (found Element, Style, Attribute; forged Skill) and 0 to 2 traits (D-0299, D-0427).
23. No relic quality star exceeds the level cap (level 12 → at most 3★) (D-0299).
24. No relic rolls a combat skill as a Skill quality; Combat (Melee, Ranged) and Magic (Magic, Spirit) stand in (D-0299, D-0561 item 12).
25. A relic fits a slot only if its Type is one the slot asks for; matches of qualities only change its score (D-0427).
26. A slot's score counts Craftsmanship stars plus every wanted quality's stars plus trait bonuses; Type is a gate, not a score term (D-0299, D-0427).
27. A merc, captive or thrall shows the fixed-set sheet for its race, gender and top skill, in every mode; a game never requests a unit image (D-0327).
28. With the AI off, the engine alone builds a valid merc, captive and Material from its own deal, and deals each slot's Type (D-0298, D-0299, D-0304, D-0427).
29. With the Library built, any held skill of a merc or thrall below 5★ can be raised ½★ for gold and goods (never Prestige), each step dearer than the last; the skill keeps its level and XP; a captive cannot (D-0308, D-0468, D-0474).
