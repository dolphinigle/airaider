# Enemy naming task (arm A)

You are writing enemy names for a turn-based squad combat game in the style of Darkest Dungeon. The game engine has already built every enemy below: its job (role), stars, mods and abilities with exact effects. **Your job is the skin: names, looks and ability names. You never change a number, an effect, a role or a mod.** The player sees your names next to the engine's effects, so every name must match its effect.

There are 12 quest contexts. Each has a premise (one line), an enemy family, a level, a regular pack (the foes listed front to back) and a boss.

## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front). Enemies are the "foes" of the mercs, and mercs are the "foes" of the enemies.
- Everyone acts once per round (bosses twice). Mercs flip coins to set their damage; enemies deal fixed numbers, so they are the readable half of the fight.
- An ability has: **from** = the ranks the user must stand in to use it; **target** = whom it can reach; **effect**. "cooldown N" = it then waits N rounds.
- A merc has about 30-45 HP. Stress is a second, mental health bar for mercs (0-100).
- Damage types: Physical, Fire, Frost, Lightning, Chaos. A **star** (1★-5★) is an enemy's rarity: higher stars are tougher and carry **mods** (one extra trait each). A Brute is size 2 and fills 2 ranks.
- Statuses: **Bleed** takes the shown damage at the start of each of its turns, ignores defense; **Poison** as Bleed (Chaos); **Burn** as Bleed (Fire); **Shocked** the next hit on it deals 30% more; **Chilled** speed −2, deals 10% less; **Stun** loses its next turn (then can't be stunned for 2 rounds); **Mark** takes 30% more; some attacks hunt Marked targets; **Sundered** −25 Physical defense; **Exposed** takes 20% more; **Staggered** acts last, takes 20% more; **Weakened** deals 25% less; **Slowed** speed −3; **Haste** speed +3; **Blinded** a merc's coins land heads less often; an enemy deals 25% less; **Blessed** the opposite of Blinded; **Emboldened** next attack deals 25% more; **Raging** deals 40% more; **Keen** next attack likelier to crit; **Empowered** next action 60% stronger; **Riposte** strikes back when hit; **Regen** heals the shown amount at the start of each turn; **Braced** takes 25% less; **Taunting** single-target attacks must pick it; **Guarded** its guard takes the single-target hits meant for it; **Grappled** can't move or be moved; **Hidden** single-target attacks skip it; **Leech** heals 15% of the damage it deals; **Steeled** gains no stress; **Frostguard** attackers get Chilled; **Vengeful** each hit taken adds an Emboldened attack; **Lingering** next action's statuses last 1 longer; **Echo** next ability fires twice.

How to read a sheet line: `C01.F1.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4 Physical each` = ability id, the engine's working name (yours replaces it), where the user must stand, whom it reaches, what it does. Every enemy also has a weak fallback swing (not listed, no name needed).

## What to write, per context
- **groupName**: what the player calls this group (1-4 words).
- **each foe** (by its id, e.g. C01.F1): a **name** and a **look**; and a new **name for each of its abilities** (by ability id).
- **the boss** (id C01.B): a name, a look, a new name for each of its abilities, and, when the sheet lists "adds to name", an **addsName** (what its minions, walls or crew are called).

## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a stun, a poison. One to three words.
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with Strike, Brace and Guard Ally: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".

## Output
Write ONE JSON file to `experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/r5-skin/out-A.json` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe and every ability id appears once):
```json
{ "arm": "A",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "name": "…" } ] } ],
      "boss": { "id": "C01.B", "name": "…", "look": "…", "addsName": "… or null", "abilities": [ { "id": "C01.B.a1", "name": "…" } ] } } ] }
```
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
### C01 · Bandits, level 1 · premise: smugglers holding a flooded lighthouse
Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs)
- **C01.F1** · Skirmisher 1★: fast and fragile; bleeds, steps · stands in rank 1 · HP 9
  - C01.F1.a1 "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: 6.5 Physical; steps 1 rank forward or back
  - C01.F1.a2 "Burst Bleed": from ranks 1-2 → 1 merc in ranks 1-2: 1.8 Physical; the target takes all its remaining Bleed now (it ends)
  - C01.F1.a3 "Throw": from ranks 1-3 → 1 merc in ranks 1-3: 5.3 Physical
  - C01.F1.a4 "Deep Bleeding Cut": from ranks 1-2 → 1 merc in ranks 1-2: 3 Physical; strong Bleed 1.6/turn ×3 rounds (60% to land)
