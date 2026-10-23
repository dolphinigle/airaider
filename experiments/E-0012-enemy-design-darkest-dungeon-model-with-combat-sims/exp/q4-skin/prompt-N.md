# Enemy naming task (arm N)

You are writing enemies for a turn-based squad combat game in the style of Darkest Dungeon. The game engine has already built every enemy below: its job (role), star, mods, where it stands, its HP and its abilities with exact numbers. **Your job is the skin: a name for the group, and for each foe a name, a look and a name for each of its abilities. You never change a number, an effect, a role, a star or a mod.** The player sees your names next to the engine's effects in combat, so every name must match its effect.

There are 12 quest contexts. Each has a premise (one line), an enemy family, a level and one regular enemy pack (the foes listed front to back). Write for all 12.

## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front).
- Everyone acts once per round. Mercs flip coins to set their damage; enemies deal fixed numbers, so the enemy sheet is what the player reads to plan.
- An ability has: **from** = the ranks the enemy must stand in to use it; **target** = which mercs it can reach; **effect**. "cooldown N" = it then waits N rounds. A merc has about 30-45 HP.
- Damage types: Physical, Fire, Frost, Lightning, Chaos (Chaos = poison, rot, corruption). A **star** (1★-5★) is an enemy's rank of toughness; 3★ and up carry **mods** (one extra trait each). A Brute fills 2 ranks.
- Statuses: **Riposte** strikes back when hit; **Burn** as Bleed (Fire); **Poison** as Bleed (Chaos); **Bleed** takes the shown damage at the start of each of its turns, ignores defense; **Weakened** deals 25% less; **Chilled** speed −2, deals 10% less; **Shocked** the next hit on it deals 30% more; **Guarded** its guard takes the single-target hits meant for it; **Blinded** a merc's coins land heads less often; an enemy deals 25% less; **Slowed** speed −3; **Exposed** takes 20% more; **Mark** a tag some attacks hunt (they deal more to a Marked merc); **Stun** loses its next turn (then can't be stunned for 2 rounds). "(60% to land)" = the chance it sticks.

## What the game does with your fields
- **groupName** (1-4 words): the title of the encounter ("You meet: …").
- **foe name**: shown on the foe's card and in the combat log every time it acts.
- **look**: one line shown when the player inspects the foe.
- **ability name**: shown with the ability's effect line whenever the foe uses it, and on the foe's card. The engine's working name ("base") is a placeholder: replace it.

How to read a sheet line: `C01.F1.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 4 Physical each` = ability id, the engine's working name, where the foe must stand, whom it reaches, what it does. Every enemy also has a weak fallback swing (not listed, no name needed).

## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a curse, a poison. One to three words.
- **A word for a damage type, status or area goes only on an ability that has it.** "Frost", "Burning", "Venom", "Sweep" or "Stunning" in a name promises that effect; an ability without it gets a word for how it hits instead (slash, bite, shot, slam).
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with a strike, a brace and a guard-an-ally card: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".

## Output
Write ONE JSON file to `experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/q4-skin/out-N.json` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe id and every ability id appears exactly once):
```json
{ "arm": "N",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "name": "…" } ] } ] } ] }
```
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
### C01 · Bandits, level 1 · premise: smugglers holding a flooded lighthouse
A room fight, 4 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C01.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 15
  - C01.F1.a1 "Strike and Riposte": from rank 1 → 1 merc in rank 1: 7.5 Physical; it gains Riposte 3.7 ×1 charge
  - C01.F1.a2 "Cleave": from ranks 1-2 → every merc in ranks 1-2: 5.2 Physical each
  - C01.F1.a3 "Swing Through on Kill": from ranks 1-2 → 1 merc in ranks 1-2: 8.9 Physical; on a kill: the hit carries to the next merc in reach
