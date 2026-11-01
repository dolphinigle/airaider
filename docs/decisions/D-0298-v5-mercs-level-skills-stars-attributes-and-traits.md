---
id: D-0298
title: v5 mercs: level, skills, stars, attributes and traits
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0030]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Smaller decision 2 (NOW.md): mercs. What is already ruled: levels 1–20, a skill's level capped by both the merc's level and its talent star (a soft cap; 5★ has none; 0★ is incapable) (D-0291); work skills universal, specialized skills rare (D-0293); two locked core abilities, one per combat skill (D-0293); a mod count by star (D-0294); attributes fixed at recruitment, small bonuses (D-0293); traits in place of passive battle skills (D-0293); skill level is the main Power lever, about +20% damage and HP a level (D-0297).

The designer opened the pass, 2026-10-30: "key concepts we have now: level, skill level (which is capped by their level), star, star on each skill, skill being some are \"global everyone have\" while some others are only if they have stars ont hes kill. My take: we also want \"late game\" skills to have a minimum star (eg dark magic is only available at 2 star or higher), and a limitation for battle skills to have at most two. any other design? also effect o level, how to level up skills, oh an dattributes too."

## Decision

- **A merc has a level, a star, and a star on each skill**; a skill's level is capped by the merc's level (D-0291) (designer).
- **Universal skills: every merc has them; specialized skills only when the merc has a star in them** (designer).
- **Late-game skills have a minimum star**: Dark Magic exists only at 2★ or higher (designer).
- **At most two battle skills per merc** (designer).

**The designer's rulings on Claude's first draft** (2026-10-30: "no dont like star as budget. star should be probablity nudger. star as budget means if you see low star its auto delete. with one battle skill only gets one. so mercs can get 0, 1, or 2. skill star raising should be an item, pls check the item that rerolsl stars etc. it should be in that category. i think the comfort need is a REQUIREMENT to click level up on hero. remove the choice trait i think? that can be a future todo but defo not for v5. merc XP should be separate from skill XP. xp count halfing after star soft cap is \"too easy\"? it should be like decrease by 80%, then 98%, then etc? attributes: key design: ROLEPLAY. so we want STR DEX INT CHA CON i think? pls check v4 for the distribution, i like that version. eac should have minor efects so 3-5% sounds about right. each non battle skill has their associated attribute so no need to spell directly there. cobmat eff: STR: +damage. DEX: +attack speed (lower cd). CON: +hp%. CHA: no idea. INT: +exp"):