- **C01.F2** · Payoff 2★: cashes in the Mark: a big hit on a Marked merc · stands in rank 2 · HP 14
  - C01.F2.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 6.8 Physical; +80% vs a Marked target
  - C01.F2.a2 "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3: 4.7 Physical
  - C01.F2.a3 "Two-Foe Finishing Blow": from ranks 1-2 → every merc in ranks 1-2: 2.7 Physical each; up to +150% the more HP the target has lost
- **C01.F3** · Marker 2★: Marks a merc, light hits: the setup · stands in rank 3 · HP 11
  - C01.F3.a1 "Blinding Dust": from ranks 1-3 → 1 merc in ranks 1-2: 1.4 Physical; Blinded ×2 flips (60% to land)
  - C01.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark ×2 rounds (60% to land)
  - C01.F3.a3 "Slowing Trip": from ranks 1-2 → 1 merc in ranks 1-2: 1.4 Physical; Slowed ×2 rounds (60% to land)
  - C01.F3.a4 "Exposing Strike": from ranks 1-2 → 1 merc in rank 1: 1.8 Physical; Exposed ×2 rounds (60% to land)
- **C01.F4** · Healer 1★: heals or buffs allies · stands in rank 4 · HP 10
  - C01.F4.a1 "Smite": from any rank → 1 merc at any rank: 1.6 Physical
  - C01.F4.a2 "Heal Ally": from any rank → any ally (or itself): heals 3.2 [cooldown 1]
  - C01.F4.a3 "Cure Debuffs": from ranks 2-4 → any ally (or itself): removes Stun, Slowed, Blinded, Weakened [cooldown 1]
  - C01.F4.a4 "Bandage Ally": from ranks 2-4 → any ally (or itself): Regen 1.3/turn ×3 rounds; removes Bleed
- **C01.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~77 HP · rule: stands in ranks 3-4 behind two walls (Guards); each round a wall guards it (takes its single-target hits); a fallen wall is rebuilt weaker every 4 rounds while fewer than 2 stand
  - C01.B.a1 "Aimed Shot": from ranks 3-4 → 1 merc in ranks 2-4: 6.6 Physical
  - C01.B.a2 "Back-Rank Shot": from ranks 3-4 → 1 merc in ranks 3-4: 8.5 Physical
  - C01.B.a3 "Close Shot": from ranks 2-4 → 1 merc in ranks 1-2: 3.9 Physical
  - adds to name: its two walls (Guard, HP 15: from ranks 1-2 → 1 merc in ranks 1-2: 3.5 Physical | from ranks 1-2 → itself: Braced ×2 rounds | from ranks 1-2 → another ally: Guarded ×2 rounds)

### C02 · Undead, level 1 · premise: drowned sailors climbing out of a sunken chapel crypt
Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%
- **C02.F1** · Bruiser 1★: heavy single hits from the front, a two-foe cleave · stands in rank 1 · HP 15
  - C02.F1.a1 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 4.6 Physical; steps 1 rank forward or back
  - C02.F1.a2 "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 3.2 [cooldown 1]
  - C02.F1.a3 "Nibble": from any rank → 1 merc in ranks 1-2: 5.2 Physical
  - C02.F1.a4 "Swarm Bite": from ranks 1-3 → 1 merc in ranks 1-3: 3.9 Physical; light Bleed 0.8/turn ×3 rounds (60% to land)
- **C02.F2** · Bruiser 1★: heavy single hits from the front, a two-foe cleave · stands in rank 2 · HP 15
  - C02.F2.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 5.2 Physical
  - C02.F2.a2 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 4.6 Physical; steps 1 rank forward or back
- **C02.F3** · Healer 4★: heals or buffs allies · stands in rank 3 · HP 13 · mods: Commander (other foes deal 15% more while it lives); Vampiric (heals 50% of the damage it deals (at its 1★ hit size))
  - C02.F3.a1 "Death Knell": from ranks 2-4 → 1 merc at any rank: 1.8 Physical; +4 stress
  - C02.F3.a2 "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 3.7 [cooldown 1]
