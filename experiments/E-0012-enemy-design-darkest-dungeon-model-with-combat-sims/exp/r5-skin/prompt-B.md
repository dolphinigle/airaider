# Enemy design task (arm B)

You are designing enemy groups for a turn-based squad combat game in the style of Darkest Dungeon. For each of 12 quest contexts you **compose a regular pack from fixed parts** (roles, abilities from a fixed list, mods) and **pick a boss rule**, then name everything. **You never invent a mechanic or a number:** every ability you give a foe is copied from the ability list below, and the game computes all numbers from the level, the role and the star.

## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front). Enemies are the "foes" of the mercs, and mercs are the "foes" of the enemies.
- Everyone acts once per round (bosses twice). Mercs flip coins to set their damage; enemies deal fixed numbers, so they are the readable half of the fight.
- An ability has: **from** = the ranks the user must stand in to use it; **target** = whom it can reach; **effect**. "cooldown N" = it then waits N rounds.
- A merc has about 30-45 HP. Stress is a second, mental health bar for mercs (0-100).
- Damage types: Physical, Fire, Frost, Lightning, Chaos. A **star** (1★-5★) is an enemy's rarity: higher stars are tougher and carry **mods** (one extra trait each). A Brute is size 2 and fills 2 ranks.
- Statuses: **Bleed** takes the shown damage at the start of each of its turns, ignores defense; **Poison** as Bleed (Chaos); **Burn** as Bleed (Fire); **Shocked** the next hit on it deals 30% more; **Chilled** speed −2, deals 10% less; **Stun** loses its next turn (then can't be stunned for 2 rounds); **Mark** takes 30% more; some attacks hunt Marked targets; **Sundered** −25 Physical defense; **Exposed** takes 20% more; **Staggered** acts last, takes 20% more; **Weakened** deals 25% less; **Slowed** speed −3; **Haste** speed +3; **Blinded** a merc's coins land heads less often; an enemy deals 25% less; **Blessed** the opposite of Blinded; **Emboldened** next attack deals 25% more; **Raging** deals 40% more; **Keen** next attack likelier to crit; **Empowered** next action 60% stronger; **Riposte** strikes back when hit; **Regen** heals the shown amount at the start of each turn; **Braced** takes 25% less; **Taunting** single-target attacks must pick it; **Guarded** its guard takes the single-target hits meant for it; **Grappled** can't move or be moved; **Hidden** single-target attacks skip it; **Leech** heals 15% of the damage it deals; **Steeled** gains no stress; **Frostguard** attackers get Chilled; **Vengeful** each hit taken adds an Emboldened attack; **Lingering** next action's statuses last 1 longer; **Echo** next ability fires twice.

## The parts
**Roles** (a foe's job). Ranks = where it stands. HP and damage weights scale the foe's HP and its standard hit (1 = an average foe at this level). Speed: higher acts earlier.

| role | ranks | size | HP weight | damage weight | speed | job |
|---|---|---|---|---|---|---|
| Bruiser | ranks 1-2 | 1 | 1.2 | 1 | 4 | heavy single hits from the front, a two-foe cleave |
| Guard | ranks 1-2 | 1 | 1.6 | 0.6 | 3 | protects allies with guards, taunts and shields; a limited stun |
| Skirmisher | ranks 1-3 | 1 | 0.7 | 0.9 | 7 | fast and fragile; bleeds, steps |
| Striker | ranks 3-4 | 1 | 0.8 | 1.1 | 5 | reaches the back mercs in ranks 2-4 |
| Caster | ranks 3-4 | 1 | 0.8 | 0.7 | 5 | debuffs like Weakened, Exposed, Blinded, Slowed; light area damage |
| Horror | ranks 2-4 | 1 | 0.8 | 0.5 | 5 | stress attacks |
| Marker | ranks 2-3 | 1 | 0.8 | 0.6 | 6 | Marks a merc, light hits: the setup |
| Payoff | ranks 1-3 | 1 | 1 | 0.9 | 4 | cashes in the Mark: a big hit on a Marked merc |
| Healer | ranks 3-4 | 1 | 0.8 | 0.4 | 5 | heals or buffs allies |
| Summoner | ranks 3-4 | 1 | 0.9 | 0.4 | 4 | calls weak Fodder into the fight |
| Fodder | any rank | 1 | 0.5 | 0.6 | 5 | weak filler |
| Brute | ranks 1-2 | 2 | 3 | 1.4 | 2 | size 2: big slow hits, a slam on the front |

**Families** (each context gives one; a foe's role must be on its family's list):
- **Bandits** (human): roles Bruiser, Guard, Skirmisher, Striker, Marker, Payoff, Healer. Traits: 10% Physical defense; twist: none (Mark/payoff pairs).
- **Cult** (human): roles Bruiser, Caster, Horror, Healer, Marker, Payoff, Summoner, Fodder. Traits: 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress.
- **Undead** (monster): roles Bruiser, Guard, Striker, Horror, Healer, Summoner, Fodder, Brute. Traits: takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **Beasts** (monster): roles Bruiser, Skirmisher, Marker, Payoff, Brute, Fodder, Striker. Traits: takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs.
- **Constructs** (monster): roles Guard, Bruiser, Brute, Striker, Caster. Traits: 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1.

**Stars and mods.** Each foe slot comes with a star. Mods allowed: 1★ 0, 2★ 0, 3★ 1, 4★ 2, 5★ 3 (you may give fewer). Each mod has tags:
- **Hasted** [tempo]: +3 speed
- **Brutal** [dmg]: deals 30% more
- **Armored** [def]: +25 Physical defense
- **Warded** [def]: +25 defense vs Fire, Frost, Lightning, Chaos
- **Regenerating** [heal]: heals 10% of its 1★ HP each turn, halved under Bleed or Burn
- **Vampiric** [heal]: heals 50% of the damage it deals (at its 1★ hit size)
- **Volatile** [death]: on death, a Fire burst of half a 1★ hit on its killer (or the front merc)
- **Commander** [aura]: other foes deal 15% more while it lives
- **Mender** [aura, heal]: each round heals the most hurt other foe 15% of its 1★ HP
- **Bulwark** [def]: takes 50% less from mercs in ranks 3-4
- **Riposting** [def]: strikes back at the first hit each round (25% of a 1★ hit)
- **Steadfast** [control]: Stun resist +30%; a landed Stun becomes Slowed half the time
- **Dreadful** [stress]: its hits add 6 stress
- **Enraged** [dmg]: under 50% HP: deals 30% more, +2 speed
- **Charging** [dmg]: every 3rd round a shown Charged Blow (big single hit: capped at half a merc, never crits); a landed stun interrupts it
- **Treasure** [reward]: double reward; flees after round 3

**Ability list.** Format: `- Name [from→target] amount; effect; cost`. Written from the user's side: "foe" = the other side (for an enemy: the mercs), "ally" = its own side, "you" = the user. **from** = ranks the user must stand in; **target**: "foe 1–2" = one merc in ranks 1-2, "foe 1 and 2" or "foe 1, 2 and 3" = every merc in those ranks, "any foe" = any rank, "all foes" = every merc. **amount** % = a share of the foe's standard hit (110% = 1.1 hits; heal and shield % = a share of the game's standard foe heal); area attacks are scaled down so their total stays near 1.4 hits. "cd N" = waits N rounds after use; "N uses per quest" = for enemies, half that per fight (rounded up); stress costs do not apply to enemies. Copy the skill name (the bold heading) and the ability name exactly.

**Two-handed**
- Heavy Strike [1–2→foe 1] 110%
- Cleave [1–2→foe 1 and 2] 60% each
- Knockback Strike [1–2→foe 1–2] 90%; knocks the foe back 1 rank
- Armor-Breaking Strike [1–2→foe 1–2] 80%; Sundered
- Stunning Blow [1–2→foe 1] 70%; Stun; cd 2
- Three-Foe Cleave [1→foe 1, 2 and 3] 70% each; you are Staggered next round; cd 2
- Reckless Strike [1→foe 1] 150%; you are Exposed until your next turn
- Swing Through on Kill [1–2→foe 1–2] 100%; on a kill, the swing carries on to the next foe in reach

**Polearm**
- Thrust [2–3→foe 1–3] 100%
- Back-Rank Thrust [2–3→foe 3–4] 80%
- Advancing Lunge [3→foe 2–4] 130%; you step forward 1 rank
- Retreating Jab [2→foe 1–2] 70%; you step back 1 rank
- Pulling Strike [2–3→foe 2–4] 60%; pulls the foe forward 1 rank
- Pushing Strike [2–3→foe 1–2] 60%; pushes the foe back 1 rank
- Bleeding Thrust [2–3→foe 1–3] 90%; Bleed
- Advancing Back-Rank Thrust [3→foe 3–4] 110%; you step forward 1 rank
- Advancing Hook Lunge [3→foe 2–4] 110%; you step forward 1 rank and pull the foe forward 1 rank

**Weapon and Shield**
- Strike [1–2→foe 1–2] 90%
- Taunt and Shield [1–2→self]; Taunting 2 rounds; you gain a 40% shield
- Shield Self [1–2→self] 80% shield
- Brace [1–2→self]; Braced 2 rounds
- Shield Ally [1–2→ally next to you] 80% shield
- Taunting Strike [1–2→foe 1–2] 60%; Taunting 1 round
- Stunning Shield Bash [1→foe 1] 50%; Stun; cd 2
- Knockback Shield Bash [1→foe 1] 40%; knocks the foe back 1 rank
- Shield All Allies [1–2→all allies] 30% shield each; cd 3

**Dual Wield**
- Twin Strike [1–2→foe 1–2] 100%; two hits of 50%
- Heavy Slash and Fall Back [1→foe 1–2] 140%; you step back 1 rank
- Heavy Slash and Step In [2→foe 1–2] 140%; you step forward 1 rank
- Deep Bleeding Cut [1–2→foe 1–2] 50%; strong Bleed
- Bleeding Cut [1–2→foe 1–2] 90%; Bleed
- Strike the Bleeding [1–2→foe 1–2] 80%; 50% more against a Bleeding foe
- Spinning Slash and Step [1–2→foe 1 and 2] 50% each; you step 1 rank, forward or back
- Burst Bleed [1–2→foe 1–2] 30%; the foe takes all of its remaining Bleed damage now, and the Bleed ends

**Single Weapon**
- Slash [1–3→foe 1–2] 90%
- Rank-Adapting Strike [1–3→foe 1–2] 80%; from rank 1: you also gain a 40% shield · from 2: 100% instead · from 3: you also step forward 1 rank
- Advancing Lunge [2–3→foe 1–2] 100%; you step forward 1 rank
- Strike and Riposte [1→foe 1] 70%; Riposte, 1 charge
- Strike and Shield [1–2→foe 1–2] 60%; you gain a 50% shield
- Strike and Fall Back [1–2→foe 1] 70%; you step back 1 rank
- Reaching Thrust [2–3→foe 1–3] 100%
- Riposte Stance [1–2→self] 30% shield; Riposte, 2 charges

**Unarmed**
- Punch [1→foe 1] 100%
- Knockback Kick [1→foe 1] 70%; knocks the foe back 1 rank
- Grapple [1→foe 1] 40%; Grappled
- Weakening Blow [1→foe 1] 80%; Weakened
- Stunning Punch [1→foe 1] 60%; Stun; cd 2
- Far Knockback Throw [1→foe 1] 80%; knocks the foe back 2 ranks
- Strike the Grappled [1→foe 1] 80%; 80% more against a Grappled foe
- Grapple Slam [1→foe 1] 80%; against a Grappled foe: Stun, and the Grapple ends; cd 2

**Shooting**
- Aimed Shot [3–4→foe 2–4] 100%
- Back-Rank Shot [3–4→foe 3–4] 130%
- Close Shot [2–4→foe 1–2] 60%; the weak option against the front, or from rank 2
- Volley [3–4→foe 2, 3 and 4] 40% each
- Bleeding Shot [3–4→foe 2–4] 70%; Bleed
- Slowing Shot [3–4→foe 2–4] 60%; Slowed
- Ricochet Shot [3–4→foe 3–4] 90%; bounces to the foe next to it for 60%

**Throwing**
- Throw [1–3→foe 1–3] 90%
- Throw and Fall Back [1–2→foe 1–3] 100%; you step back 1 rank
- Throw and Step In [2–3→foe 1–3] 100%; you step forward 1 rank
- Three-Foe Throw [1–3→foe 1, 2 and 3] 35% each
- Bleeding Throw [1–3→foe 1–3] 60%; Bleed
- Poison Throw [1–3→foe 1–3] 60%; Poison
- Deep Throw and Step [1–3→foe 2–4] 110%; you step 1 rank, forward or back
- Leap and Throw [1–3→foe 1–3] 90%; first you move to any rank 1–3

**Fire**
- Close Fire Spray [1–2→foe 1–2] 100%; Burn
- Fire Bolt [3–4→foe 1–2] 90%; Burn
- Strong Burn [3–4→foe 3–4] 40%; strong Burn
- Close Fire Sweep [1–2→foe 1 and 2] 55% each; Burn
- Heavy Close Fire Strike [1→foe 1] 140%; Burn
- Back-Rank Fire Lash [2–3→foe 3–4] 70%; Burn
- Cauterize Wounds [1–4→any ally] 20% Fire damage to the ally; removes Bleed, Poison and Burn
- Fireball [3–4→foe 1, 2 and 3] 50% each; Burn; cd 2
- Detonate Burn [3–4→foe 1–2] 30%; the foe takes all of its remaining Burn damage now, and the Burn ends

**Frost**
- Ice Shard [2–4→foe 1–3] 100%
- Strong Chill [2–4→any foe] 50%; strong Chilled
- Ice Shield [2–4→self] 120% shield; cd 2
- Frost Strike and Shield [2–3→foe 1–2] 80%; you gain a 40% shield
- Chilling Lance [3–4→any foe] 120%; Chilled
- Freezing Blast [2–4→foe 1–3] 40%; Stun; cd 3
- Chilling Ice Shield [2–4→self] 80% shield; foes that hit you are Chilled; cd 3
- Chill Into Shield [2–4→all foes]; removes Chilled from every foe; you gain a 20% shield per Chilled removed; cd 2

**Lightning**
- Shocking Spark [3–4→any foe] 100%; light Shocked
- Arcing Bolt [3–4→a foe, and the foes next to it] 80% / 40% each; Shocked on the main target
- Close Shock [2–3→foe 1–2] 80%; Shocked
- Chain Lightning [3–4→a foe, then the next 2 in a line] 80% / 60% / 40%
- Twin Bolt [3–4→two foes next to each other] 90% each; Shocked; cd 1
- Lightning Bolt [3–4→any foe] 160%; Shocked; cd 1
- Shock All Foes [3–4→all foes] 30% each; Shocked; cd 2
- Spread Shock [3–4→any foe] 70%; the foe's Shocked also lands on the foes next to it

**Holy**
- Smite [1–4→any foe] 60%; weak but usable anywhere
- Shield Strike [1–2→foe 1–2] 70%; you gain a shield
- Heal Ally [1–4→any ally] 100% heal; cd 1
- Bless Ally [3–4→any ally]; Blessed until its next flip
- Cleanse Ally [1–4→any ally]; removes every negative status
- Heal All Allies [3–4→all allies] 35% heal each; cd 2
- Shield Ally [1–2→ally next to you] 60% shield
- Cleanse All Allies [1–4→all allies]; removes one negative status from each; cd 2
- Bless All Allies [3–4→all allies]; Blessed until each one's next flip; cd 3
- Cash In Blessings [1–4→all allies]; each ally heals 25% per Blessed flip it has, and its Blessed ends; cd 2

**Dark**
- Shadow Bolt [2–4→foe 1–3] 90% Chaos
- Curse of Weakness [2–4→any foe]; strong Weakened
- Curse of Exposure [2–4→any foe]; strong Exposed
- Curse of Marking [2–4→any foe]; strong Mark
- Blinding Curse [2–4→any foe] 30% Chaos; Blinded
- Dark Heal [2–4→any ally] 120% heal
- Triple Curse [2–4→any foe]; Weakened, Exposed and Slowed; cd 1
- Weaken All Foes [2–4→all foes]; Weakened; cd 2
- Dark Heal All Allies [2–4→all allies] 50% heal each; cd 2
- Consume Curses [2–4→any foe] 40% Chaos; 40% more per debuff on the foe, and the debuffs end

**Defender**
- Guard Ally [1–2→any ally]; Guarded 2 rounds: you take the hits meant for it
- Shield Ally [1–2→ally next to you] 80% shield
- Taunt [1–2→self]; Taunting 2 rounds
- Shield and Guard Ally [1–2→any ally] 40% shield; Guarded 2 rounds; cd 1
- Shield Self and Taunt [1–2→self] 60% shield; Taunting 1 round; cd 1
- Brace and Taunt [1–2→self]; Taunting 2 rounds; Braced; cd 1
- Shield All Allies [1–2→all allies] 30% shield each; cd 2
- Hardening Guard [1–2→any ally]; Guarded 2 rounds; each hit you take for it gives you a 20% shield; cd 2

**Berserk**
- Blood Rage [1–4→self] you take 20% of your HP; Raging 3 rounds
- Battle Trance [1–4→self]; Raging 1 round; you are Exposed until your next turn
- Reckless Strike [1–2→foe 1–2] 130%; you are Exposed until your next turn
- Blood Rage and Haste [1–4→self] you take 20% of your HP; Raging and Haste; cd 2
- Bloodthirst [1–4→self]; for 3 rounds, your attacks heal you for 15% of the damage they deal; cd 2
- Catch Breath [1–4→self] 40% heal; your Raging ends; cd 2
- Feeding Strike [1–2→foe 1–2] 100%; on a kill, you heal 40%
- Wounded Fury [1–4→self]; Raging; it is stronger the more HP you have lost
- Bloody Three-Foe Whirl [1→foe 1, 2 and 3] 70% each; you take 20% of your HP; cd 2

**Executioner**
- Finishing Blow [1–2→foe 1–2] 50%; up to 150% more the more HP the foe has lost
- Strike the Weakest [1–3→the foe with the lowest HP in foe 1–3] 70%
- Reaching Execution [2–3→foe 2–3] 40%; up to 150% more the more HP the foe has lost
- Emboldening Kill [1–2→foe 1–2] 70%; on a kill, you are Emboldened
- Hastening Kill [1–2→foe 1–2] 80%; on a kill, you gain Haste
- Steep Finishing Blow [1→foe 1] 30%; up to 300% more the more HP the foe has lost (steeper, same top)
- Two-Foe Finishing Blow [1–2→foe 1 and 2] 40% each; up to 150% more on each, the more HP it has lost
- Execute Outright [1–2→foe 1–2] 40%; kills a foe under 20% HP outright

**Survivor**
- Heal Self [1–4→self] 80% heal; cd 2
- Regenerate [1–4→self]; strong Regen; cd 1
- Cleanse Self [1–4→self]; removes every negative status
- Brace [1–4→self]; Braced 2 rounds
- Steel Yourself [1–4→self] 50% heal; you lose a little stress; cd 2
- Adrenaline Rush [1–4→self]; Haste and Emboldened; cd 2
- Regenerate and Brace [1–4→self]; Regen and Braced; cd 2
- Desperate Heal [1–4→self] up to 120% heal, the more HP you have lost; cd 2
- Shrug Off and Heal [1–4→self] 30% heal per status removed; removes every negative status on you; cd 2

**Precision**
- Lucky Flips [1–4→self]; Blessed, 2 flips
- Sharpen [1–4→self]; Keen: your next attack crits more often
- Clear Sight [1–4→self]; removes Blinded; Blessed, 1 flip
- Sharpen Ally [1–4→any ally]; Keen
- Lucky Flips and Sharpen [1–4→self]; Blessed, 3 flips; Keen; cd 2
- Bless Ally [1–4→any ally]; Blessed, 2 flips; cd 1
- Certain Crit [1–4→self]; your next action crits; cd 4

**Warfare**
- Move Ally [1–3→any ally]; the ally steps 1 rank: forward, it is Emboldened; back, it is Braced
- Swap Allies [1–3→two allies next to each other]; they swap places, and both gain Haste
- Mark Target [1–3→any foe]; Mark
- Order Armor Break [1–3→foe 1–2]; Sundered
- Order Fall Back [1–3→ally at rank 1–2] 50% shield; the ally steps back 1 rank
- Order Flank [1–3→any ally]; the ally steps 1 rank, and gains Emboldened and Haste; cd 1
- Weaken All Foes [1–3→all foes]; Weakened; cd 2
- Haste All Allies [1–3→all allies]; Haste; cd 3

**Leadership**
- Embolden Ally [1–4→any ally]; Emboldened
- Brace Ally [1–4→any ally]; Braced
- Embolden Self and Ally [1–2→self and the ally behind you]; Emboldened
- Embolden All Allies [1–4→all allies]; Emboldened, 1 attack; cd 2
- Calm Ally [1–4→another ally]; the ally loses a little stress; cd 1
- Brace All Allies [1–4→all allies]; Braced; cd 2
- Order Ally to Act Again [1–4→another ally]; the ally takes another turn right after yours; 1 use per battle
- Embolden and Calm All Allies [1–4→all allies]; Emboldened; each other ally loses a little stress; cd 4

**Performance**
- Haste Song [3–4→any ally]; Haste
- Emboldening Song [3–4→any ally]; Emboldened
- Regen Song [3–4→any ally]; Regen; cd 1
- Slowing Note [3–4→any foe]; Slowed
- Haste All Allies [3–4→all allies]; Haste; cd 2
- Regen All Allies [3–4→all allies]; Regen; cd 3
- Calming Song [3–4→all other allies]; each loses a little stress; cd 3
- Encore [3–4→any ally]; the ally's cooldowns drop by 1; cd 2
- Ally Acts Again [3–4→another ally]; the ally takes another turn right after yours; 1 use per battle
- Haste and Regen All Allies [3–4→all allies]; Haste and Regen; cd 4

**Animal Companion**
- Pet Attack, Short Range [1–4→foe 1–2] 90%; the pet's attack
- Pet Attack, Mid Range [1–4→foe 2–3] 80%
- Pet Weakening Attack [1–4→any foe]; Weakened
- Pet Slowing Attack, Long Range [1–4→foe 3–4] 50%; Slowed
- Pet Shields You [1–4→self] 60% shield
- Pet Bleeding Attack [1–4→foe 1] 70%; Bleed
- Pet Poison Attack [1–4→foe 1–2] 50%; Poison
- Pet Pulling Attack [1–4→foe 2–3] 50%; pulls the foe forward 1 rank
- Pet Heals Ally [1–4→ally next to you] 60% heal; cd 2
- Pet Comforts Ally [1–4→another ally]; the ally loses a little stress; cd 2
- Pet Marks Foe [1–4→any foe]; Mark
- Pet Stunning Attack [1–4→foe 1] 30%; Stun; cd 3
- Pet Three-Foe Attack [1–4→foe 1, 2 and 3] 60% each; cd 2

**Dirty Fighting**
- Blinding Dust [1–3→foe 1–2] 30%; Blinded
- Weakening Cut [1–2→foe 1–2] 50%; Weakened
- Mark Target [1–3→any foe]; Mark
- Yank Forward [1–2→foe 2–3] 50%; pulls the foe forward 1 rank
- Strike the Debuffed [1–2→foe 1–2] 60%; 40% more per debuff on the foe
- Stunning Flash [1–3→foe 1–3]; Stun; 2 uses per quest
- Slowing Trip [1–2→foe 1–2] 30%; Slowed
- Exposing Strike [1–2→foe 1] 40%; Exposed

**Retaliation**
- Riposte Stance [1–3→self]; Riposte, 2 charges
- Strike and Riposte [1–2→foe 1–2] 80%; Riposte, 1 charge
- Payback Strike [1–2→foe 1–2] 50%; up to 150% more, the more damage you took since your last turn
- Grow Angry When Hit [1–3→self]; each hit you take until your next turn makes you Emboldened
- Taunt and Riposte [1–3→self]; Taunting 1 round; Riposte, 1 charge; cd 1
- Strike Back at Attacker [1–3→the last foe that hit you, at any rank] 120%
- Brace and Riposte [1–3→self] 30% shield; Braced; Riposte, 1 charge; cd 2
- Unleash Ripostes [1–2→foe 1–2] 50%; 50% more per Riposte charge you have, and the charges end

**Stealth**
- Hide [1–4→self]; Hidden
- Ambush Strike [1–2→foe 1–2] 80%; 160% instead while Hidden
- Ambush Shot [3–4→foe 2–4] 70%; 150% instead while Hidden
- Hide and Fall Back [1–4→self]; Hidden; you step back 1 rank; cd 1
- Hide and Step [1–3→self]; Hidden; you step 1 rank, forward or back
- Lasting Hide [1–4→self]; Hidden, and it lasts through one attack; cd 2
- Ambush and Stay Hidden [1–2→foe 1–2] 70%; 140% instead while Hidden; on a kill, you stay Hidden
- Ambush Anywhere [1–4→foe 1–2] 70%; while Hidden: reaches any foe and deals 140%

**Doctor**
- Heal Ally [2–4→any ally] 90% heal; cd 1
- Bandage Ally [2–4→any ally]; Regen; removes Bleed
- Cure Damage Statuses [2–4→any ally]; removes Poison, Bleed and Burn
- Cure Debuffs [2–4→any ally]; removes Stun, Slowed, Blinded and Weakened; cd 1
- Triage Heal [2–4→any ally] 40% heal; up to 100% more, the more HP the ally has lost; cd 1
- Big Heal Kit [2–4→any ally] 160% heal; 2 uses per quest
- Poison Cut [2–3→foe 1–2] 40%; Poison
- Heal All Allies [2–4→all allies] 30% heal each; cd 3
- Instant Regen [2–4→any ally]; the ally heals all of its remaining Regen now, and the Regen ends; cd 1

**Alchemy**
- Healing Potion [3–4→any ally] 180% heal; 1 use per quest
- Poison Flask [3–4→foe 1–3] 50%; strong Poison; 2 uses per quest
- Armor-Breaking Acid [3–4→foe 1–3] 50%; strong Sundered; 1 use per quest
- Blinding Powder [3–4→foe 1–2]; Blinded and Weakened; 1 use per quest
- Fire Bomb [3–4→foe 1, 2 and 3] 40% each; Burn; 1 use per quest
- Regen and Haste Potion [3–4→any ally]; strong Regen and Haste; 1 use per quest
- Poison All Foes [3–4→all foes]; Poison; 1 use per quest
- Burst Poison [3–4→foe 1–3] 30%; the foe takes all of its remaining Poison damage now, and the Poison ends; 1 use per quest

**Concentration**
- Empower Next Action [1–4→self]; Empowered: your next action has 60% more power
- Cut Cooldowns [1–4→self]; your other cooldowns drop by 2
- Slow Heavy Empower [1–4→self]; Empowered at 100%; you act last next round
- Lengthen Next Statuses [1–4→self]; your next action's statuses get +1 count
- Quickened Mind [1–4→self]; Haste 2 rounds
- Calm Focus [1–4→self]; Braced 2 rounds
- Sharp Focus [1–4→self]; Emboldened, 2 attacks
- Focused Flow [1–4→self]; Haste and Emboldened; cd 2
- Repeat Next Action [1–4→self]; your next action fires twice; cd 3

**Carousing**
- Stress-Proof Drink [1–4→self]; you gain no stress for 3 rounds; then Weakened 1 round; 1 use per quest
- Emboldening Drink [1–4→self]; Emboldened, 3 attacks; then Slowed 1 round; 2 uses per quest
- Bracing Painkiller [1–4→self]; Braced 3 rounds; then Weakened 1 round; 1 use per quest
- Bottle Strike [1–2→foe 1] 120%; 1 use per quest
- Healing Flask for Ally [1–4→any ally] 80% heal; 1 use per quest
- Haste Stimulant [1–4→self]; Haste and Emboldened; then Weakened 2 rounds; 1 use per quest
- Fire Breath [1–2→foe 1–2] 100% Fire; Burn; 1 use per quest
- All-Out Bender [1–4→self]; Emboldened, Haste and Braced 3 rounds; then you lose your next turn; 1 use per quest

**Beast Blood**
- Claw [1–2→foe 1–2] 100%
- Bleeding Bite [1→foe 1] 80%; Bleed
- Pounce [2–3→foe 1–2] 120%; you step forward 1 rank
- Mark Prey [1–3→any foe]; Mark
- Slowing Bite [1–2→foe 1–2] 60%; Slowed
- Strike the Marked Prey [1–2→foe 1–2] 80%; 80% more against a Marked foe
- Beast Healing [1–3→self]; Regen 3 rounds; cd 2
- Weakening Howl [1–3→all foes]; Weakened; cd 3
- Pounce on the Marked Prey [2–3→any foe] 110%; only the Marked foe, at any rank; you step forward 1 rank

**Ancient Blood** (for enemies the element is Fire, its status Burn)
- Short Breath [1–2→foe 1–2] 80%, the bloodline's element; its status
- Hardened Scales [1–3→self]; Braced 2 rounds
- Dragon Blood Mending [1–3→self] 40% heal; cd 2
- Wide Breath [1–2→foe 1, 2 and 3] 50% each, the bloodline's element; its status; cd 3
- Long Breath [2–3→foe 3–4] 70%, the bloodline's element; its status
- Shed Skin [1–3→self]; removes every debuff on you; you are Exposed until your next turn; cd 2
- Emboldening Roar [1–3→self]; Emboldened 2 rounds
- Blood-Fed Breath [1–2→foe 1 and 2] 80% each, the bloodline's element; its status; you take 15% of your HP; cd 2
- Stunning Roar [1–3→foe 1–2]; Stun; cd 3
- Any-Element Breath [1–2→foe 1 and 2] 60% each, an element you pick each use; that element's status; cd 2

**Horror** (enemy-only)
- Dread Whisper [2–4→any foe] 20%; 8 stress
- Wail [3–4→all foes]; 4 stress each; cd 2
- Gaze of Doubt [2–4→any foe] 40%; Blinded
- Haunting Touch [1–2→foe 1–2] 60%; 4 stress

**Swarm** (enemy-only)
- Nibble [1–4→foe 1–2] 80%
- Swarm Bite [1–3→foe 1–3] 60%; light Bleed
- Skitter Strike [1–3→foe 1–2] 70%; you step 1 rank, forward or back

**Venom** (enemy-only)
- Venom Bite [1–2→foe 1–2] 60%; Poison
- Spit Venom [2–4→any foe] 50%; Poison
- Numbing Sting [1–3→foe 1–2] 50%; Slowed
- Blight Cloud [3–4→all foes] 25% each; light Poison; cd 2

**Undeath** (enemy-only)
- Grave Slash [1–2→foe 1–2] 100%
- Rattling Sweep [1–2→foe 1 and 2] 55% each
- Bone Bash [1→foe 1] 60%; Stun; cd 3
- Bone Shield [1–2→self] 80% shield; cd 2
- Guard the Fallen [1–2→another ally]; Guarded
- Unholy Mend [2–4→any ally] 100% heal; cd 1
- Death Knell [2–4→any foe] 60%; 4 stress

**Brute** (enemy-only)
- Slam [1–2→foe 1–2] 130%
- Sweep [1–2→foe 1 and 2] 60% each
- Bellow [1–2→all foes]; Slowed; 4 stress each; cd 3
- Stomp [1–2→foe 1] 70%; Stun; cd 3

**Summoning** (enemy-only)
- Call Fodder [2–4→self]; calls a Fodder if there is room; cd 3
- Hex Bolt [2–4→any foe] 60%

**Hunt** (enemy-only)
- Prey Strike [1–3→foe 1–3] 100%; 80% more against a Marked foe
- Prey Shot [3–4→any foe] 80%; 80% more against a Marked foe

## The boss
Every boss has the same frame (size 2, acts twice per round, both actions shown in advance, about 1.5 packs of HP) and **one rule**. You pick the rule; the boss's base attacks come from its family's kind and where it stands (front for every rule except core and crew, which stand at the back):
- human, front: Heavy Strike (Two-handed), Cleave (Two-handed), Armor-Breaking Strike (Two-handed)
- human, back (core, crew): Aimed Shot (Shooting), Back-Rank Shot (Shooting), Close Shot (Shooting)
- monster, front: Slam (Brute), Sweep (Brute), Bellow (Brute)
- monster, back (core, crew): Gaze of Doubt (Horror), Blight Cloud (Venom), Spit Venom (Venom)

Rules:
- **countdown**: every 3 rounds it unleashes a blow on every merc (a big hit each), shown in advance with a countdown; stunning it while the blow is shown interrupts it. Moves to name: Doom.
- **summoner**: calls a minion each round there is room; its minions crumble when it dies. Moves to name: Raise Minions. Adds to name: its minions.
- **core**: stands in ranks 3-4 behind two walls (Guards); each round a wall guards it (takes its single-target hits); a fallen wall is rebuilt weaker every 4 rounds while fewer than 2 stand. No extra move. Adds to name: its two walls.
- **phase**: at 66% and 33% HP it changes phase: its negative statuses end and it rages (deals 20%, then 35% more); from phase 2 it also sweeps (a light hit to every merc in ranks 1-3). Moves to name: Frenzied Sweep.
- **crew**: stands in ranks 3-4 behind two crew; each living crew member adds 1 load per round; at 4 load it fires a shown Big Shot on every merc (a big hit each); every 3 rounds it calls fresh crew while fewer than 2 remain. Moves to name: Big Shot. Adds to name: its crew.
- **breaker**: breaks the line: one move pulls a back merc (rank 3-4) forward 2 ranks, another pushes the front merc back 2 ranks. Moves to name: Upheaval, Shove.
- **hostage**: from round 2 it can seize a merc (one at a time): that merc is out of the fight (can't act or be hurt) until the squad deals 20% of the boss's HP, 3 rounds pass, or the boss falls. Moves to name: Seize.

## Rules for a pack (the game enforces these; follow them)
1. Exactly the given number of foes, one per given star. Total size at most 4 ranks (a Brute fills 2).
2. List foes front to back (slot 1 = rank 1). Each foe must stand in a rank its role allows.
3. Each foe's role is on its family's list. At least 2 different roles in a pack of 2 or more.
4. Each foe has 2-4 abilities from the list, each usable from at least one of its role's ranks (its "from" ranks overlap the role's ranks), including at least one attack (an ability that damages a merc) usable from the rank where the foe stands.
5. Per pack: at most one Healer, one Horror, and one foe with a Stun ability. A Marker always comes with a Payoff, and a Payoff with a Marker.
6. Mods: no more than the star allows; at most one mod per tag among dmg, heal, aura, tempo; at 1-3★, no tempo mod together with a dmg mod; aura mods only on a foe standing in ranks 1-3.
7. Pick abilities that fit the premise and the role's job; the pack should ask the squad for more than one answer (for example reach plus sustain, or burst plus control).

## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a stun, a poison. One to three words.
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with Strike, Brace and Guard Ally: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".

## Output
Write ONE JSON file to `experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/r5-skin/out-B.json` with all 12 contexts, in this shape (`skill` and `ability` copied exactly from the list; `name` is your name for it; boss `base` = the base attack's or move's list name):
```json
{ "arm": "B",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "slot": 1, "role": "Bruiser", "star": 2, "name": "…", "look": "…", "mods": [],
                  "abilities": [ { "skill": "Two-handed", "ability": "Heavy Strike", "name": "…" } ] } ],
      "boss": { "mechanic": "countdown", "name": "…", "look": "…", "addsName": "… or null",
                "abilities": [ { "base": "Heavy Strike", "name": "…" }, { "base": "Doom", "name": "…" } ] } } ] }
```
The boss's `abilities` list names every base attack of its kind and position plus its rule's moves. Plain JSON only (no comments, no trailing commas).

## The 12 contexts
- **C01** · Bandits, level 1 · premise: smugglers holding a flooded lighthouse · 4 foes, stars 2★, 2★, 1★, 1★
- **C02** · Undead, level 1 · premise: drowned sailors climbing out of a sunken chapel crypt · 3 foes, stars 4★, 1★, 1★
- **C03** · Beasts, level 2 · premise: a wolf pack denning in a burned-out mill · 3 foes, stars 3★, 3★, 1★
- **C04** · Cult, level 3 · premise: candle-cultists who seized a village granary · 4 foes, stars 3★, 3★, 1★, 1★
- **C05** · Constructs, level 4 · premise: clockwork sentries guarding a dead alchemist's vault · 2 foes, stars 2★, 1★
- **C06** · Bandits, level 5 · premise: toll-takers fortifying a ruined bridge fort · 4 foes, stars 2★, 2★, 1★, 1★
- **C07** · Undead, level 6 · premise: a plague pit beneath a city hospital · 2 foes, stars 2★, 1★
- **C08** · Beasts, level 7 · premise: giant marsh insects nesting in a peat bog · 4 foes, stars 2★, 1★, 1★, 1★
- **C09** · Cult, level 8 · premise: a choir singing to something beneath the salt mine · 3 foes, stars 3★, 2★, 2★
- **C10** · Constructs, level 9 · premise: stone guardians waking in a mountain tomb · 2 foes, stars 2★, 2★
- **C11** · Bandits, level 10 · premise: army deserters taxing caravans at a mountain pass · 4 foes, stars 2★, 2★, 2★, 1★
- **C12** · Undead, level 10 · premise: a frozen keep where a dead king's honour guard still drills · 3 foes, stars 3★, 2★, 2★
