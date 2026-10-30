# Mercs

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

What a merc is made of (stats, skills, talents, level) and how they grow.

## Stats (D-0096 → D-0200)

**Percent effects use Path of Exile wording (D-0082):** *increased/reduced* add together into one multiplier; each *more/less* multiplies on its own. Final = base × (1 + Σ increased − Σ reduced) × Π(1 ± more/less).

Six stats, each a number of **coins**, about **10 → 20** over a career. Checks and attacks flip **attribute + skill level** (D-0069); a status with potency always lands (D-0286 proposed: ailments on a shown % against Ailment resistance) and its potency comes from its own flip (D-0255); one without lands on a pure % (D-0115 → D-0178). Foes scale by HP.

Each stat also has a small **passive**, counted from **10 = no effect**: above helps, below hurts (D-0081):

| stat | covers | skills | passive |
|---|---|---|---|
| **STR** | strength | its battle and check skills | **1% increased damage per point above 10** (designer; reduced below), on all damage |
| **DEX** | agility, hands, reflexes, aim | its battle and check skills | **speed coins** (turn order; scale left to the balance pass, designer; placeholder speed coins = DEX) |
| **INT** | intelligence | its battle and check skills | **increased merc XP** (**3% per point above 10**, D-0084 → D-0200; reduced below; no skill XP since D-0244) |
| **CHA** | charisma | its battle and check skills | **increased quest gold** (designer), **summed over the squad** (designer), each merc 1% per point from 10 (working; reduced below) |
| **CON** | endurance, toughness | its battle and check skills | **max HP**: (30 + 3 × (level − 1)) × (1 + 10% per point above 10, reduced below) (D-0213; working sizes) |
| **LUK** | luck | none (D-0095) | raises the heads chance of **every coin** (50% at 10; size per point left to the balance pass, designer) |

**Starting stats** (D-0113): **each stat rolled on its own, 5–15 on a bell curve**, as in Battle Brothers (5 and 15 0.1%, 6 and 14 1%, 7 and 13 5%, 8 and 12 14%, 9 and 11 19%, 10 21.8%), then the **race trait gives +1 to one stat and −1 to another** (a wolfkin: DEX +1, INT −1; D-0110), so races don't force builds; humans get none. Talents are not weighted by race (Claude).

**Races** (D-0108): **wolfkin** (DEX + / INT −), **catfolk** (CHA + / CON −), **elf** (INT + / STR −, D-0109), **dragonkin** (CON + / DEX −), **orc** (STR + / CHA −), **human** (none, D-0110). The shift is part of the race **trait** (D-0110). Humans come in four peoples, flavor only (looks, names, writing): **northerner** (Scandinavian), **western** (European), **eastern** (Japanese), **southern** (African). Orc STR + and catfolk CHA + are the designer's; the other shifts Claude's working. Exclusive skills: Beast Blood (a weapon skill: almost only wolfkin, rarely catfolk and werewolf humans, D-0286 proposed), Ancient Blood (a magic skill: dragonkin, also shapeshifters, D-0286 proposed).

## Skills (D-0021)

A skill is also a number of coins, shown like a stat: "Swords (Light Weapons) ●●●".