- **C02.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~77 HP · rule: stands in ranks 3-4 behind two crew; each living crew member adds 1 load per round; at 4 load it fires a shown Big Shot on every merc (10.8 each); every 3 rounds it calls fresh crew while fewer than 2 remain
  - C02.B.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 2.6 Physical; Blinded ×2 flips (60% to land)
  - C02.B.a2 "Blight Cloud": from ranks 3-4 → every merc: 1.6 Physical each; light Poison 0.4/turn ×3 rounds (60% to land) [cooldown 2]
  - C02.B.a3 "Spit Venom": from ranks 2-4 → 1 merc at any rank: 3.3 Physical; Poison 1.1/turn ×3 rounds (60% to land)
  - adds to name: its crew (Fodder, HP 9: from any rank → 1 merc in ranks 1-2: 3.1 Physical)

### C03 · Beasts, level 2 · premise: a wolf pack denning in a burned-out mill
Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs
- **C03.F1** · Bruiser 3★: heavy single hits from the front, a two-foe cleave · stands in rank 1 · HP 19 · mods: Armored (+25 Physical defense)
  - C03.F1.a1 "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2: 4.4 Physical each
  - C03.F1.a2 "Nibble": from any rank → 1 merc in ranks 1-2: 6.3 Physical
  - C03.F1.a3 "Death Knell": from ranks 2-4 → 1 merc at any rank: 4.8 Physical; +4 stress
- **C03.F2** · Payoff 3★: cashes in the Mark: a big hit on a Marked merc · stands in rank 2 · HP 16 · mods: Volatile (on death, a Fire burst of half a 1★ hit on its killer (or the front merc))
  - C03.F2.a1 "Prey Shot": from ranks 3-4 → 1 merc at any rank: 5.7 Physical; +80% vs a Marked target
  - C03.F2.a2 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 7.1 Physical; +80% vs a Marked target
- **C03.F3** · Marker 1★: Marks a merc, light hits: the setup · stands in rank 3 · HP 11
  - C03.F3.a1 "Pounce on the Marked Prey": from ranks 2-3 → a Marked merc at any rank: 4.6 Physical; steps forward 1 rank
  - C03.F3.a2 "Mark Prey": from ranks 1-3 → 1 merc at any rank: Mark ×2 rounds (60% to land)
- **C03.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~82 HP · rule: stands in ranks 3-4 behind two walls (Guards); each round a wall guards it (takes its single-target hits); a fallen wall is rebuilt weaker every 4 rounds while fewer than 2 stand
  - C03.B.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 2.8 Physical; Blinded ×2 flips (60% to land)
  - C03.B.a2 "Blight Cloud": from ranks 3-4 → every merc: 1.7 Physical each; light Poison 0.4/turn ×3 rounds (60% to land) [cooldown 2]
  - C03.B.a3 "Spit Venom": from ranks 2-4 → 1 merc at any rank: 3.4 Physical; Poison 1.2/turn ×3 rounds (60% to land)
  - adds to name: its two walls (Guard, HP 17: from ranks 1-2 → 1 merc in ranks 1-2: 4.1 Physical | from ranks 1-2 → another ally: Guarded ×2 rounds | from ranks 1-2 → itself: 2.7 shield [cooldown 2])

### C04 · Cult, level 3 · premise: candle-cultists who seized a village granary
Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress
- **C04.F1** · Payoff 1★: cashes in the Mark: a big hit on a Marked merc · stands in rank 1 · HP 17
  - C04.F1.a1 "Prey Shot": from ranks 3-4 → 1 merc at any rank: 5.2 Physical; +80% vs a Marked target
  - C04.F1.a2 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 6.5 Physical; +80% vs a Marked target
- **C04.F2** · Fodder 3★: weak filler · stands in rank 2 · HP 10 · mods: Mender (each round heals the most hurt other foe 15% of its 1★ HP)
  - C04.F2.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 4 Physical
  - C04.F2.a2 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 3.5 Physical; steps 1 rank forward or back
  - C04.F2.a3 "Swarm Bite": from ranks 1-3 → 1 merc in ranks 1-3: 3 Physical; light Bleed 0.6/turn ×3 rounds (60% to land)
- **C04.F3** · Marker 3★: Marks a merc, light hits: the setup · stands in rank 3 · HP 16 · mods: Brutal (deals 30% more)
  - C04.F3.a1 "Poison Throw": from ranks 1-3 → 1 merc in ranks 1-3: 3 Physical; Poison 1/turn ×3 rounds (60% to land)
  - C04.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark ×2 rounds (60% to land)
  - C04.F3.a3 "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: 5 Physical; steps forward 1 rank
  - C04.F3.a4 "Weakening Cut": from ranks 1-2 → 1 merc in ranks 1-2: 2.5 Physical; Weakened ×2 rounds (60% to land)