**Stars**
- **The merc's star nudges probabilities; it is not a budget.** It raises the odds of good skill stars and more mods, but a low-star merc can still roll a great skill. A budget would make every low star an auto-dismiss.
- **A merc has 0, 1 or 2 battle skills, one ability each.** One battle skill gives one ability.
- **A skill star rises only by an item**, in the merc-currency category (v4's tiered Star-up and the rerolls, archive/v4/design/mercs.md). Claude's notes: a **Skill Star-up**, tiered like v4's (an N★ one raises a skill +½★, to at most N★), a rare quest drop; the player picks the skill (it is for keeping a veteran) and the skill keeps its level, unlike v4's merc Star-up, which reset the level.
- Claude's notes: **minimum stars make late skills late for free**: higher-star recruits grow commoner over the game (D-0291), so a 2★-minimum skill shows up mid-game. Tiers: common (any star), advanced (2★+), elite (3★+); the list per skill is open.

**Level and XP**
- **Merc XP and skill XP are separate.** Claude's notes: merc XP from quests (findings: quests as the merc XP unit, E-0008) and home work (D-0291); skill XP from use (a farmer's Farming, both battle skills in a fight, a check's tested skill), as in RimWorld.
- **Levelling up is a click, and Comfort is its requirement**: when a merc's XP is full, the player levels it up only if its Comfort meets the next level's need. Claude's notes: the XP waits meanwhile, so a merc short of Comfort never loses XP.
- **Past a skill's star soft cap, XP falls off steeply**: about −80% for the first level past it, −98% for the next, and so on, so a skill gets one, rarely two, levels past its star.
- Claude's notes: **merc level** caps every skill, sets HP (about +20% a level, D-0297) and raises Comfort need and wages (D-0291); **skill level** scales its ability's damage (D-0297) or its work output and check odds. A skill at the merc's level keeps its XP and levels when the merc does. No skill decay: it would punish the wide roster (D-0293).
- Claude's notes: **the Training building** (NOW item 4) turns a merc's week into XP for one skill, slower than use.

**Attributes: the key design is roleplay**
- **Five: STR, DEX, INT, CHA, CON**, rolled as in v4: each on its own, 5–15 on a bell curve, 10 the most common (archive/v4/design/mercs.md: 5 and 15 0.1%, 6 and 14 1%, 7 and 13 5%, 8 and 12 14%, 9 and 11 19%, 10 21.8%).
- **Minor effects, about 3–5%.** Claude's notes: 1% per point from 10, so most mercs are within ±2% and the extremes ±5%.
- **Every non-battle skill has its attribute**, which boosts it.
- **Combat:** STR +damage; DEX +attack speed (shorter cooldowns); CON +HP%; INT +XP. Claude's notes: CHA +quest gold, summed over the squad (v4's rule); INT on merc XP (v4's rule).

**Traits** (in place of passives, D-0293). **No trait choice at level-ups in v5** (a future todo). Claude's notes, still open:
- 1–2 at recruitment, more from events; good and bad, as in RimWorld (Tough, Glutton, Greedy, Night Owl).
- Traits don't follow the star, so a low star still has reasons to stay (D-0293: reward a wide roster).
- Event traits make stories: Scarred after a close call (D-0291: close calls are the attachment).
- Traits shape, not flat power: flat +damage traits make every merc good everywhere (D-0293).

**The merc card** (designer, 2026-10-30: "goal of this phase: you ascii art a character /merc card and all of the mechs there should be explainalbe now. and in particular we havent talked about traits -- we have to later but together with captives / reelics." and "also unsure if we want relics to have skills too"). Claude's draft; numbers are examples, not balance:

```
╔═ BRANN HOLT ══════════════════════ 3★ ══ Lv 7 ═══════════╗
║ (1) XP ▓▓▓▓▓▓▓▓▓▓ FULL   [LEVEL UP] locked: Morale 11/13
║ (2) HP 172    Wage 6g/wk    Morale 11 (Lv 8 needs 13)
╟─ ATTRIBUTES (3) ───────────────────────────────────────────
║ STR 12  +2% damage        DEX  9  −1% attack speed
║ CON 13  +3% HP            INT 10  ±0 XP
║ CHA  8  −2% quest gold
╟─ BATTLE (4) ───────── star  level  cap ───────────────────
║ Two-handed           3★    7      13
║   Cleave: 80% + 50% to all others, 6s, Physical → Fire
║ (5) mods: Potent +10%, to Fire +8%
║ Holy Magic           2★    7      9
║   Blessed Strike: 80%, Strength on an ally, 5s
║     mods: Potent +10%, Keen +10% crit
╟─ WORK (6) ────────── star  level  cap  attr ──────────────
║ Farming        all   1★    6      5    CON  (7) XP −80%
║ Construction   all   2½★   7      11   STR
║ Woodcutting    all   2★    5      9    STR  ▓▓▓░░
║ Cooking        all   0★    1      —    DEX  incapable
║ Doctor     special   2★    4      9    INT  (min 2★)
╟─ TRAITS (8) ───────────────────────────────────────────────
║ (designed with captives and relics)
╚════════════════════════════════════════════════════════════
```

1. Merc XP (separate from skill XP) fills from quests and home work; full XP waits for the player's level-up click, which needs the next level's Morale.
2. HP from merc level × CON; wages and Morale need rise with level (D-0291).
3. Five attributes, 5–15, 1% a point from 10 (roleplay; minor).
4. 0–2 battle skills, one ability each, locked (D-0293); the ability's damage scales with its skill's level (D-0297). A skill's level ≤ the merc's level and soft-capped by its star (cap column, Claude's draft: 4 a star + 1).
5. Mods: count nudged by the merc's star (D-0294); a conversion changes the damage type.
6. Work skills: "all" = universal (every merc, 0★ incapable); "special" only with a star, some with a minimum star. Each has its attribute.
7. Past the star's cap, XP falls −80%, then −98%.
8. Traits: designed with captives and relics; whether relics have skills too is open for that pass.

**The designer's rulings on the card** (2026-10-30: "hmm change comfort to Morale then. other than that looks good? what do you think? the star math should be like in v4 docs (not the impl): that its a distribution. having a higher tier on the unit icnrease its chance. for sskills, i think you want to like: either you set a number of skills (eg 3-6) then set all those to stars and leave all the remaining default oneas at 1 star, OR, you roll for each, a CHANCE for it to be \"chosen\" then star it? im leaning towards the second but the number of skills, with a minimum of 2 maybe and average 4/5, then use a distribution to pick randomly, then ask ai to pick which ones, with one picked at random regarldess? give ideas on how to select the starred skils"):
- **Comfort is renamed Morale** (D-0291's Comfort: the weekly upkeep that gates level and stands in for loyalty).
- **Stars are a distribution, as in v4's docs** (archive/v4/design/mercs.md §Stars): a higher merc star makes higher skill stars likelier.
- **Starred skills, the designer's lean:** the number of starred skills is rolled from a distribution (at least 2, average 4–5); the AI picks which, with one picked at random regardless; the rest stay at the default 1★.

Claude's notes on picking the starred skills, for the designer's ruling:
- **The count ignores the merc's star** (2: 10%, 3: 20%, 4: 25%, 5: 25%, 6: 15%, 7: 5%; average 4.4), so a low-star merc isn't also a narrow one; the star only shifts how high each one is.
- **Roll the stars first, then fill the slots:** each slot's star from the merc-star-shifted distribution; a slot can only take a skill whose minimum star it meets, so late skills stay rare with no extra rule. The highest slot is the merc's signature skill.
- **Battle skills by the engine:** 0/1/2 (working 15/45/40%) rolled before the rest, since combat count is balance; the AI only picks which.
- **Engine deals, AI picks, one wild slot:** for each slot but one the engine deals 3 fitting skills and the AI picks the one that fits the character (findings: AI picks from engine deals, E-0011; left free it collapses, E-0013). The wild slot is pure random: the soldier who is a great cook.
- **A background lean for the core without AI:** the engine rolls a background (Farmer, Soldier, Scholar) that weights its deals ×1.5 (v4's lean), so the engine's own pick is coherent too.
- **Unstarred universal skills stay at 1★** (cap 5); **0★ incapable comes from a trait** (RimWorld's "incapable of" from a backstory), designed with traits.

**The designer's rulings on the picking ideas** (2026-10-30: "engine roll for battle skill count should be more like 50/10/40 i think. to avoid feel bads. also i want battle skills to only count as one skill from the number picked at (1) regardless even if its one or two skills, since they are basically 'combat\" skill. isnt it better for ai to pick together? eg say you want 5 skills. offer like 10 random ones then it picks 5 instead of 3 offered 5 times?"):
- **Battle skill count: 0 / 1 / 2 at about 50 / 10 / 40%**, so a lone ability is rare (it feels bad).
- **Battle skills take one slot of the starred-skill count**, whether one or two: together they are the merc's "combat".
- **The AI picks all the skills together from one deal**: for 5 skills, the engine deals about 10 and the AI picks 5.

Claude's notes:
- **One deal is better:** the AI sees the whole merc and picks a coherent set, in one call (cheap prompts, D-0278). Variety still comes from the engine's deal (findings: variety only from dealt inputs).
- **The deal:** about 2 × the count, filtered to skills whose minimum star the best rolled star meets; battle skills dealt in the same call when the merc has the combat slot (about 4 offered for 2 picked).
- **The AI lists its picks most important first; the engine hands out the rolled stars in that order**, swapping where a minimum star isn't met. The AI never sees star math, and its first pick is the signature skill.
- **The AI's pick is enough for the lean** (designer, 2026-10-30: "the \"more likely\" is it enough to be done by ai? also we still want a random one too"). Claude: yes. The deal is plain random (filtered by minimum star), and choosing the set that fits the character is the AI's whole job, as E-0011 found it does better than a stat lean. The background ×1.5 lean is dropped. Without the AI, the engine picks from the deal at random, and a random set still plays (RimWorld mercs are often odd).
- **One skill is completely random** (designer, 2026-10-30: "like one should be completely random" and "otherwise ai will just keep picking safe choices"). **The wild slot stays outside the deal:** the engine adds one random skill, so the AI picks count − 1.

**The designer's rulings on E-0030** (2026-10-30: "the rolls should be distribution. other than that yea thats fine test again. for the fight thing just make it so at new game two of the starter 3 mercs can fight."):
- **A skill's star is rolled from a distribution** (not the merc's star plus an offset), tilted by the merc's star. Claude's working one (E-0030 C): weight q^steps over 1½★–5★, q = 0.4 × 4^((merc★ − 1)/4); a 1★ merc holds a 3★+ skill 26% of the time, a 3★ 89%.
- **A new game's 3 starter mercs include 2 who can fight**; recruits keep 50/10/40.

**Tested (E-0030):** the AI pick plus one random skill makes coherent mercs, built around the random skill. With the distribution, a 1★ merc holds a 3★+ skill 26% of the time. Claude's notes: **a minimum star is a floor**: a picked skill below its minimum is raised to it, so the AI's order stands (3 of 8 mercs, +½ to +1★). **The deal holds back minimum-star skills instead** (designer, 2026-10-30: "i think it should be like this. say, there is only one 2 star. then you should only give it one skill with minimum star to the selector. or something. anyways ok i think it works well enough, lets keep this."): the deal offers no more minimum-star skills than there are rolled stars that meet them. Claude's notes: the floor stays as the engine's fallback. **Merc generation is kept as tested** (designer).

**Star caps and the skill list** (designer, 2026-10-30: "the star cap from earlier looks fine just use the table. ok skills list list next. pls note skill list can GROW as we add more stuffs in buildings. propose first. the battle skills are done right so only the non battle ones remain"):
- **Star caps:** 4 levels a star plus 1, floor 5: 1★ 5, 1½★ 7, 2★ 9, 2½★ 11, 3★ 13, 3½★ 15, 4★ 17, 4½★ 19, 5★ no cap. Past the cap, XP −80%, then −98% (above).
- **The skill list can grow** as buildings are added. Battle skills are done (D-0296).

Claude's proposal, the non-battle skills (for the designer's ruling):

| Skill | Kind | Attr | Min | Used in |
|---|---|---|---|---|
| Farming | universal | CON | | Farm, Gardens; food |
| Woodcutting | universal | CON | | Woodcutter; wood |
| Survival | universal | CON | | quest checks: foraging, weather, the road |
| Construction | universal | STR | | building and upgrading |
| Mining | universal | STR | | Mine, Quarry |
| Cooking | universal | DEX | | Kitchen; the Morale ladder's cooked food |
| Crafting | universal | DEX | | Workshop: tools, furniture, bulk goods |
| Smithing | special | STR | | Smithy: gear (v4 kits, Path of Exile forging) |
| Tailoring | special | DEX | | clothes, room furnishings (Morale) |
| Scouting | special | DEX | | quest checks: ambushes, what a quest shows |
| Stealth | special | DEX | | quest checks: sneaking, locks, traps |
| Negotiation | special | CHA | | trade prices, relic sales, talking checks |
| Performance | special | CHA | | Tavern: Morale for others |
| Animal Handling | special | CHA | | Pens and Stables; beast checks |
| Warden | special | CHA | | captives: labor output, keeping them in line |
| Leadership | special | CHA | 2★ | foreman: boosts a building's other workers; rally checks |
| Doctor | special | INT | 2★ | Infirmary: injuries, operations |
| Alchemy | special | INT | 2★ | Apothecary: potions, quest consumables |
| Teaching | special | INT | 2★ | Training building: XP for the merc trained |
| Lore | special | INT | 2★ | Library; ruins and magic checks |
| Engineering | special | INT | 3★ | late buildings, machines, siege and trap checks |

- **Universal skills are the labor every merc can do**; special skills are the reason to recruit someone. Seven and fourteen, with 4 STR, 5 DEX, 5 CHA, 5 INT and 3 CON skills (CON also gives HP).
- **Every special skill has a job and a quest use**, or it is dead weight on a card; Scouting and Stealth are quest-only, which makes them the quest-week skills.
- **Research is cut:** research is bought with Prestige (D-0292), so a Research skill would compete with it; Lore takes the Library.
- **Warden** is the captives' skill (smaller decision 2, captives); **Teaching** gives the Training building (NOW item 4) its worker.
- **Growth later:** Brewing, Jewelcrafting, Masonry and the like arrive with their buildings.

**The designer's skill list** (2026-10-30: "common skills should be: Nature (farming, woodcutting), Survival (quest scouting), Construction (also for repairs), Mining, Cooking, Crafting (incl tailoring), Performance (morale, prestige), Negotiation (merchant jobs), Leadership (teaching in tactic room, etc), Intimidation (captive work), Lore. Specific skills: Smithing, Roguery, Animal handling, Doctor, Alchemy. also please check skills in v4 and in dnd and in rimworld if were mssing some keys tuffs"), replacing Claude's proposal above:
- **Common (universal):** Nature (farming, woodcutting), Survival (quest scouting), Construction (repairs too), Mining, Cooking, Crafting (tailoring too), Performance (Morale, Prestige), Negotiation (merchant jobs), Leadership (teaching in the tactics room and the like), Intimidation (captive work), Lore.
- **Specific (special):** Smithing, Roguery, Animal Handling, Doctor, Alchemy.

Claude's notes, checked against v4's 11 check skills, D&D 5e's 18 and RimWorld's 12 (for the designer's ruling):
- **Covered:** RimWorld's Plants (Nature), Construction, Mining, Cooking, Crafting, Animals, Medical (Doctor), Social (Negotiation); D&D's Nature, Survival, Performance, Intimidation, Animal Handling, Medicine (Doctor), Persuasion and Deception (Negotiation), Arcana, History and Religion (Lore), Stealth, Sleight of Hand and Acrobatics (Roguery); v4's Survival, Intimidation, Lore, Smithing, Cooking, Thievery (Roguery), Persuasion (Negotiation).
- **Missing, worth adding:**
  1. **Athletics** (v4, D&D): climbing, swimming, breaking doors, hauling loot. The commonest physical check in both; without it every physical obstacle falls to Survival. Common, CON or STR.
  2. Artistry (RimWorld's Artistic): dropped later, below.
- **Missing, folded in:** Perception (spotting ambushes) into Survival; Streetwise (rumors, city ways, v4) and Investigation into Roguery; Insight into Negotiation; Engineering (v4) into Construction until late buildings bring it back.
- **Left out on purpose:** RimWorld's Intellectual (research is bought with Prestige, D-0292).
- **Attributes (roleplay):** Nature CON, Survival DEX, Construction STR, Mining STR, Cooking CON, Crafting DEX, Performance CHA, Negotiation CHA, Leadership CHA, Intimidation STR, Lore INT; Smithing STR, Roguery DEX, Animal Handling CHA, Doctor INT, Alchemy INT; Athletics CON. That is STR 4, DEX 3, CON 3, CHA 4, INT 3.
- **Minimum stars:** Doctor and Alchemy 2★ (as tested); none on the common skills.

**Ruled** (designer, 2026-10-30: "yup add Athletics and Artistry. \"Intellectual\" is merged into Lore i think. minimum stars after this. show me the battle/common/special skills list first"): **Athletics is a common skill; RimWorld's Intellectual is merged into Lore.** Minimum stars come next.

The list now (32 skills; it grows with buildings):
- **Battle (14, D-0296):** Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Shooting, Throwing, Fire Magic, Frost Magic, Lightning Magic, Holy Magic, Dark Magic, Animal Companion.
- **Common (12):** Nature, Survival, Athletics, Construction, Mining, Cooking, Crafting, Performance, Negotiation, Leadership, Intimidation, Lore.
- **Specific (5):** Smithing, Roguery, Animal Handling, Doctor, Alchemy.

**Moved to specific** (designer, 2026-10-30: "ok move to specific: Crafting, Cooking, Survival, Performance, Negotiation, Leadership, Intimidation, Lore"), after Claude's review (the common skills cover the first buildings; minimum stars, not the split, make specific skills late; a quest check never requires a specific skill):
- **Common (4):** Nature, Athletics, Construction, Mining. (Construction was removed later, below: three common skills.)
- **Specific (14):** Cooking, Crafting, Tailoring, Survival, Performance, Negotiation, Leadership, Intimidation, Lore, Smithing, Roguery, Animal Handling, Doctor, Alchemy.

Claude's notes: with Cooking specific, the Kitchen (the first Morale step after food, D-0291) waits for a cook, so the starter roll should hold one; and a quest check that names a specific skill needs a common fallback (Athletics, Nature) or the right recruit becomes a gate.

**Attributes and Construction** (designer, 2026-10-30: "ok attributes. Nature is INT. the rest are good. con being thin is fine."): **Nature is INT**; the rest as Claude listed (Athletics and Cooking CON; Construction, Mining, Intimidation, Smithing STR; Crafting, Tailoring, Survival, Roguery DEX; Performance, Negotiation, Leadership, Animal Handling CHA; Lore, Doctor, Alchemy INT). CON stays thin. Construction stays apart from Athletics (the designer asked; Claude: merged, one skill would rule both the base and quests).

**Minimum stars** (designer, 2026-10-30: "fire and frost magic should be 2 star minimum. dark and holy 3 star. alchemy, artistry 3 stars."), on Claude's proposal:

| Min | Specific skills | Battle skills |
|---|---|---|
| any (starred skills are 1½★+) | Cooking, Crafting, Tailoring, Survival, Negotiation, Intimidation | Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Shooting, Throwing |
| 2★ | Performance, Leadership, Lore, Smithing, Roguery, Animal Handling, Doctor | Fire Magic, Frost Magic, Lightning Magic, Animal Companion |
| 3★ | Alchemy | Holy Magic, Dark Magic |

Common skills have no minimum (every merc has them).

**Merc traits** (designer, 2026-10-30, on Claude's answer to "do you think its also more fun if merc traits have tiers?": "sounds good. in that case we can design mercs first."):
- **Merc traits are mostly binary, with 3–4 RimWorld spectrums** (Lazy → Hard Worker → Industrious; Pessimist → Optimist → Sanguine). A trait is personality, not a number chase; mercs already have graded stars and attributes.
- **A trait's star is its rarity, not its strength** (v4, D-0148): rarer traits are weirder, not bigger. **Superseded the same day** (designer, 2026-10-30: "yea. no need explicit star for traits. implicit / rarity bias is fine."): **traits show no star**; rarity only weights the roll, hidden.
- **A trait can set a room taste** in the relic quality vocabulary (Magpie likes Shiny; Antiquarian likes Ancient, D-0299): traits decide what a merc wants, relic grades how well a room gives it.
- **Merc traits are designed first**, then captives and relics.

**Trait kinds** (designer, 2026-10-30: "i think the separation between personality and body trait we had is good. everything should be a trait i think, for exaple Race, Gender, pls check what other \"classes\" we can get that is not already covered by skills. eg check with fort of chains, crusader kings, etc."):
- **Personality and body stay separate kinds**, as in v4.
- **Everything about a merc that isn't a skill or an attribute is a trait**: race and gender too.

**Trait classes** (designer, 2026-10-30: "include: race, gender, personality, body, background. also injury from v4. incapable we'll defer until after v5. we can add renown after v5."), from Claude's survey of Fort of Chains, Crusader Kings 3, RimWorld, Battle Brothers and v4:
- **In v5:** race, gender, personality, body, background, and injury (v4: an injury is a trait with one effect, kept until treated, archive/v4/design/quests.md).
- **After v5:** incapable (RimWorld's "won't do X"), renown (deeds).
- Not taken: taste, vice and coping (Claude offered them); congenital gifts (attributes cover them); relationships, faith, criminal records (later, the AI game master).

**Background** (designer, 2026-10-30, on Claude's sample cards: "ok the background trait should DEFINITELY be reskinnable by the ai. for example, laborer background reskinnable to quarryman. background trait should have no effects in gameplay since it \"drives\" the ai already, or its effect should be to skew what skills are given to ai (but only slightly). looks good"):
- **A background is a generic category the AI reskins** for the merc: Laborer → Quarryman.
- **No gameplay effect**: it drives the AI. At most it slightly skews which skills the AI is dealt. Claude's notes: so the Morale-need and wage differences in the sample cards move to personality traits (a Spoiled trait: Morale need +2), or drop.

**The trait list: v4's, with v5 effects** (designer, 2026-10-30: "ok. i think you want to keep the effects manageable though, not extreme. anyways, those traits looks good. next show me your proposed list of traits, or rather, just use v4 list of traits, i think those were good enough. then make their effects. then propse"). Claude's proposal; sizes are balance. Rules: effects mild (5–20%); personality acts on what the player sees (Morale, wages, food, home output, the weekly report, fleeing), never flat combat power; body is physical, so it may touch combat a little; every merc has at least one upside.

- **Race** (one; v4): human (none), wolfkin DEX +1 / INT −1, catfolk CHA +1 / CON −1, elf INT +1 / STR −1, dragonkin CON +1 / DEX −1, orc STR +1 / CHA −1. **Gender** (one): flavor.
- **Background** (one; no effect, a slight skill skew; the AI reskins it): Soldier (Polearm, Weapon and Shield, Leadership), Farmer (Nature, Animal Handling, Cooking), Hunter (Shooting, Survival, Animal Handling), Thief (Dual Wield, Roguery), Sailor (Single Weapon, Athletics), Laborer (Two-handed, Athletics, Mining), Thug (Unarmed, Intimidation), Bandit (Throwing, Intimidation, Survival), Merchant (Negotiation, Roguery), Entertainer (Performance, Throwing, Negotiation), Cook (Cooking, Crafting), Mercenary (Two-handed, Intimidation), Monk (Unarmed, Lore, Nature), Priest (Holy Magic, Doctor, Lore), Apprentice (Fire, Frost, Lightning Magic, Lore), Smith (Two-handed, Smithing, Mining), Physician (Doctor, Alchemy), Scholar (Lore, Alchemy), Artisan (Crafting, Tailoring), Officer (Leadership, Single Weapon), Knight (Weapon and Shield, Leadership), Noble (Single Weapon, Leadership, Negotiation), Assassin (Roguery, Alchemy, Throwing), Witch (Dark Magic, Alchemy), Wizard (Fire, Frost, Lightning Magic, Lore).
- **Body** (0–1, v4 odds 70 / 27 / 3% for two), four axes. **Ruled** (designer, 2026-10-31: "strength to nature makes no sense. strength just say +1 STR. health same just +1 CON. Height good. Fat should just be +1 CON but eat more food, the other reverse. 50% more food too extreme maybe 25%. for the personality rmb combat is simple. so many of yours doesnt work fix"):

  | Axis | One end | Other end |
  |---|---|---|
  | Strength | Strong: STR +1 | Weak: STR −1 |
  | Health | Tough: CON +1 | Frail: CON −1 |
  | Agility (C) | Nimble: DEX +1 | Clumsy: DEX −1 |
  | Wits (C) | Clever: INT +1 | Dim: INT −1 |
  | Height | Tall: +5% damage, +5% cooldowns | Short: +5% dodge, −5% damage |
  | Build | Fat: CON +1, eats +25% food | Skinny: CON −1, eats −25% food |
  | Looks | Handsome: CHA +1; Very Handsome: CHA +2 (Beautiful, Very Beautiful by gender) | Ugly: CHA −1; Very Ugly: CHA −2 |

  Marks (40%, at most one): Sharp-eyed +5% crit chance; Scarred, looks only.
  **Looks added** (designer, 2026-10-31: "ok slot design is a todo after this. for example, we want captive slots to also reward hvaing certain traits. for example (i forgot toa dd these traits, pls add to body traits), performance gain extra from having the \"handsome/beautiful\" trait and worse from the ugly trait"). **Four steps** (designer, 2026-10-31: "should be four traits there: handsome, very handsome, ugly, very ugly"): Very Ugly, Ugly, Handsome, Very Handsome. **They only shift CHA** (designer, 2026-10-31: "they just +cha or +2cha"): ±1, or ±2 for Very. CHA already reaches Performance.
  **DEX and INT axes added** (designer, 2026-10-31: "guess we want INT and DEX too?"), so every attribute has a body axis; the names (C) are Claude's.
- **Personality** (1–3 at 25 / 50 / 25%): v4's ten pairs, never both ends. **Ruled** (designer, 2026-10-31: "brave/craven shuld be STR/DEX. calm wrathful should be +CON/-STR or the opposite. humble/proud should be two stats, pls suggeste. Patient/reckless is CON/DEX. gregarious/quiet should be INT/CHA. i think most should just be two stats? since stat indirectly helps their corresponding labor. unless it makes no sense then you can pick special eff. Add Diligent/Lazy which is the morale vs work output."): **most pairs are +1 to one attribute and −1 to another** (attributes already reach labor and combat); a special effect only where stats make no sense; **Diligent / Lazy added: Morale against home output** (it replaces the work spectrum). Claude's picks are marked (C).

  | Pair | One end | Other end |
  |---|---|---|
  | Brave / Craven | STR +1, DEX −1 | DEX +1, STR −1 |
  | Calm / Wrathful | CON +1, STR −1 | STR +1, CON −1 |
  | Humble / Proud (C) | CON +1, CHA −1 | CHA +1, CON −1 |
  | Patient / Reckless | CON +1, DEX −1 | DEX +1, CON −1 |
  | Gregarious / Quiet | CHA +1, INT −1 | INT +1, CHA −1 |
  | Kind / Cruel (C) | CHA +1, STR −1 | STR +1 (Intimidation: captive work), CHA −1 |
  | Stubborn / Fickle (C) | STR +1, INT −1 | INT +1, STR −1 |
  | Zealous / Cynical (C) | CON +1, INT −1 | INT +1, CON −1 |
  | Temperate / Greedy (C, special) | wage −20%, squad quest gold −5% | wage +20%, squad quest gold +5% |
  | Chaste / Lustful | INT +1, DEX −1 (C: which end) | DEX +1, INT −1 |
  | Honest / Deceitful | CHA +1, DEX −1 | DEX +1 (Roguery), CHA −1 |
  | Diligent / Lazy (special) | +10% home output, −1 Morale | +1 Morale, −10% home output |

  **All ten attribute pairs are used** (designer, 2026-10-31: "DEX/INT fits chaste/lustful. add honest/deceitful yea for DEX/CHA."): Chaste / Lustful moves to DEX/INT; Honest / Deceitful (Crusader Kings 3) takes DEX/CHA. Special pairs: Temperate / Greedy, Diligent / Lazy.

  | Spectrum | Steps |
  |---|---|
  | Mood | Depressive −2 Morale · Pessimist −1 · Optimist +1 · Sanguine +2 |

- **Injury** (earned on quests, kept until a Doctor treats it; v4's twelve): Broken Arm −20% ability damage; Cracked Ribs −15% HP; Twisted Ankle +20% cooldowns; Concussion −10% check odds; Deep Gash starts fights at 80% HP; Torn Muscle STR −3; Sprained Wrist DEX −3; Ringing Ears INT −3; Black Eye CHA −3 (v4's LUK is gone); Fever −1 Morale a week; Bad Back −20% home output (new: v5 has home work); Shaken −10% damage. Claude's notes: an injury records where and when it happened (attachment).

**Injuries** (designer, 2026-10-31: "injuries are fine, i think just make them each give -4 to a stat. the main effect will be on skills anyways, e.g., for farming nature is CON right so -4 there will be felt."): **each injury is −4 to one attribute**, felt mostly through the skills it drives. Claude's mapping: Broken Arm, Torn Muscle, Bad Back STR; Twisted Ankle, Sprained Wrist DEX; Concussion, Ringing Ears INT; Black Eye, Shaken CHA; Cracked Ribs, Deep Gash, Fever CON. Claude's notes: Nature was ruled INT (above), so a farmer feels a Concussion, not Cracked Ribs; and at 1% a point, −4 is −4% output, so for injuries to be felt an attribute point may need to be worth more (the designer's "3–5%" could be per point).

**The merc card is done** (designer, 2026-10-31: "eh those are balance issues. doesnt mater."): Nature's attribute for injuries and how much an attribute point is worth are balance.

**Construction is removed as a skill** (designer, 2026-10-31, during the building pass, D-0300: "Hmm im thinking construction is not a great fit for our game. maybe we remove the skill. it seems to be a chore to do if we have to assign construction guy to every upgrade etc instead of having it instantly happen."): **building and upgrading happen instantly**, with no worker assigned. The common skills are now three (Nature, Athletics, Mining), and the non-battle skills 17 (3 common, 14 specific). The Laborer background's skew is now Two-handed, Athletics, Mining. Earlier lists and sample cards that name Construction predate this.

**Artistry is dropped** (designer, 2026-10-31: "im thinking to drop artistic actually. it overlaps with performance. yea actually drop it." Then: "drop in the ENTIRE docuemnt"): it overlaps Performance. It is removed from every list in D-0298, D-0299 and D-0300; only verbatim quotes still name it.

**Tailoring is a specific skill, like Crafting** (designer, 2026-11-01, asking "do you think Tailoring skill good to add?", then on Claude's yes: "ok add Tailoring skill."). It replaces the "Crafting (incl tailoring)" of 2026-10-30. Tailoring runs the Tailor (cloth: the Clothing need, towels, bath robes, bandages, rags); Crafting keeps the Workshop. Claude called it common in chat by mistake; Crafting is specific ("ok move to specific: Crafting, ..."), so Tailoring is specific too, with DEX and no minimum star, as Crafting has (Claude's notes, for the designer's ruling). With Artistry gone and Tailoring in, the non-battle skills are 17 again (3 common, 14 specific). The Artisan background takes Tailoring in place of the removed Construction. Every other workshop already has its own skill, so one skill no longer runs the two busiest workshops. D-0299's skill qualities gain Tailoring (a Tool with Skill: Tailoring, such as shears).

**Skill levels can be fractional** (D-0304) (designer, 2026-11-01: \"pls ensure the docs write that now skills can be fraction, esp. the balancer and implementor later.\"). Gear mods add decimal skill levels ("+0.8 Doctor", about +3 at 5★), so a merc's **effective skill level is a decimal**: the trained level (whole numbers, from XP) plus gear. For the balancer and the implementer: every formula that reads a skill level (ability damage, work output, check odds, Job effectiveness) takes a decimal, never rounded; the level cap by merc level and talent star applies to the trained level only, and gear adds on top (D-0304: only the 5★ mod cap is hard).

**Morale below the level's requirement caps the skills** (designer, 2026-11-01, NOW item 7, on Claude's proposal to drop D-0291's leaving: "if merc morale drops under the level req just add a peantly to all its skills, ie skill level is capped by level right so just penalty them to be eg say enough morale only for level 3, then levle 3."). A merc whose Morale supports only a lower level works and fights with every skill capped at that level (a Lv 8 merc with Morale for Lv 3 has its skills capped at 3). It lifts as soon as Morale recovers. Claude's reading: the cap is on the trained part only, so gear's decimal levels still add on top (D-0304); HP and the merc's level itself stay. **No merc leaves over unmet needs:** this replaces D-0291's "a merc whose needs stay unmet for too long leaves".

**Negative gold stays** (designer, 2026-11-01, on Claude's rule that wages are always paid and nothing gold-priced can be bought below 0: "negative gold is fine, keep it. disallows you from spending gold on most stuffs"). Wages are paid even into debt; below 0 the player can't spend gold on most things (buildings, forging, the Market). Which spends stay allowed is the build's detail (Claude: only the weekly wages).

## Consequences

- The merc card is designed: level and Morale with the level-up click, the merc star and skill stars (a tilted distribution), minimum stars, 0–2 battle skills, 4 common and 14 specific skills with attributes, star caps and XP falloff, attributes, and traits (race, gender, background, body, personality, injury).
- Balance, later: XP curves, HP and wages per level, Morale numbers, attribute point size, the Skill Star-up's tiers and drop rate, Nature's attribute for injuries.
- Next: captives and relics (D-0299).