- **C01.F2** · Skirmisher 2★ (fast and fragile, front or middle) · stands in rank 2 · HP 9
  - C01.F2.a1 "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3: 7.7 Physical; Bleed 2.7/turn ×3 rounds (60% to land)
  - C01.F2.a2 "Strike the Bleeding": from ranks 1-2 → 1 merc in ranks 1-2: 7.4 Physical; +50% vs a Bleeding target
- **C01.F3** · Skirmisher 3★ (fast and fragile, front or middle) · stands in rank 3 · HP 9 · mods: Riposting (strikes back at the first hit each round (25% of a 1★ hit))
  - C01.F3.a1 "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3: 7.7 Physical; Bleed 2.7/turn ×3 rounds (60% to land)
  - C01.F3.a2 "Throw": from ranks 1-3 → 1 merc in ranks 1-3: 6.9 Physical
- **C01.F4** · Striker 1★ (shoots the back mercs from ranks 3-4) · stands in rank 4 · HP 10
  - C01.F4.a1 "Close Shot": from ranks 2-4 → 1 merc in ranks 1-2: 8.2 Physical
  - C01.F4.a2 "Back-Rank Shot": from ranks 3-4 → 1 merc in ranks 3-4: 10.7 Physical
  - C01.F4.a3 "Bleeding Shot": from ranks 3-4 → 1 merc in ranks 2-4: 5.7 Physical; Bleed 2/turn ×3 rounds (60% to land)

### C02 · Undead, level 1 · premise: drowned sailors climbing out of a sunken chapel crypt
A hallway fight, 3 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C02.F1** · Guard 1★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 21
  - C02.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 4.5 Physical
  - C02.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
- **C02.F2** · Horror 1★ (stress attacks) · stands in rank 2 · HP 10
  - C02.F2.a1 "Haunting Touch": from ranks 1-2 → 1 merc in ranks 1-2: 3.7 Physical; +4 stress
  - C02.F2.a2 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 1.5 Physical; Blinded ×2 flips (60% to land)
- **C02.F3** · Healer 2★ (heals its allies from the back) · stands in rank 3 · HP 11
  - C02.F3.a1 "Death Knell": from ranks 2-4 → 1 merc at any rank: 3.4 Physical; +4 stress
  - C02.F3.a2 "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 3.7 [cooldown 1]

### C03 · Beasts, level 2 · premise: a wolf pack denning in a burned-out mill
A room fight, 2 foes front to back. Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs.
- **C03.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 16
  - C03.F1.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 8 Physical
  - C03.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
  - C03.F1.a3 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 8 Physical
- **C03.F2** · Brute 2★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 45
  - C03.F2.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 12.9 Physical
  - C03.F2.a2 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]

### C04 · Cult, level 3 · premise: candle-cultists who seized a village granary
A hallway fight, 3 foes front to back. Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress.
- **C04.F1** · Payoff 3★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 1 · HP 20 · mods: Volatile (on death, a Fire burst of half a 1★ hit on its killer (or the front merc))
  - C04.F1.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 8.9 Physical; +80% vs a Marked target
  - C04.F1.a2 "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3: 6.3 Physical
- **C04.F2** · Marker 1★ (Marks a merc (the setup), light hits) · stands in rank 2 · HP 14
  - C04.F2.a1 "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3: 5.2 Physical; Bleed 1.8/turn ×3 rounds (60% to land)
  - C04.F2.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
- **C04.F3** · Horror 1★ (stress attacks) · stands in rank 3 · HP 14
  - C04.F3.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 4.3 Physical; Blinded ×2 flips (60% to land)
  - C04.F3.a2 "Wail": from ranks 3-4 → every merc: +4 stress each [cooldown 2]

### C05 · Constructs, level 4 · premise: clockwork sentries guarding a dead alchemist's vault
A room fight, 2 foes front to back. Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1.
- **C05.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 25
  - C05.F1.a1 "Nibble": from any rank → 1 merc in ranks 1-2: 9.3 Physical
  - C05.F1.a2 "Bone Bash": from rank 1 → 1 merc in rank 1: 5.6 Physical; Stun ×1 turn (60% to land) [cooldown 3]