- **C04.F4** · Horror 1★: stress attacks · stands in rank 4 · HP 14
  - C04.F4.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 1.4 Physical; Blinded ×2 flips (60% to land)
  - C04.F4.a2 "Haunting Touch": from ranks 1-2 → 1 merc in ranks 1-2: 2.2 Physical; +4 stress
- **C04.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~103 HP · rule: at 66% and 33% HP it changes phase: its negative statuses end and it rages (deals 20%, then 35% more); from phase 2 it also sweeps (4.3 to every merc in ranks 1-3)
  - C04.B.a1 "Heavy Strike": from ranks 1-2 → 1 merc in rank 1: 8 Physical
  - C04.B.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4.3 Physical each
  - C04.B.a3 "Armor-Breaking Strike": from ranks 1-2 → 1 merc in ranks 1-2: 5.8 Physical; Sundered ×2 rounds (60% to land)

### C05 · Constructs, level 4 · premise: clockwork sentries guarding a dead alchemist's vault
Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1
- **C05.F1** · Guard 1★: protects allies with guards, taunts and shields; a limited stun · stands in rank 1 · HP 33
  - C05.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 4.5 Physical
  - C05.F1.a2 "Bone Shield": from ranks 1-2 → itself: 4.1 shield [cooldown 2]
  - C05.F1.a3 "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 5.2 [cooldown 1]
- **C05.F2** · Brute 2★: size 2: big slow hits, a slam on the front · stands in ranks 2-3 · HP 68
  - C05.F2.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 15.9 Physical
  - C05.F2.a2 "Stomp": from ranks 1-2 → 1 merc in rank 1: 8.5 Physical; Stun ×1 turn (60% to land) [cooldown 3]
- **C05.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~124 HP · rule: from round 2 it can seize a merc (one at a time): that merc is out of the fight (can't act or be hurt) until the squad deals 20% of the boss's HP, 3 rounds pass, or the boss falls
  - C05.B.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 9.9 Physical
  - C05.B.a2 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 4.5 Physical each
  - C05.B.a3 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C05.B.a4 "Seize": from ranks 1-2 → 1 merc at any rank: 3.8 Physical [cooldown 4]

### C06 · Bandits, level 5 · premise: toll-takers fortifying a ruined bridge fort
Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs)
- **C06.F1** · Payoff 1★: cashes in the Mark: a big hit on a Marked merc · stands in rank 1 · HP 23
  - C06.F1.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 7.1 Physical; +80% vs a Marked target
  - C06.F1.a2 "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3: 5 Physical
- **C06.F2** · Skirmisher 2★: fast and fragile; bleeds, steps · stands in rank 2 · HP 18
  - C06.F2.a1 "Poison Throw": from ranks 1-3 → 1 merc in ranks 1-3: 4.9 Physical; Poison 1.7/turn ×3 rounds (60% to land)
  - C06.F2.a2 "Three-Foe Throw": from ranks 1-3 → every merc in ranks 1-3: 2.9 Physical each
  - C06.F2.a3 "Throw": from ranks 1-3 → 1 merc in ranks 1-3: 7.4 Physical
- **C06.F3** · Marker 1★: Marks a merc, light hits: the setup · stands in rank 3 · HP 19
  - C06.F3.a1 "Blinding Dust": from ranks 1-3 → 1 merc in ranks 1-2: 1.4 Physical; Blinded ×2 flips (60% to land)
  - C06.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark ×2 rounds (60% to land)
  - C06.F3.a3 "Exposing Strike": from ranks 1-2 → 1 merc in rank 1: 1.9 Physical; Exposed ×2 rounds (60% to land)
- **C06.F4** · Striker 2★: reaches the back mercs in ranks 2-4 · stands in rank 4 · HP 21
  - C06.F4.a1 "Aimed Shot": from ranks 3-4 → 1 merc in ranks 2-4: 10 Physical
  - C06.F4.a2 "Close Shot": from ranks 2-4 → 1 merc in ranks 1-2: 6 Physical
  - C06.F4.a3 "Bleeding Shot": from ranks 3-4 → 1 merc in ranks 2-4: 7 Physical; Bleed 2.5/turn ×3 rounds (60% to land)
