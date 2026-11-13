# Combat research for the redesign: readable autobattles and visible combat skills (14 games, sourced)

This is a sourced research report; no repo files were changed. Fandom pages block automated fetching, so I read the Loop Hero, Battle Brothers, Darkest Dungeon, Kenshi, Super Auto Pets, Fire Emblem and TFT wikis through their MediaWiki API. The links below are the normal page URLs. "(search summary)" means a search tool paraphrased the page and I could not open it myself. "(memory)" means no page confirmed it.

## 1. Games list
1. Loop Hero
2. Teamfight Tactics (TFT)
3. Super Auto Pets
4. Backpack Battles
5. The Bazaar
6. Despot's Game
7. Mechabellum
8. AFK Arena
9. Darkest Dungeon
10. Battle Brothers
11. Wildermyth
12. RimWorld
13. Kenshi
14. Dwarf Fortress

For section C only: Fire Emblem and Final Fantasy I.

## 2. Findings

### A. Loop Hero

**What the battle screen shows and how a fight runs**
- Fights start automatically. The player's only inputs are battle speed and fleeing: "Combat in Loop Hero is entirely automated. The only input I have is the speed… and whether the Hero runs away." [Wikipedia](https://en.wikipedia.org/wiki/Loop_Hero), [Playcritically](https://playcritically.com/2022/01/31/loop-hero-review/)
- Every unit has an attack bar. Attack speed "effects how quickly your attack bar is filled." [wiki/Stats](https://loophero.fandom.com/wiki/Stats)
- The hero also has a grey stamina bar above him. He starts each fight with 100 stamina, regains 15 per second and gains 10 when hit. An attack or counter costs 25 and an evade costs 10. At 0 he becomes "Tired" for about 6 seconds: evasion is halved and attack speed drops back to base. [wiki/Stamina](https://loophero.fandom.com/wiki/Stamina)
- The fight has three rows. Archer enemies take part from adjacent tiles in the 3rd row and lose 30% damage in the 2nd row and 60% in the 1st. [wiki/Enemy Abilities](https://loophero.fandom.com/wiki/Enemy_Abilities)
- **Enemy cap:** a Road Lantern "reduces the amount of monsters that can exist on all of its surrounding tiles by 1." [wiki/Road Lantern](https://loophero.fandom.com/wiki/Road_Lantern) The base cap per tile is 4 (memory). Forum posts disagree between 4 and 5 (search summary).
- **Speed:** a 2021 update added "up to 4x expedition speed and 2.5x battle speed." [Gamespress](https://www.gamespress.com/Loop-Hero-fait-le-plein-de-nouveautes-avec-une-premiere-grosse-mise-a-) The battle speed option is off by default. [Steam thread](https://steamcommunity.com/app/1282730/discussions/0/2960544187642247883/)
- **Targeting:** the hero picks targets at random. [SteamAH manual](https://steamah.com/loop-hero-wiki-guide-manual-mechanics-and-sheets/) Enemies with "Defender" (Gargoyle, Living Armor) are always the first target. [wiki/Enemy Abilities](https://loophero.fandom.com/wiki/Enemy_Abilities)
- Damage numbers float over the units, and each enemy shows its ability icons on hover (memory).

**How the three classes differ in the fight**
- **Warrior:** "+2% damage for each second of the fight." He has the highest durability, and his stats are attack speed, counter, damage, damage to all, defense, evade, regen and vampirism. [wiki/Warrior](https://loophero.fandom.com/wiki/Warrior)
- **Rogue:** his stats add crit chance and crit damage, and he starts with 5% vampirism. He gets "10% bonus for any effect for every equipped item with the same effect." Kills give him trophies instead of gear drops, and he trades them for gear at camp. [wiki/Rogue](https://loophero.fandom.com/wiki/Rogue) He wields two weapons (search summary across guides).
- **Necromancer:** "Attack Speed: Increases the speed of summoning skeletons… If you reach skeleton capacity, the Necromancer will do an attack instead." Gear stats do not affect the skeletons, except stats with "Skeleton" in the name. [wiki/Necromancer](https://loophero.fandom.com/wiki/Necromancer)
  - Skeleton types: Friendly Skeleton (10 HP, 4.8 damage); Skeleton Guard, which "is targeted by all enemies"; Skeleton Warrior (6.5 damage).
  - Archer and Mage skeletons spawn only once 4 melee skeletons are out, and enemies cannot target them.
  - Summoning costs no stamina. [wiki/Stamina](https://loophero.fandom.com/wiki/Stamina)
- The Arsenal card adds a different equipment slot per class: Warrior gets a helmet (retaliation), Rogue an amulet (magic HP), Necromancer a shield. [wiki/Arsenal](https://loophero.fandom.com/wiki/Arsenal)

**Combat stats and how they show in a fight** [wiki/Stats](https://loophero.fandom.com/wiki/Stats)
- **Counter:** "immediately attack an enemy that attacked him… resets your attack timer to zero." It can trigger even on an evade.
- **Damage to all:** "indirectly attack all other enemies for damage equal to this stat." It can be evaded and does not trigger enemy counters.
- **Evade:** "dodge attack completely, taking 0 damage."
- **Vampirism:** heals a % of damage dealt.
- **Regen:** heals X per second.
- **Magic damage:** ignores defense. [Steam thread](https://steamcommunity.com/app/1282730/discussions/0/3112522283889453673/)

**Enemy abilities you can read at a glance** [wiki/Enemy Abilities](https://loophero.fandom.com/wiki/Enemy_Abilities)
Two of the brief's examples are wrong. On the current wiki, vampires do not heal themselves and skeletons do not shield. The real rules:
- **Vampire:** 20% of its damage hits every Living creature, and it summons a bat swarm below 50% HP. [wiki/Vampire](https://loophero.fandom.com/wiki/Vampire)
- **Ratwolf:** 10% evade; ignores damage-to-all; "can't be damaged by more than 30% of its max HP by a single attack"; 20% chance to make the target bleed. [wiki/Ratwolf](https://loophero.fandom.com/wiki/Ratwolf)
- **Skeleton:** 50% chance to come back as a Cracked Skeleton; takes 70% less damage from archers. [wiki/Skeleton](https://loophero.fandom.com/wiki/Skeleton)
- **Ghoul:** eats a corpse to heal 25% instead of attacking; every hit interrupts its attack. [wiki/Ghoul](https://loophero.fandom.com/wiki/Ghoul)
- **Mosquito:** 50% evade; explodes after 7 hits. [wiki/Mosquito](https://loophero.fandom.com/wiki/Mosquito)
- **Healers and shielders:** the Witch heals the lowest-HP ally, the Tome shields all allies at the start, and the Watcher gives shields.
- **Harpy:** ignores one direct hit every 3 seconds. [wiki/Harpy](https://loophero.fandom.com/wiki/Harpy)

### B. Auto-battlers: unit kinds, ability counts, and the one visible tell

- **TFT**
  - One ability per champion, cast "once a champion's mana bar is full."
  - Units gain mana per attack by role: 10 for Assassins, Marksmen and Fighters, 7 for Casters, 5 for Tanks. Tanks also gain mana from damage taken. [LoL wiki/Mana (TFT)](https://wiki.leagueoflegends.com/en-us/Mana_(Teamfight_Tactics))
  - Visible tell: the blue mana bar under the health bar, then the spell's effect.
- **Super Auto Pets**
  - 5 pets; "each type of pet has a unique ability, base Health, and base Attack."
  - Abilities are a trigger plus an effect: "Faint → Give one random friend +1/+1", "Start of battle → Deal 1 damage…". Pets attack right to left. [SAP wiki/Pets](https://superautopets.fandom.com/wiki/Pets)
  - Stats are only attack and health. [IndieHellZone](https://indiehellzone.com/2021/10/26/super-auto-pets/)
  - Visible tell: the trigger firing on the pet.
- **Backpack Battles**
  - Items are the abilities: "items gradually fill up with a highlight at the rate of their cooldowns." [BB wiki/Cooldown](https://backpackbattles.wiki.gg/wiki/Cooldown)
  - Weapons need stamina, or the attack fails. [dood.gg](https://dood.gg/en/backpack-battles/guides/mechanic-guide/) (search summary)
  - Visible tell: the item filling up.
- **The Bazaar**
  - Items fire automatically on their cooldowns. Haste, Slow, Charge and Freeze change the timers. [gaming.news](https://gaming.news/codex/the-bazaar-complete-beginners-guide-to-heroes-economy-combat/) (search summary)
  - A sandstorm starts after 30 seconds (search summary; memory agrees).
- **Despot's Game**
  - The weapon decides the class: "Give a sword to a human, and now they're a Fencer… Each has a specific role in combat." [Indie Game Website](https://www.indiegamewebsite.com/2021/10/18/despots-game-early-access-review/)
  - 11 classes on a 7×7 placement area. [Life is Xbox](https://www.lifeisxbox.eu/review-despots-game/)
  - Visible tell: the weapon on the sprite.
- **Mechabellum**
  - "Armies… fight each other in an automated fashion." [Wikipedia](https://en.wikipedia.org/wiki/Mechabellum)
  - Each unit hard-counters others: for example, Crawler beats Marksman and loses to Vulcan. [GamePressure](https://www.gamepressure.com/newsroom/mechabellum-counter-list-for-each-unit/zf562b)
- **AFK Arena**
  - Heroes have a basic skill, a second skill, a passive and an ultimate. [afk.global](https://afk.global/nara)
  - The ultimate fires at 1000 energy. [afk.guide](https://afk.guide/game-mechanics/)
- **Darkest Dungeon** (turn-based)
  - 7 combat skills per class, 4 active. [DD wiki/Heroes](https://darkestdungeon.fandom.com/wiki/Heroes_(Darkest_Dungeon))
  - Skill icons use dots: yellow for the ranks it is used from, red for the ranks it hits, lines for multi-target. [Steam thread](https://steamcommunity.com/app/262060/discussions/0/1700541698681301256/)
  - Visible tell: where the hero stands (rank 1–4).
- **Battle Brothers** (turn-based)
  - Only two attack attributes, Melee Skill and Ranged Skill (plus melee and ranged defense). [BB wiki/Attributes](https://battlebrothers.fandom.com/wiki/Attributes)
  - The weapon family gives the skills:
    - Two-handed sword Swing: "Hits up to 3 targets."
    - Greataxe Round Swing: "Hits up to 6 targets." [Swing](https://battlebrothers.fandom.com/wiki/Swing_(30_fatigue)), [Round Swing](https://battlebrothers.fandom.com/wiki/Round_Swing_(35_fatigue))
    - Mace Knock Out: "75% chance to stun." [Knock Out](https://battlebrothers.fandom.com/wiki/Knock_Out_(25_fatigue))
    - Axes damage shields, spears hold a Spearwall, polearms reach 2 tiles. [Axes](https://battlebrothers.fandom.com/wiki/Axes), [Spears](https://battlebrothers.fandom.com/wiki/Spears), [Polearms](https://battlebrothers.fandom.com/wiki/Polearms)
  - Visible tell: the weapon in hand.
- **Wildermyth** (turn-based)
  - 3 classes: Warrior (melee guardian), Hunter (ranged, traps), Mystic. [wiki/Warrior](https://wildermyth.com/wiki/Warrior), [wiki/Hunter](https://wildermyth.com/wiki/Hunter)
  - Mystics "don't normally have spells themselves"; they interfuse with objects on the map. [Neoseeker](https://www.neoseeker.com/wildermyth/Classes)
- **RimWorld**
  - Only two combat skills:
    - Melee sets hit chance (50% at level 0, 90% at 20) and dodge (0% up to level 5, 30% at 20).
    - Shooting sets accuracy per tile.
    - [RimWorld wiki/Skills](https://rimworldwiki.com/wiki/Skills)
  - Visible tell: melee pawns run in, shooters stand back (memory).
- **Kenshi**
  - Seven weapon skills: Katanas, Sabres, Hackers, Heavy, Blunt, Polearms, plus Martial Arts. Each one "Affects damage", while hit and block come from the shared Melee Attack and Melee Defence skills. [Kenshi wiki/Skills](https://kenshi.fandom.com/wiki/Skills), [Hackers](https://kenshi.fandom.com/wiki/Hackers)
  - The real difference is the weapon's move set: Katanas have a "two-hit combo" and Heavy weapons hit several enemies per swing. [Katanas](https://kenshi.fandom.com/wiki/Katanas), [Heavy Weapons](https://kenshi.fandom.com/wiki/Heavy_Weapons)
- **Dwarf Fortress**
  - "Every type of weapon has its own associated military skill." Short swords are "generally… less effective than axes"; blunt weapons break bones and stun. [DF wiki/Weapon](https://dwarffortresswiki.org/index.php/Weapon)
  - The fight is read through a text combat log (memory).

### C. Flavour as a real rule vs. pure cosmetics

**Flavour as a rule (one number or one behaviour)**
- **Wildermyth:** each weapon family carries exactly one rule. [wiki/Weapons](https://wildermyth.com/wiki/Weapons)
  - Sword: "higher accuracy." Axe: "shred armor." Mace/Hammer: "knock back… additional damage per tile."
  - Spear: "longer range." Dagger: "double damage after armor when flanking." Bow: cannot target adjacent enemies; crossbow can.
- **RimWorld traits:** one number each. [wiki/Traits](https://rimworldwiki.com/wiki/Traits)
  - Brawler: +4 melee, −10 shooting, unhappy when carrying a gun.
  - Trigger-happy: aiming time −50%, accuracy −5. Careful shooter: aiming time +25%, accuracy +5.
  - Tough: incoming damage ×50%. Nimble: +15 melee dodge.
- **Battle Brothers masteries:** one rule per weapon family. [Mace Mastery](https://battlebrothers.fandom.com/wiki/Mace_Mastery)
  - Mace: stun chance 100%. Bow: +1 range. Crossbow: +20% damage ignores armor. Cleaver: bleed doubled.
  - Backgrounds set the starting attributes. [wiki/Backgrounds](https://battlebrothers.fandom.com/wiki/Backgrounds)
- **Darkest Dungeon quirks:** one modifier each. Quickdraw gives +4 speed on the first turn; Warrior of Light gives +10% damage at torchlight ≥75. [DD wiki/Quirks](https://darkestdungeon.fandom.com/wiki/Quirks_(Darkest_Dungeon))
- **Fire Emblem triangle:** a small modifier of ±1 damage and ±15 hit in The Blazing Blade (±10 hit in Path of Radiance).
  - Three Houses dropped the triangle, but weapon ranks still teach skills such as Axebreaker.
  - Engage added "Break": the struck unit cannot counter. [FE wiki](https://fireemblem.fandom.com/wiki/Weapon_Triangle)
  - Players were split: some missed it, others "didn't notice it was gone." [ResetEra](https://www.resetera.com/threads/fire-emblem-fans-weapon-triangle-vs-no-weapon-triangle.141277/) (search summary)
- **Final Fantasy I:** White Magic is "healing and battle support", Black Magic is offensive and elemental. [FF Wiki](https://finalfantasywiki.com/wiki/Magic) (search summary)

**Flavour that is mostly cosmetic or overlapping, and what players say**
- **Kenshi Blunt:** "The usefulness of blunt weapons is heavily questioned by many players." [Kenshi wiki/Blunt](https://kenshi.fandom.com/wiki/Blunt)
- **Kenshi Hackers** (from the in-game skill text): "Easy to learn, not much to master." [Hackers](https://kenshi.fandom.com/wiki/Hackers)
- **Despot's Game:** "a great deal of overlap in these classes which makes it feel more like 6." [MGT](https://moviesgamesandtech.com/2023/07/01/review-despots-game-3/)

### D. Design writing and quotes
- **Riot on TFT:** the Rise of the Elements set had "overfilled boards and a lot of invisible power… often quite hard to track what was going on." Their fix: "Lots of spells were slowed down, given travel time, and made clearer"; "keychamps stood out so players could easily track them." [TFT /dev](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/dev-teamfight-tactics-galaxies-learnings/)
- **Despot's Game review:** "quite difficult to tell which units are effective because there are no damage numbers or a way to track how much damage anything has done." [Superjump](https://www.superjumpmagazine.com/despots-game-review/)
- **Despot's Game review:** "Some classes are better on the front line or the back, but that's kind of it." [CogConnected](https://cogconnected.com/review/despots-game-dystopian-army-builder-review/)
- **Loop Hero review:** "It's frustrating watching his hit points get slowly whittled down as he attacks unremarkable basic enemies while ignoring the vampire lord providing hit point regeneration." [Playcritically](https://playcritically.com/2022/01/31/loop-hero-review/)
- **Battle Brothers dev blog:** no weapon should be strictly worse than another, and there are deliberately no rigid classes. [ModDB](https://www.moddb.com/games/battle-brothers/news/dev-blog-on-tactical-combat-gamedesign) (search summary; the page returns 403)
- **Darkest Dungeon:** GDC 2016 talk "Darkest Dungeon: A Design Postmortem". [GDC Vault](https://gdcvault.com/play/1023089/Darkest-Dungeon-A-Design)

## 3. Patterns
1. **A unit's kind comes from a rule you can see** (summons, reach, or which rank it hits), not from a better number: Loop Hero Necromancer, Darkest Dungeon, Battle Brothers, Wildermyth.
2. **One ability per unit, fired by one visible gauge** (a mana bar, a filling item, or a trigger word): TFT, Super Auto Pets, Backpack Battles, The Bazaar.
3. **Few combat skills, with the weapon carrying the variety:** Battle Brothers (2 attack skills, family skills), RimWorld (2 skills), Wildermyth (one rule per family).
4. **Per-weapon skills that only scale damage read as the same thing**, and players say so: Kenshi, Dwarf Fortress, Despot's Game ("feels like 6").
5. **Traits that carry flavour are one number or one behaviour:** RimWorld traits, Darkest Dungeon quirks, Battle Brothers masteries, Fire Emblem triangle.
6. **Enemy abilities are short, one-line rules with icons** (heals, shields, taunt, revive, evade): Loop Hero, Super Auto Pets.
7. **Readability fixes are slower spells, standout key units and damage feedback**, and their absence draws complaints: TFT /dev, Despot's Game reviews.
8. **Spectators blame a fight's AI when the targeting looks random:** Loop Hero (random targets), Despot's Game.