- **C05.F2** · Brute 2★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 69
  - C05.F2.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 14.9 Physical
  - C05.F2.a2 "Bellow": from ranks 1-2 → every merc: +4 stress each; Slowed ×2 rounds (60% to land) [cooldown 3]
  - C05.F2.a3 "Sweep": from ranks 1-2 → every merc in ranks 1-2: 8.9 Physical each

### C06 · Bandits, level 5 · premise: toll-takers fortifying a ruined bridge fort
A hallway fight, 3 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C06.F1** · Skirmisher 2★ (fast and fragile, front or middle) · stands in rank 1 · HP 16
  - C06.F1.a1 "Poison Throw": from ranks 1-3 → 1 merc in ranks 1-3: 10.2 Physical; Poison 3.6/turn ×3 rounds (60% to land)
  - C06.F1.a2 "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: 11.3 Physical; steps 1 rank forward or back
- **C06.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 24
  - C06.F2.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 8.9 Physical; +80% vs a Marked target
  - C06.F2.a2 "Execute Outright": from ranks 1-2 → 1 merc in ranks 1-2: 4.3 Physical; finishes a target under 20% HP
- **C06.F3** · Marker 2★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 21
  - C06.F3.a1 "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: 6.8 Physical; steps forward 1 rank
  - C06.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)

### C07 · Undead, level 6 · premise: a plague pit beneath a city hospital
A room fight, 2 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C07.F1** · Guard 4★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 54 · mods: Charging (every 3rd round a shown Charged Blow (big single hit: capped at half a merc, never crits); a landed stun interrupts it); Warded (+25 defense vs Fire, Frost, Lightning, Chaos)
  - C07.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 7.3 Physical
  - C07.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
- **C07.F2** · Brute 1★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 81
  - C07.F2.a1 "Slam": from ranks 1-2 → 1 merc in ranks 1-2: 14.8 Physical
  - C07.F2.a2 "Stomp": from ranks 1-2 → 1 merc in rank 1: 10.4 Physical; Stun ×1 turn (60% to land) [cooldown 3]

### C08 · Beasts, level 7 · premise: giant marsh insects nesting in a peat bog
A hallway fight, 3 foes front to back. Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs.
- **C08.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 35
  - C08.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 11.2 Physical
  - C08.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
- **C08.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 29
  - C08.F2.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 10.1 Physical; +80% vs a Marked target
  - C08.F2.a2 "Claw": from ranks 1-2 → 1 merc in ranks 1-2: 12.1 Physical
  - C08.F2.a3 "Weakening Howl": from ranks 1-3 → every merc: Weakened ×2 rounds (60% to land) [cooldown 3]
- **C08.F3** · Marker 2★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 26
  - C08.F3.a1 "Pounce": from ranks 2-3 → 1 merc in ranks 1-2: 7.7 Physical; steps forward 1 rank
  - C08.F3.a2 "Mark Prey": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
  - C08.F3.a3 "Pounce on the Marked Prey": from ranks 2-3 → a Marked merc at any rank: 8.5 Physical; steps forward 1 rank

### C09 · Cult, level 8 · premise: a choir singing to something beneath the salt mine
A room fight, 3 foes front to back. Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress.
- **C09.F1** · Payoff 2★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 1 · HP 36
  - C09.F1.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 12.4 Physical; +80% vs a Marked target
  - C09.F1.a2 "Finishing Blow": from ranks 1-2 → 1 merc in ranks 1-2: 7.4 Physical; up to +150% the more HP the target has lost