- **C06.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~141 HP · rule: breaks the line: one move pulls a back merc (rank 3-4) forward 2 ranks, another pushes the front merc back 2 ranks
  - C06.B.a1 "Heavy Strike": from ranks 1-2 → 1 merc in rank 1: 8.7 Physical
  - C06.B.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4.8 Physical each
  - C06.B.a3 "Armor-Breaking Strike": from ranks 1-2 → 1 merc in ranks 1-2: 6.3 Physical; Sundered ×2 rounds (60% to land)
  - C06.B.a4 "Upheaval": from ranks 1-2 → 1 merc in ranks 3-4: 4.8 Physical; pulls the target forward 2 ranks
  - C06.B.a5 "Shove": from ranks 1-2 → 1 merc in rank 1: 6.3 Physical; pushes the target back 2 ranks

### C07 · Undead, level 6 · premise: a plague pit beneath a city hospital
Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%
- **C07.F1** · Brute 2★: size 2: big slow hits, a slam on the front · stands in ranks 1-2 · HP 88
  - C07.F1.a1 "Stomp": from ranks 1-2 → 1 merc in rank 1: 9.3 Physical; Stun ×1 turn (60% to land) [cooldown 3]
  - C07.F1.a2 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C07.F1.a3 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 8 Physical each
  - C07.F1.a4 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 17.3 Physical
- **C07.F2** · Striker 1★: reaches the back mercs in ranks 2-4 · stands in rank 3 · HP 21
  - C07.F2.a1 "Blight Cloud": from ranks 3-4 → every merc: 2.3 Physical each; light Poison 0.5/turn ×3 rounds (60% to land) [cooldown 2]
  - C07.F2.a2 "Slowing Shot": from ranks 3-4 → 1 merc in ranks 2-4: 5.5 Physical; Slowed ×2 rounds (60% to land)
  - C07.F2.a3 "Numbing Sting": from ranks 1-3 → 1 merc in ranks 1-2: 4.5 Physical; Slowed ×2 rounds (60% to land)
  - C07.F2.a4 "Aimed Shot": from ranks 3-4 → 1 merc in ranks 2-4: 9.1 Physical
- **C07.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~161 HP · rule: at 66% and 33% HP it changes phase: its negative statuses end and it rages (deals 20%, then 35% more); from phase 2 it also sweeps (5 to every merc in ranks 1-3)
  - C07.B.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 10.7 Physical
  - C07.B.a2 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 5 Physical each
  - C07.B.a3 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]

### C08 · Beasts, level 7 · premise: giant marsh insects nesting in a peat bog
Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs
- **C08.F1** · Bruiser 1★: heavy single hits from the front, a two-foe cleave · stands in rank 1 · HP 35
  - C08.F1.a1 "Swarm Bite": from ranks 1-3 → 1 merc in ranks 1-3: 5.2 Physical; light Bleed 1.1/turn ×3 rounds (60% to land)
  - C08.F1.a2 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 8.6 Physical
- **C08.F2** · Bruiser 2★: heavy single hits from the front, a two-foe cleave · stands in rank 2 · HP 39
  - C08.F2.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 7.9 Physical
  - C08.F2.a2 "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2: 5.4 Physical each
  - C08.F2.a3 "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 8.4 [cooldown 1]
  - C08.F2.a4 "Bone Shield": from ranks 1-2 → itself: 6.8 shield [cooldown 2]
- **C08.F3** · Skirmisher 1★: fast and fragile; bleeds, steps · stands in rank 3 · HP 21
  - C08.F3.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 6.2 Physical
  - C08.F3.a2 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 5.4 Physical; steps 1 rank forward or back
  - C08.F3.a3 "Swarm Bite": from ranks 1-3 → 1 merc in ranks 1-3: 4.6 Physical; light Bleed 1/turn ×3 rounds (60% to land)
- **C08.F4** · Striker 1★: reaches the back mercs in ranks 2-4 · stands in rank 4 · HP 23
  - C08.F4.a1 "Volley": from ranks 3-4 → every merc in ranks 2-4: 3.8 Physical each
  - C08.F4.a2 "Spit Venom": from ranks 2-4 → 1 merc at any rank: 4.7 Physical; Poison 1.7/turn ×3 rounds (60% to land)
  - C08.F4.a3 "Ricochet Shot": from ranks 3-4 → 1 merc in ranks 3-4, bouncing to a neighbour: 7.9 Physical (5.3 to the neighbour)