- The engine knows a fixed list of **core skills**. The AI names each merc's **exact skill** (Swords, Wolf-tongue, Grave-robbing) and maps it to one core skill; the engine stores that mapping once.
- Only the core skill counts in a test. The exact name colors the text ("Atlas swings his sword").
- **Skills have no XP; a skill's level follows the merc's level** (D-0244, replaces D-0012's skill XP, D-0175, D-0237). The starting skills sit at the merc's level; the **Lv 3 battle skill lags 1** (it starts at skill Lv 2 with its first two abilities); the **Lv 5 check skill lags 2** (it starts at Lv 3). Skill cap 10. A Training Hall level-up is the only way skills grow. After a star-up's reset, a learned skill is the merc's level minus its lag, at least 1 (working).

**Two kinds (D-0058):** **battle skills** give abilities; **check skills** give none. Check nodes name a check skill or one of **8 checkable battle skills** (D-0100 → D-0261): Stealth, Doctor, Alchemy, Leadership, Animal Companion, Warfare, Performance and Carousing. The magic skills (D-0261), the weapon skills, Berserk, Executioner, Precision, Concentration, Defender, Survivor, Dirty Fighting and Retaliation are never checked. Quotas: 3 battle skills and **3 check skills** (D-0083): 2 + 2 at the start, a battle skill at Lv 3, a check skill at Lv 5 (D-0102). Civilians have check skills only.

**Coins (D-0069):** a check flips **attribute + skill level** if the merc has the skill, else the attribute alone (Survival check: DEX + Survival, or just DEX). A card's coins are **its attribute + its battle skill's level** (kit-capped). **One coin is one point (D-0255):** every number on the card (the hit, each ailment, heal or shield) flips its own round(its power or share × the coins), at least 1, and each heads is 1 damage, 1 HP or 1 potency; tokens, mods, Defense and resistances scale it after. **Damage, healing and shields are whole numbers, rounded up** after all multipliers (D-0169). A multi-hit ability flips once per hit (D-0160). A crit makes every coin heads; once a hit crits, every later flip of that action (later hits, ailments, heals, shields) is all heads too (D-0092, D-0255, D-0258).

### Battle skills (31: 8 weapon + 23 others, D-0099 → D-0200)

**No skill is rare** (D-0093): rarity lives in stars. **Skill names are generic categories**; the AI skins each merc's exact name over them (a greatsword skill maps to Two-handed, D-0021). **Each single attribute gets two flex skills** (not weapon, not magic; D-0097 → D-0200): DEX Precision + Stealth, INT Alchemy + Concentration (Doctor is INT's role skill, D-0098 → D-0200), CHA Leadership + Animal Companion, CON Defender + Survivor, STR Berserk + Executioner. **Most skills use one attribute, a few use two** (D-0074); a two-attribute skill flips 80% of the stronger attribute + 20% of the weaker, rounded half up, + skill level (D-0163 → D-0277), battle and check skills alike: it suits more mercs but never beats a one-attribute skill on the best attribute. No skill is dedicated to lowering foe resistances; such effects are bases in other skills (D-0097 → D-0200). Pairings: D-0099 → D-0200 (Fire, Frost, Lightning follow Path of Exile: STR, DEX, INT).