- **C09.F2** · Payoff 3★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 37 · mods: Vampiric (heals 50% of the damage it deals (at its 1★ hit size))
  - C09.F2.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 12.4 Physical; +80% vs a Marked target
  - C09.F2.a2 "Two-Foe Finishing Blow": from ranks 1-2 → every merc in ranks 1-2: 5.9 Physical each; up to +150% the more HP the target has lost
- **C09.F3** · Marker 3★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 30 · mods: Enraged (under 50% HP: deals 30% more, +2 speed)
  - C09.F3.a1 "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: 8.2 Physical; steps forward 1 rank
  - C09.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
  - C09.F3.a3 "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: 9.1 Physical; steps 1 rank forward or back

### C10 · Constructs, level 9 · premise: stone guardians waking in a mountain tomb
A hallway fight, 3 foes front to back. Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1.
- **C10.F1** · Guard 1★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 58
  - C10.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 7.6 Physical
  - C10.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
  - C10.F1.a3 "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2: 4.2 Physical each
- **C10.F2** · Guard 2★ (protects its allies (guards, taunts, shields)) · stands in rank 2 · HP 64
  - C10.F2.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 8.7 Physical
  - C10.F2.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
  - C10.F2.a3 "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2: 4.8 Physical each
- **C10.F3** · Caster 1★ (debuffs and light magic from the back) · stands in rank 3 · HP 29
  - C10.F3.a1 "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank: 8.8 Physical; Blinded ×2 flips (60% to land)
  - C10.F3.a2 "Numbing Sting": from ranks 1-3 → 1 merc in ranks 1-2: 4.4 Physical; Slowed ×2 rounds (60% to land)
  - C10.F3.a3 "Dread Whisper": from ranks 2-4 → 1 merc at any rank: 1.8 Physical; +8 stress

### C11 · Bandits, level 10 · premise: army deserters taxing caravans at a mountain pass
A hallway fight, 3 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C11.F1** · Bruiser 2★ (heavy single hits from the front) · stands in rank 1 · HP 51
  - C11.F1.a1 "Strike and Riposte": from rank 1 → 1 merc in rank 1: 15.3 Physical; it gains Riposte 7.7 ×1 charge
  - C11.F1.a2 "Rank-Adapting Strike": from ranks 1-3 → 1 merc in ranks 1-2: 14.7 Physical; from rank 1: it gains 0.4 shield; from rank 2: 100% power; from rank 3: steps forward 1 rank
- **C11.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 39
  - C11.F2.a1 "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: 12 Physical; +80% vs a Marked target
  - C11.F2.a2 "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3: 8.4 Physical
- **C11.F3** · Marker 1★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 31
  - C11.F3.a1 "Throw": from ranks 1-3 → 1 merc in ranks 1-3: 8 Physical
  - C11.F3.a2 "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
  - C11.F3.a3 "Stunning Flash": from ranks 1-3 → 1 merc in ranks 1-3: Stun ×1 turn (60% to land) [1× per fight]

### C12 · Undead, level 10 · premise: a frozen keep where a dead king's honour guard still drills
A room fight, 3 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C12.F1** · Guard 3★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 72 · mods: Hasted (+3 speed)
  - C12.F1.a1 "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2: 9.2 Physical
  - C12.F1.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
- **C12.F2** · Guard 2★ (protects its allies (guards, taunts, shields)) · stands in rank 2 · HP 69
  - C12.F2.a1 "Death Knell": from ranks 2-4 → 1 merc at any rank: 9.2 Physical; +4 stress
  - C12.F2.a2 "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
  - C12.F2.a3 "Bone Shield": from ranks 1-2 → itself: 9 shield [cooldown 2]
- **C12.F3** · Summoner 2★ (calls weak minions into the fight) · stands in rank 3 · HP 39
  - C12.F3.a1 "Hex Bolt": from ranks 2-4 → 1 merc at any rank: 6.1 Chaos
  - C12.F3.a2 "Call Fodder": from ranks 2-4 → itself: calls a Fodder (HP 19) if there is room [cooldown 3]