- **C08.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~176 HP · rule: stands in ranks 3-4 behind two crew; each living crew member adds 1 load per round; at 4 load it fires a shown Big Shot on every merc (14.2 each); every 3 rounds it calls fresh crew while fewer than 2 remain
  - C08.B.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 3.4 Physical; Blinded ×2 flips (60% to land)
  - C08.B.a2 "Blight Cloud": from ranks 3-4 → every merc: 2.1 Physical each; light Poison 0.5/turn ×3 rounds (60% to land) [cooldown 2]
  - C08.B.a3 "Spit Venom": from ranks 2-4 → 1 merc at any rank: 4.3 Physical; Poison 1.5/turn ×3 rounds (60% to land)
  - adds to name: its crew (Fodder, HP 23: from any rank → 1 merc in ranks 1-2: 4.1 Physical)

### C09 · Cult, level 8 · premise: a choir singing to something beneath the salt mine
Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress
- **C09.F1** · Payoff 3★: cashes in the Mark: a big hit on a Marked merc · stands in rank 1 · HP 37 · mods: Mender (each round heals the most hurt other foe 15% of its 1★ HP)
  - C09.F1.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 9.3 Physical; +80% vs a Marked target
  - C09.F1.a2 "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3: 6.5 Physical
- **C09.F2** · Marker 2★: Marks a merc, light hits: the setup · stands in rank 2 · HP 29
  - C09.F2.a1 "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: 6.2 Physical; steps forward 1 rank
  - C09.F2.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark ×2 rounds (60% to land)
  - C09.F2.a3 "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3: 3.7 Physical; Bleed 1.3/turn ×3 rounds (60% to land)
- **C09.F3** · Summoner 2★: calls weak Fodder into the fight · stands in rank 3 · HP 32
  - C09.F3.a1 "Hex Bolt": from ranks 2-4 → 1 merc at any rank: 2.5 Chaos
  - C09.F3.a2 "Call Fodder": from ranks 2-4 → itself: calls a Fodder (HP 16) if there is room [cooldown 3]
- **C09.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~195 HP · rule: every 3 rounds it unleashes a blow on every merc (13.4 each), shown in advance with a countdown; stunning it while the blow is shown interrupts it
  - C09.B.a1 "Heavy Strike": from ranks 1-2 → 1 merc in rank 1: 9.8 Physical
  - C09.B.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 5.4 Physical each
  - C09.B.a3 "Armor-Breaking Strike": from ranks 1-2 → 1 merc in ranks 1-2: 7.2 Physical; Sundered ×2 rounds (60% to land)

### C10 · Constructs, level 9 · premise: stone guardians waking in a mountain tomb
Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1
- **C10.F1** · Brute 2★: size 2: big slow hits, a slam on the front · stands in ranks 1-2 · HP 120
  - C10.F1.a1 "Stomp": from ranks 1-2 → 1 merc in rank 1: 10.4 Physical; Stun ×1 turn (60% to land) [cooldown 3]
  - C10.F1.a2 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 19.4 Physical
- **C10.F2** · Striker 2★: reaches the back mercs in ranks 2-4 · stands in rank 3 · HP 32
  - C10.F2.a1 "Ricochet Shot": from ranks 3-4 → 1 merc in ranks 3-4, bouncing to a neighbour: 9.8 Physical (6.5 to the neighbour)
  - C10.F2.a2 "Back-Rank Shot": from ranks 3-4 → 1 merc in ranks 3-4: 15.2 Physical
- **C10.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~217 HP · rule: calls a minion each round there is room; its minions crumble when it dies
  - C10.B.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 12 Physical
  - C10.B.a2 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 5.6 Physical each
  - C10.B.a3 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C10.B.a4 "Raise Minions": from any rank → itself: calls a Fodder (HP 18) if there is room [cooldown 1]
  - adds to name: its minions (Fodder, HP 18: from any rank → 1 merc in ranks 1-2: 4.4 Physical)

### C11 · Bandits, level 10 · premise: army deserters taxing caravans at a mountain pass
Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs)
- **C11.F1** · Skirmisher 2★: fast and fragile; bleeds, steps · stands in rank 1 · HP 30
  - C11.F1.a1 "Three-Foe Throw": from ranks 1-3 → every merc in ranks 1-3: 3.5 Physical each
  - C11.F1.a2 "Throw and Fall Back": from ranks 1-2 → 1 merc in ranks 1-3: 9.9 Physical; steps back 1 rank