| skill | covers | attributes |
|---|---|---|
| **Two-handed** | greatswords, greataxes, warhammers: big swings, hit two foes, stun, armor break (D-0090) | STR |
| **Polearm** | spears, halberds: strike from ranks 2–3, reach deep, push and pull | STR |
| **Weapon and Shield** | one-handed weapon + shield: shield bash, block, shield wall, counter | STR + CON |
| **Dual Wield** | two blades, two axes: multi-hits, bleeds | DEX + STR |
| **Single Weapon** | one sword or rapier, free hand: lunge, riposte, crits (the duelist) | STR + DEX |
| **Unarmed** | fists, kicks, grapples, martial arts, claws and bites (werewolves); **rank 1 against foe 1 only** (no weapon, no range): stuns, holds, knocks the front foe back to reach the next (E-0007, D-0101) | STR + DEX |
| **Shooting** | bows, crossbows, guns: back-rank sniper, long reach, aimed shots, volleys (D-0091) | DEX |
| **Throwing** | knives, axes, javelins, slings: skirmisher from front or middle ranks, multi-throws, bleeds (D-0091) | STR + DEX |
| **Defender** | shields, taunts, guarding, party shields (was Defense, designer) | CON |
| **Berserk** | (was Fury, D-0095) the berserker (Hellion), physical AoE (whirlwind, rampage, trample): burst self-buffs, huge hits that exhaust you after, war cries, kills feed it, stronger when hurt or paid in HP (D-0089) | STR |
| **Executioner** | (D-0097 → D-0200) the finisher: more damage the lower the foe's HP; Claude's draft also has kill-outright blows under a threshold, a kill refunding the turn or resetting a cooldown, and picking out the weakest foe in reach. Skins: Headsman, Butcher, Death Blow | STR |
| **Survivor** | (was Grit, D-0097 → D-0200) the Leper: self-heal, shrug off statuses, survive a killing blow once, regen; keeps only itself alive (D-0089) | CON |
| **Precision** | raises the heads chance of coin flips, self or allies, and so crits (D-0095) | DEX |
| **Warfare** | back (D-0095): orders that **move allies between ranks** (D-0101), debuffs foes, some buffs | STR + INT |
| **Leadership** | your side: party auras, Resolve, focus-fire orders; rare, weak stress healing (D-0062); doesn't move allies (D-0101) | CHA |
| **Performance** | songs, Haste, distraction; rare, weak stress healing | DEX + CHA |
| **Animal Companion** | a fighting pet, like the Houndmaster (no rank of its own); **guided by lore** (D-0286 proposed): its cards cover everything, used from any rank, each with +1 mod, and the AI picks cards and mods to fit the pet | CHA |
| **Dirty Fighting** | their side (was Villainy, D-0074): debuffs (Cursed, Weak), Marked, yanking foes forward (D-0101) | STR + DEX (D-0098 → D-0200) |
| **Retaliation** | (was Counter, D-0098 → D-0200) counters, ripostes, punishing foes that hit you or a neighbor; archers shoot back | DEX + CON |
| **Stealth** | hiding, ambush strikes | DEX |
| **Doctor** | healing: single-target heals, Regen, cures, minor area heals; **some** abilities have limited uses (emergency kits, D-0062); Alchemy is the limited-use skill | INT |
| **Alchemy** | potions, poisons, flasks; limited uses per quest | INT |
| **Fire Magic** | fire damage, burns (D-0070 → D-0187) | STR + INT |
| **Frost Magic** | frost damage, Chilled blunts foes (D-0194), slows and stuns by tokens | DEX + INT |
| **Concentration** | (D-0098 → D-0200) empowers your next action, any ability, weapon or spell: charge the next ability, cut a cooldown, repeat the last, act twice, recover a per-quest use (Claude's draft). Skins: Meditation, Monastic Training, Clear Mind | INT |
| **Lightning Magic** | lightning damage, chains | INT |
| **Holy Magic** | healing, blessing, warding (flavor: no anti-undead rule, D-0231); deals mostly Physical | CHA |
| **Dark Magic** | curses, necromancy, pacts; deals Chaos; **its abilities cost stress** (D-0072) | CHA + CON |
| **Carousing** | (D-0099 → D-0200) **doping** (designer): drink or take something for a big self-buff, then pay after (drink, war-mushrooms, stimulants, pain-killing herbs); **all its abilities are one-time uses** (bottles, per quest): liquid courage (no stress gain for a few turns), drunken sway (Dodge), spit a burning spirit (Fire), share a flask, a hangover after (Claude's draft). Skins: Tavern Brawler, Sailor's Grog, Dwarven Stout, Berserker Mushrooms, War-Snuff, Combat Chems. Alchemy brews and throws; Carousing takes it and pushes through | CHA + CON |
| **Beast Blood** | (D-0200 → D-0286 proposed, not built) **a rage weapon skill**, offered almost only to wolfkin, rarely to catfolk and werewolf humans: in its rage it can't choose a target (random foes; its big hits go for a Marked foe, +80%); every card gives Rage (+10% damage a stack, 3 turns, stacking) | STR + DEX + CON |
| **Ancient Blood** | (D-0200 → D-0286 proposed) **exclusive magic skill:** offered only to the old-blood race (dragonkin) and shapeshifters: front-line area breath (Physical, but each breath carries an extra damage-conversion mod and the ailment of its type), hard scales; most cards gain +1 mod slot and are about 10% weaker for it | CON + STR + INT |

**Weapon skills are styles (D-0090). At most one per merc:** Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Shooting or Throwing (D-0091); the rest combine freely. Weapon flavor (axe, hammer, sword) comes from modifiers and the AI's pick and name. Attributes of the new ones: Claude's draft.

**Damage types (D-0070 → D-0187):** Physical, Fire, Frost, Lightning, Chaos. Poison and bleed are statuses. **One status per damage type** (designer, 2026-10-22): Physical → Bleed, Chaos → Poison, Fire → Burn, Lightning → Shocked, Frost → Chilled. What each does: [statuses.md](statuses.md) (Chilled blunts the holder's damage, D-0194).

### Check skills (11)

No abilities; flipped in check nodes (D-0059). **3 per merc** (D-0083). Attributes: D-0099 → D-0200.

| skill | covers | attr |
|---|---|---|
| **Athletics** | climbing, swimming, running, hauling | STR |
| **Survival** | foraging, camping, weather, terrain, trails | DEX + CON |
| **Perception** | spotting ambushes, keeping watch, searching (was Awareness) | DEX |
| **Thievery** | (was Roguery, D-0099 → D-0200) locks, pockets, traps, forgery | DEX |
| **Streetwise** | rumors, finding people, city ways | CHA + INT |
| **Persuasion** | charm, diplomacy, haggling, appraising (+ Bargaining) | CHA |
| **Intimidation** | threats, interrogation, lies, bluffs, disguises (+ Deception) | STR + CHA |
| **Lore** | the past, peoples, faiths; plants, beasts, monsters; undead, demons, curses, relics (three lores merged) | INT |
| **Smithing** | weapons, armor, repairs | INT + CON |
| **Engineering** | building, machines, explosives, traps | INT |
| **Cooking** | camp meals, provisions, the base kitchen | CON |

## Talents (D-0018)

Two random draws over the six stats at recruitment. They may land on the same stat: one stat **++**, or two stats **+** each. Talents decide where stat growth lands.

## Level and XP (D-0012, D-0018, D-0102)

- Every merc has a level, starting at **Lv 1**. **Soft cap:** from Lv 10 each level costs much more XP, so **Lv 12** is the maximum in normal play (D-0102).
- **Merc XP comes from quest ends** (D-0102); the curve counts on-level Short quests, and a longer quest pays more by its pay factor (D-0245, working: Medium about 1.7–2.5, Long 2.3–4.5).
- XP from quests **below the merc's level is penalized**, as in Path of Exile; **3+ levels below gives none** (D-0102 → D-0265). Quests have levels.
- At the XP threshold a **Level up** button appears; the player presses it **at the base, between quests** (D-0102). XP overflows into the next level.
- Working: 100 XP for a quest at the merc's level (Claude). **Quests at level to the next level** (D-0105 → D-0267, slower from Lv 3 for grinding before the foe power bump): 1, 2, 4, 6, 9, 13, 20, 40, 80, 160, 1000, 10000, so Lv 4 after 7 quests, Lv 6 after 22, Lv 8 after 55, Lv 10 after 175: in practice mercs end at Lv 10. **A quest above the merc's level pays more:** ×1.5 one level above, ×2 for two or more (at most 2×, D-0163); a ×2 quest counts as two. Penalty (D-0265): 1 below 50%, 2 below 20%, 3 or more below none. **Level ups are mandatory and free** (D-0264): the week can't end with one banked.
- **Beneath me** (D-0105): a merc 3 levels above the quest gains 25 stress at every node and takes 50% increased stress all quest; 4+ above, 50 a node and 100% increased (working).

## Level up

**A merc level up grants attributes only** (D-0069). **Stats grow by exactly three coins per level, at most one per stat** (D-0018 → D-0252):
1. one coin on a random talented stat;
2. one coin on the second talented stat with a 50% chance; on a miss, or with no second talented stat, it goes to a random stat;
3. **the player picks the third** from two offered stats, out of the four the first two missed (D-0252 → D-0253, to be playtested): a stat outside the talents is offered on half the levels.

**Every level is fixed by the merc's own seed** (D-0252): the two rolled coins and the offer never change on a reload, and a star-up's reset replays them. A recruit that comes at a higher level starts at Lv 1 with the banked XP to level at once, so the player makes every pick.

Expected gain per level: a ++ stat +1.00 (others +0.5); two + stats about +0.875 each (others about +0.42), with five stats; slightly less on the others with six.

**Skills are dealt by the engine and picked by the AI** at recruitment (D-0114), no talent lean, **in one ask** (designer): from a battle deal (working: 8, at least 3 weapon or magic) it picks the 2 starting skills and the 3 the Lv 3 offer will show, and from a check deal (8) the 2 starting and the 3 for Lv 5; **one starting battle skill is always a weapon or magic skill**. **The player's choice is a skill** (D-0102, replaces D-0035 → D-0102): a merc **starts with 2 battle skills and 2 check skills**, gains **a new battle skill at Lv 3** and **a new check skill at Lv 5**. Each is a **pick of 1 of 3** (D-0104), hidden until then, rolled at recruitment (weighted by race and background, from skills the merc lacks).

## Stars (D-0067 → D-0069, D-0069)

- **Every skill has a star**, 1★–5★ in half steps (talent), battle and check skills alike (D-0069). A skill's star no longer sets an XP gain (D-0244; what a check skill's star does is open). A battle skill's star sets its abilities' modifier odds: 0–4 modifiers, more at higher stars (four on about 0.1% of a 5★ skill's abilities). Working odds: E-0004 `halfstar.mjs`, now per skill.
- **A merc's star** (1★–5★, half steps, rolled at recruitment) makes their skills likelier to roll high stars. Higher stars get more common as the game goes on.
- **Traits have stars too**, as rarity, not strength (D-0148; §Traits). Race and gender have none (D-0111).

## Abilities (D-0031, D-0069)

What a merc does in a fight is an **ability**; a **skill** (Survival, Swords…) is what they know.

- Every merc's **first ability is a 0-cooldown attack** from a weapon or magic skill (one starting battle skill always is one, D-0114; D-0104). **Generic** bases (Smash, Kick) can be dealt, rarely, like any other base (D-0050, D-0051). There is no built-in fallback attack outside the four slots (D-0157 → D-0173).
- The player sees only the AI name, never the base (D-0048).
- Only **battle skills** give abilities (D-0058). Each has **15 base abilities, 17 when its kit attacks at 0 cooldown**: two plain 0-cooldown alternatives to its standard hit with a different shape (reach, targets, hits, power), each on the budget; kits with no 0-cooldown attack (support, limited-use attacks) keep 15 (D-0279 → D-0280; designer 2026-10-23: 10–30 in the final game; a default attack is any 0-cooldown damaging ability, so a skill may have several); weapon flavor (axe, hammer, sword) comes from modifiers and the AI's pick (D-0090).
- **Rolled at recruitment** (D-0104 → D-0279): the skill offers and, for every battle skill (the starting two and each Lv 3 option), a **deal of 12 of its bases** (15–22 a skill, at least 12; D-0281), each with its mod count (by the skill's star) and an offer of count + 3 fitting mod names (a rare only on its flip). **The AI picks 6 bases in unlock order, their mods from each offer and a name for each**, in one call per battle skill: the starting skills' after the recruit call, the Lv 3 skill's when the player picks it. The engine checks everything and fixes what is wrong at random; until or without the AI the engine's own pick from the deal stands. Skill level ups only reveal them; cards the merc already has keep their base and mods. **A weapon or magic skill's first ability is a 0-cooldown attack** (D-0104) usable from the ranks of the engine's own first card: the engine moves a fitting pick first, or puts a random fitting base first and drops the last pick. A merc who could strike from rank 1 or 2 still can after the AI's picks (D-0163).
- **Some battle-skill levels give a new ability** from that skill (D-0069) at **skill levels 1, 2, 4, 6, 8 and 10** (D-0244, replaces D-0175's 1, 2, 4, 7, 10). With the Lv 3 skill's lag, every merc level gives something: 2 cards at Lv 2, 4, 6, 8, 10; the Lv 3 skill (with 2 cards); 1 card at Lv 5 (with the check skill), 7, 9 and 11. Modifiers by the skill's star. A merc level up also gives three stat coins. Which ability each level gives was rolled and AI-picked at recruitment (D-0104); the level up reveals it.
- A merc **equips four** abilities.
- An ability is a fixed base plus modifiers; the AI gives each the merc's own name in its battle skill's call (D-0279, supersedes D-0235). **The AI picks each ability's mods from a small offer, exactly as many as were rolled** (D-0279; mod names a player and the AI can guess).
- **Ability damage is written as a % of a standard hit** (designer, 2026-10-22, Darkest Dungeon style; Cleave 60% on each of two foes). Statuses, landing and resistances: [statuses.md](statuses.md) (D-0177 → D-0186 to D-0197, D-0204). A merc's resistances: Defense per damage type, DoT, Debuff, Stun and Move (D-0207).
- **Every card is sized by the ability budget** ([ability-budget.md](ability-budget.md), D-0221): 100 points plus what its drawbacks pay. Support cards carry no attack; they spend the whole budget on support (D-0121 → D-0173 → D-0221).
- **Heals and shields** give at most 25% of the target's max HP (working, 15% → 25%, E-0021); area heals give half that (D-0115 → D-0178). Ally heals are ×0.8 with no cooldown; Dark Heal keeps its stress price (D-0121 → D-0173, D-0072).
- **Passives are traits** (D-0039, D-0145, D-0146 → D-0148, D-0148): see §Traits.

## Traits (D-0145, D-0146 → D-0148, D-0148, D-0149)

- **Kinds:** gender (flavor only, D-0110), race, background, body, personality, injuries (D-0131 → D-0173). All part of the starting position except injuries. **Every trait has an icon** (emoji in v4, an image later).
- **The engine rolls every trait** in v4; the AI writes around them (to be revisited so traits fit how the merc was found).
- **A passive never touches stat or skill coins, except race's +1 / −1** (D-0040 → D-0110, D-0110). **Race is that shift only**, no passive.
- **A trait's star is its rarity** (D-0148): fixed, 1★–5★, the effect never scales. **1★ is for drawbacks.** Race and gender are starless (D-0111). Rolls use 1★ 50%, 2★ 30%, 3★ 13%, 4★ 5%, 5★ 2% (working), renormalized over the stars a kind has, shifted toward rarer stars by the merc's star.
- **Every lean is ×1.5:** background → skills and personality, race → background, top stat → body end.
- Sizes are working numbers for the balance pass.

**Background:** one per merc, starred, no passive; the image's clothing and the description's anchor. Its skills count ×1.5 in the skill deal (a Soldier gets Polearm 37% of the time instead of 27%); a 4★ background lifts their stars ½★, a 5★ 1★ (cap 5★). No skill needs a background.
- **2★:** Soldier (Polearm, Weapon and Shield, Defender, Warfare) · Farmer (Polearm, Animal Companion, Athletics, Cooking) · Hunter (Shooting, Animal Companion, Survival, Perception) · Thief (Dual Wield, Stealth, Thievery, Streetwise) · Sailor (Single Weapon, Carousing, Athletics) · Laborer (Two-handed, Survivor, Athletics) · Thug (Unarmed, Dirty Fighting, Intimidation) · Bandit (Throwing, Dirty Fighting, Intimidation, Survival) · Merchant (Persuasion, Streetwise) · Entertainer (Performance, Throwing, Persuasion) · Cook (Carousing, Cooking)
- **3★:** Mercenary (Two-handed, Executioner, Carousing) · Monk (Unarmed, Concentration, Survivor) · Priest (Holy Magic, Doctor, Lore) · Apprentice (Fire, Frost and Lightning Magic, Concentration) · Smith (Two-handed, Smithing) · Doctor (Doctor, Alchemy, Lore) · Scholar (Concentration, Alchemy, Lore) · Engineer (Shooting, Engineering) · Officer (Warfare, Leadership, Single Weapon)
- **4★:** Knight (Weapon and Shield, Defender, Leadership) · Noble (Single Weapon, Leadership, Persuasion) · Assassin (Stealth, Executioner, Alchemy) · Witch (Dark Magic, Alchemy) · Wizard (Fire, Frost and Lightning Magic, Concentration, Lore)
- **5★:** none yet.

**Body** (1★ Weak, Frail · 2★ Tall, Short, Fat, Skinny · 3★ Strong, Tough): four axes, at most one end each; **most mercs have none, some one, two is very rare** (working: 70% / 27% / 3%, D-0168); the end is picked by star odds, and the top stat leans its matching end. Body traits are visible.

| Axis | One end | Other end |
|---|---|---|
| Damage | 💪 Strong: 10% increased damage | 🦴 Weak: 10% reduced damage |
| Max HP | 🪨 Tough: 10% increased max HP | 🍂 Frail: 10% reduced max HP |
| Height | 🦒 Tall: 10% increased damage, −1 speed coin | 🐁 Short: +1 speed coin, 10% reduced damage |
| Build | 🍖 Fat: 15% increased healing received, −1 speed coin | 🥢 Skinny: +1 speed coin, 15% reduced healing received |

**Marks** (40%, one at most): 🦅 Sharp-eyed (3★): 5% crit chance · 🩹 Scarred (1★): no effect.

**Personality** (all 2★): 1–3 traits (1 at 25%, 2 at 50%, 3 at 25%) from ten opposite pairs, never both ends. Each end is a trade-off mirroring the other.

| Pair | One end | Other end |
|---|---|---|
| Brave / Craven | 🦁 10% increased damage, 15% reduced healing received | 🐔 15% increased healing received, 10% reduced damage |
| Calm / Wrathful | 🧘 20% increased damage at full HP, 10% reduced below half HP | 😡 up to 30% increased damage the more HP lost, 10% reduced at full HP |
| Humble / Proud | 🙏 15% increased healing and shields given, 15% reduced received | 👑 15% increased healing and shields received, 15% reduced given |
| Patient / Reckless | ⏳ +1 speed coin from round 3 on, −3 speed coins in round 1 | 💥 +3 speed coins in round 1, −1 speed coin from round 3 on |
| Gregarious / Quiet | 🍻 25% more stress removed at the Tavern, 25% less when resting | 🤫 the reverse |
| Kind / Cruel | 🤲 15% increased healing and shields, 10% reduced damage | 😈 10% increased damage, 15% reduced healing and shields |
| Temperate / Greedy | 🍵 10% less stress taken, 10% reduced quest gold (the squad's, like CHA, D-0163) | 💰 10% increased quest gold, 10% more stress taken |
| Stubborn / Fickle | 🐂 +15% debuff resistance, −1 speed coin | 🍃 +1 speed coin, −15% debuff resistance |
| Chaste / Lustful | 🕊 10% increased XP, 3% reduced crit chance | 💋 5% crit chance, 10% reduced XP |
| Zealous / Cynical | ✝ shield worth 10% of max HP at fight start, 3% reduced crit chance | 🤨 +1 Dodge at fight start, 10% reduced healing and shields received |

Known gap: Proud's and Cruel's downside (healing given) is free for mercs who never heal (balance pass).

**Description and image line** (D-0149), written by the recruit call from the traits and the ticket line:
- **Description:** one clipped arcade line: who they were, one thing that happened, where they stand now. "Ex-sailor. Survived a shipwreck. Now hates boats."
- **Image line:** engine facts (race, people, gender, body, marks, background clothing, weapon) plus AI details (hair, a keepsake, wear). Stored for later image generation; v4 shows emoji.

## Stress (D-0150)

- Each merc has **stress from 0 to 100**, and it carries across quests.
- **It rises** from foe stress attacks (8 on one merc, 4 on all), an ally downed (+8), being downed (+6), a crit taken (+3), a failed check (+5, unless its fail outcome is already stress) and a Long quest's end (+10) (D-0163 working sizes; ally downed, downed and crit lowered from +15, +10, +5 by the v4 balance pass, 2026-10-25, v4-scope).
- **At 100** (no check, no Resolve):
  - **further stress hits HP:** each stress hit takes that many percent of max HP (+15 stress → 15% of max HP);
  - **out of control:** the merc makes their own 0-cooldown attack on a foe the engine picks, with a **chance to freeze** and do nothing (working 25%);
  - **refuses quests** until rest or the Tavern brings stress below 100; relief below 100 mid-fight gives control back.
- **It falls** with rest in base buildings, the Tavern, Leadership and Performance abilities; personality traits change how fast it builds or falls (D-0146 → D-0148).
- **No quirks.** **No stat touches stress** (D-0079 → D-0200: "stress is stress").

## Currencies (D-0152)

Rare quest drops, Path of Exile style; the endgame chase. Names are working. **Principle (D-0154): usable is reachable, maxed is luck.** No drawback-free reroll of one narrow aspect (it would let players roll piece by piece to perfection): every reroll is broad or carries a spill, narrow ones both. The Merchant never sells the very rare ones.
- **Star-up, tiered** (the more common one): an N★ star-up raises a merc +1★, to at most N★, and **resets their level** (D-0156). Tiers 2★ to 4½★ (extremely rare); none reaches 5★.
- **Very rare rerolls, endgame items** (before endgame a very, very rare, unfarmable drop; working gate: near zero below quest Lv 9 and 4★), each with a **spill** chance (working 25%) to hit a second target too: **Ability Reroll** (the engine rerolls one battle skill's ability mods, no AI pick; spill: another skill's), **Skill Swap** (replace a skill with a pick of 1 of 3; spill: another skill swapped), **Seed Reroll** (rerolls the level-up seed).
- Kit currencies (Hone, Kit Mod Reroll): design/equipment.md.
- The Merchant sells no currencies except, rarely, a hone (D-0156). Working: a seed reroll also resets level; no per-game cap.

## The recruit's gacha (E-0011)

Rolled when a merc is generated, in order: race (and a human's people); merc star (by game progress); starting stats (D-0113) and two talents; skills (2 battle, one weapon or magic, + 2 check) and the Lv 3 / Lv 5 offers, engine-dealt and AI-picked (D-0114); skill stars around the merc's star; all five abilities per battle skill with mods (D-0104); traits: gender (flavor), race (no star, D-0111), background, personality (1–3), body (D-0145, D-0146 → D-0148, D-0148). Working odds: E-0011 `recruit.mjs` (human 40%, other races 12% each; skill and trait stars: same as the merc 45%, ±½★ 20% each, ±1★ 7.5% each).

## Open

- Numbers: starting stat spread per race, skill XP thresholds (merc XP curve: working, D-0102).