- **C11.F2** · Skirmisher 1★: fast and fragile; bleeds, steps · stands in rank 2 · HP 27
  - C11.F2.a1 "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: 9.5 Physical; steps 1 rank forward or back
  - C11.F2.a2 "Deep Bleeding Cut": from ranks 1-2 → 1 merc in ranks 1-2: 4.3 Physical; strong Bleed 2.4/turn ×3 rounds (60% to land)
  - C11.F2.a3 "Throw and Fall Back": from ranks 1-2 → 1 merc in ranks 1-3: 8.6 Physical; steps back 1 rank
  - C11.F2.a4 "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: 8.6 Physical; steps forward 1 rank
- **C11.F3** · Healer 2★: heals or buffs allies · stands in rank 3 · HP 34
  - C11.F3.a1 "Smite": from any rank → 1 merc at any rank: 2.6 Physical
  - C11.F3.a2 "Heal Ally": from any rank → any ally (or itself): heals 11.2 [cooldown 1]
- **C11.F4** · Striker 2★: reaches the back mercs in ranks 2-4 · stands in rank 4 · HP 34
  - C11.F4.a1 "Volley": from ranks 3-4 → every merc in ranks 2-4: 4.9 Physical each
  - C11.F4.a2 "Slowing Shot": from ranks 3-4 → 1 merc in ranks 2-4: 7.3 Physical; Slowed ×2 rounds (60% to land)
  - C11.F4.a3 "Aimed Shot": from ranks 3-4 → 1 merc in ranks 2-4: 12.1 Physical
- **C11.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~234 HP · rule: from round 2 it can seize a merc (one at a time): that merc is out of the fight (can't act or be hurt) until the squad deals 20% of the boss's HP, 3 rounds pass, or the boss falls
  - C11.B.a1 "Heavy Strike": from ranks 1-2 → 1 merc in rank 1: 10.5 Physical
  - C11.B.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 5.8 Physical each
  - C11.B.a3 "Armor-Breaking Strike": from ranks 1-2 → 1 merc in ranks 1-2: 7.7 Physical; Sundered ×2 rounds (60% to land)
  - C11.B.a4 "Seize": from ranks 1-2 → 1 merc at any rank: 4.8 Physical [cooldown 4]

### C12 · Undead, level 10 · premise: a frozen keep where a dead king's honour guard still drills
Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%
- **C12.F1** · Brute 2★: size 2: big slow hits, a slam on the front · stands in ranks 1-2 · HP 129
  - C12.F1.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 20.1 Physical
  - C12.F1.a2 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C12.F1.a3 "Stomp": from ranks 1-2 → 1 merc in rank 1: 10.8 Physical; Stun ×1 turn (60% to land) [cooldown 3]
  - C12.F1.a4 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 9.3 Physical each
- **C12.F2** · Fodder 2★: weak filler · stands in rank 3 · HP 21
  - C12.F2.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 5.3 Physical
  - C12.F2.a2 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 4.6 Physical; steps 1 rank forward or back
  - C12.F2.a3 "Swarm Bite": from ranks 1-3 → 1 merc in ranks 1-3: 4 Physical; light Bleed 0.8/turn ×3 rounds (60% to land)
- **C12.F3** · Fodder 3★: weak filler · stands in rank 4 · HP 22 · mods: Steadfast (Stun resist +30%; a landed Stun becomes Slowed half the time)
  - C12.F3.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 5.3 Physical
  - C12.F3.a2 "Skitter Strike": from ranks 1-3 → 1 merc in ranks 1-2: 4.6 Physical; steps 1 rank forward or back
- **C12.B** · BOSS · size 2 (fills 2 ranks), acts twice per round, both actions shown in advance, ~234 HP · rule: calls a minion each round there is room; its minions crumble when it dies
  - C12.B.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 12.5 Physical
  - C12.B.a2 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 5.8 Physical each
  - C12.B.a3 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C12.B.a4 "Raise Minions": from any rank → itself: calls a Fodder (HP 19) if there is room [cooldown 1]
  - adds to name: its minions (Fodder, HP 19: from any rank → 1 merc in ranks 1-2: 4.6 Physical)
