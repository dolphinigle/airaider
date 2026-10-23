# Enemy flavor and naming task (arm C)

You are writing enemies for a turn-based squad combat game in the style of Darkest Dungeon. The game engine has already built every enemy below: its job (role), star, mods, where it stands, its HP and its abilities with exact numbers. **Your job is the flavor and the skin.** Each ability comes with a short menu of **flavors**: the same ability with a different damage type and side effect, all of equal strength (the engine has sized every number). **You pick one flavor per ability to fit the premise and the creature, then name everything.** You never change a number, a role, a star, a mod, where a foe stands or which abilities it has.

There are 12 quest contexts. Each has a premise (one line), an enemy family, a level and one regular enemy pack (the foes listed front to back). Write for all 12.

## How a fight works (read once)
- Two lines face each other: the player's squad of 4 **mercs** (ranks 1-4, rank 1 in front) and the **enemies** (ranks 1-4, rank 1 in front).
- Everyone acts once per round. Mercs flip coins to set their damage; enemies deal fixed numbers, so the enemy sheet is what the player reads to plan.
- An ability has: **from** = the ranks the enemy must stand in to use it; **target** = which mercs it can reach; **effect**. "cooldown N" = it then waits N rounds. A merc has about 30-45 HP.
- Damage types: Physical, Fire, Frost, Lightning, Chaos (Chaos = poison, rot, corruption). A **star** (1★-5★) is an enemy's rank of toughness; 3★ and up carry **mods** (one extra trait each). A Brute fills 2 ranks.
- Statuses: **Riposte** strikes back when hit; **Burn** as Bleed (Fire); **Poison** as Bleed (Chaos); **Bleed** takes the shown damage at the start of each of its turns, ignores defense; **Weakened** deals 25% less; **Chilled** speed −2, deals 10% less; **Shocked** the next hit on it deals 30% more; **Guarded** its guard takes the single-target hits meant for it; **Blinded** a merc's coins land heads less often; an enemy deals 25% less; **Slowed** speed −3; **Exposed** takes 20% more; **Mark** a tag some attacks hunt (they deal more to a Marked merc); **Stun** loses its next turn (then can't be stunned for 2 rounds). "(60% to land)" = the chance it sticks.

## What the game does with your fields
- **pick** (per ability): the flavor the game will use in combat. It sets the ability's damage type (which mercs resist it) and its side effect (Bleed, Burn, Poison, Chilled, Shocked, Weakened …). The engine keeps every number as listed in the option you pick.
- **groupName** (1-4 words): the title of the encounter ("You meet: …").
- **foe name**: shown on the foe's card and in the combat log every time it acts.
- **look**: one line shown when the player inspects the foe.
- **ability name**: shown with the effect of the flavor you picked whenever the foe uses it. The engine's working name ("base") is a placeholder: replace it.

## How to read a sheet
Each ability line: id, the slot (**main** = the foe's everyday attack; **secondary** = its other abilities), the engine's working name, then the part every option shares (where the foe stands → whom it reaches, and any shared effect), then the options:
`C01.F1.a1 main "Slash": from ranks 1-2 → 1 merc in ranks 1-2`
`    [0] 6 Physical · [1] 4 Physical; Bleed 1.4/turn ×3 rounds (60% to land) · [2] 5.3 Frost; Chilled ×2 rounds (60% to land)`
Here option 1 is a bleeding slash and option 2 a freezing one; each trades some upfront damage for its side effect, so all three are worth the same. Write the option number as `pick`.
Some abilities only heal, guard, buff, mark or summon: their effect is fixed, and the menu offers three **flavor tags** (e.g. grim · iron · storm) that change nothing in play. Pick the tag that fits, and let it steer the name.

## How to pick
- **Fit the premise and the creature first.** Fire for a burned mill or candle-cultists, Frost for a frozen keep, Chaos+Poison for plague and venom, Physical+Bleed for blades and claws, Lightning for storms and sparks, plain Physical for clubs, stones and fists.
- **Each foe reads as one creature.** Its abilities share one material or element unless the premise gives it two (a fire-priest may burn and curse; a stone guardian strikes Physical).
- **Different foes in a pack may differ**, so the pack shows its jobs: the shooter's poisoned bolts, the brute's plain slam.
- Then name each ability from the flavor you picked.

## How to name
- **Names say what the thing does, in the premise's world.** A player reading only the name should guess the effect: a front-rank heavy hit, a back-row shot, a heal, a curse, a poison. One to three words.
- **A word for a damage type, status or area goes only on an ability that has it.** "Frost", "Burning", "Venom", "Sweep" or "Stunning" in a name promises that effect; an ability without it gets a word for how it hits instead (slash, bite, shot, slam).
- **One group.** All foes of a quest share the premise's material and motif, so the pack reads as one band or brood, and each foe's name shows its job (the healer reads as a healer, the shooter as a shooter). Two foes in one pack never share a name.
- **Look:** one line, at most 15 words, of what the player sees, hinting at its job and its abilities.
- Voice sample (a different premise: river pirates on a toll barge). A Guard with a strike, a brace and a guard-an-ally card: name "Barge Shieldman", look "a broad oarsman behind a door-sized hatch cover, chain wrapped round one fist", abilities "Hatch Shove", "Dig In", "Cover the Captain".

## Output
Write ONE JSON file to `experiments/E-0012-enemy-design-darkest-dungeon-model-with-combat-sims/exp/q4-skin/out-C.json` with all 12 contexts, in this shape (ids exactly as in the sheets; every foe id and every ability id appears exactly once; `pick` is the option number you chose, as a number):
```json
{ "arm": "C",
  "contexts": [
    { "id": "C01", "groupName": "…",
      "foes": [ { "id": "C01.F1", "name": "…", "look": "…", "abilities": [ { "id": "C01.F1.a1", "pick": 1, "name": "…" } ] } ] } ] }
```
Plain JSON only (no comments, no trailing commas).

## The 12 sheets
### C01 · Bandits, level 1 · premise: smugglers holding a flooded lighthouse
A room fight, 4 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C01.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 15
  - C01.F1.a1 main "Strike and Riposte": from rank 1 → 1 merc in rank 1: it gains Riposte 3.7 ×1 charge
    [0] 7.5 Physical · [1] 5 Fire; Burn 1.7/turn ×3 rounds (60% to land) · [2] 5 Chaos; Poison 1.7/turn ×3 rounds (60% to land)
  - C01.F1.a2 secondary "Cleave": from ranks 1-2 → every merc in ranks 1-2
    [0] 5.2 Physical each · [1] 3.5 Chaos each; Poison 1.2/turn ×3 rounds (60% to land) · [2] 3.5 Physical each; Bleed 1.2/turn ×3 rounds (60% to land)
  - C01.F1.a3 secondary "Swing Through on Kill": from ranks 1-2 → 1 merc in ranks 1-2: on a kill: the hit carries to the next merc in reach
    [0] 8.9 Physical · [1] 7.6 Chaos; Weakened ×2 rounds (60% to land) · [2] 8 Frost; Chilled ×2 rounds (60% to land)
- **C01.F2** · Skirmisher 2★ (fast and fragile, front or middle) · stands in rank 2 · HP 9
  - C01.F2.a1 main "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 7.7 Physical; Bleed 2.7/turn ×3 rounds (60% to land) · [1] 7.7 Chaos; Poison 2.7/turn ×3 rounds (60% to land) · [2] 10.4 Lightning; Shocked ×1 hit (60% to land)
  - C01.F2.a2 secondary "Strike the Bleeding": from ranks 1-2 → 1 merc in ranks 1-2: +50% vs a Bleeding target
    [0] 7.4 Physical · [1] 6.2 Lightning; Shocked ×1 hit (60% to land) · [2] 6.5 Frost; Chilled ×2 rounds (60% to land)
- **C01.F3** · Skirmisher 3★ (fast and fragile, front or middle) · stands in rank 3 · HP 9 · mods: Riposting (strikes back at the first hit each round (25% of a 1★ hit))
  - C01.F3.a1 main "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 7.7 Physical; Bleed 2.7/turn ×3 rounds (60% to land) · [1] 10.7 Frost; Chilled ×2 rounds (60% to land) · [2] 10.4 Lightning; Shocked ×1 hit (60% to land)
  - C01.F3.a2 secondary "Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 6.9 Physical · [1] 6 Frost; Chilled ×2 rounds (60% to land) · [2] 4.6 Physical; Bleed 1.6/turn ×3 rounds (60% to land)
- **C01.F4** · Striker 1★ (shoots the back mercs from ranks 3-4) · stands in rank 4 · HP 10
  - C01.F4.a1 main "Close Shot": from ranks 2-4 → 1 merc in ranks 1-2
    [0] 8.2 Physical · [1] 7 Lightning; Shocked ×1 hit (60% to land) · [2] 5.4 Fire; Burn 1.9/turn ×3 rounds (60% to land)
  - C01.F4.a2 secondary "Back-Rank Shot": from ranks 3-4 → 1 merc in ranks 3-4
    [0] 10.7 Physical · [1] 7.1 Physical; Bleed 2.5/turn ×3 rounds (60% to land) · [2] 9.4 Lightning; Shocked ×1 hit (60% to land)
  - C01.F4.a3 secondary "Bleeding Shot": from ranks 3-4 → 1 merc in ranks 2-4
    [0] 5.7 Physical; Bleed 2/turn ×3 rounds (60% to land) · [1] 5.7 Fire; Burn 2/turn ×3 rounds (60% to land) · [2] 7.2 Chaos; Weakened ×2 rounds (60% to land)

### C02 · Undead, level 1 · premise: drowned sailors climbing out of a sunken chapel crypt
A hallway fight, 3 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C02.F1** · Guard 1★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 21
  - C02.F1.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 4.5 Physical · [1] 3 Physical; Bleed 1/turn ×3 rounds (60% to land) · [2] 3.8 Lightning; Shocked ×1 hit (60% to land)
  - C02.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] storm · [1] iron · [2] grim
- **C02.F2** · Horror 1★ (stress attacks) · stands in rank 2 · HP 10
  - C02.F2.a1 main "Haunting Touch": from ranks 1-2 → 1 merc in ranks 1-2: +4 stress
    [0] 3.7 Physical · [1] 2.5 Physical; Bleed 0.9/turn ×3 rounds (60% to land) · [2] 3.3 Frost; Chilled ×2 rounds (60% to land)
  - C02.F2.a2 secondary "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank
    [0] 1.5 Physical; Blinded ×2 flips (60% to land) · [1] 1.5 Lightning; Shocked ×1 hit (60% to land) · [2] 1.4 Fire; Burn 0.5/turn ×3 rounds (60% to land)
- **C02.F3** · Healer 2★ (heals its allies from the back) · stands in rank 3 · HP 11
  - C02.F3.a1 main "Death Knell": from ranks 2-4 → 1 merc at any rank: +4 stress
    [0] 3.4 Physical · [1] 2.3 Chaos; Poison 0.8/turn ×3 rounds (60% to land) · [2] 2.3 Physical; Bleed 0.8/turn ×3 rounds (60% to land)
  - C02.F3.a2 secondary "Unholy Mend": from ranks 2-4 → any ally (or itself): heals 3.7 [cooldown 1]
    flavor tags (change nothing in play): [0] arcane · [1] iron · [2] shadow

### C03 · Beasts, level 2 · premise: a wolf pack denning in a burned-out mill
A room fight, 2 foes front to back. Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs.
- **C03.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 16
  - C03.F1.a1 main "Nibble": from any rank → 1 merc in ranks 1-2
    [0] 8 Physical · [1] 5.3 Chaos; Poison 1.9/turn ×3 rounds (60% to land) · [2] 5.3 Fire; Burn 1.9/turn ×3 rounds (60% to land)
  - C03.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] rotten · [1] holy · [2] arcane
  - C03.F1.a3 secondary "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 8 Physical · [1] 7.1 Frost; Chilled ×2 rounds (60% to land) · [2] 5.3 Chaos; Poison 1.9/turn ×3 rounds (60% to land)
- **C03.F2** · Brute 2★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 45
  - C03.F2.a1 main "Slam": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 12.9 Physical · [1] 8.6 Chaos; Poison 3/turn ×3 rounds (60% to land) · [2] 8.6 Fire; Burn 3/turn ×3 rounds (60% to land)
  - C03.F2.a2 secondary "Bellow": from ranks 1-2 → every merc: +4 stress each [cooldown 3]
    [0] Slowed ×2 rounds (60% to land) · [1] Blinded ×2 flips (36% to land) · [2] Exposed ×2 rounds (30% to land)

### C04 · Cult, level 3 · premise: candle-cultists who seized a village granary
A hallway fight, 3 foes front to back. Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress.
- **C04.F1** · Payoff 3★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 1 · HP 20 · mods: Volatile (on death, a Fire burst of half a 1★ hit on its killer (or the front merc))
  - C04.F1.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 8.9 Physical · [1] 7.3 Chaos; Weakened ×2 rounds (60% to land) · [2] 5.9 Physical; Bleed 2.1/turn ×3 rounds (60% to land)
  - C04.F1.a2 secondary "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3
    [0] 6.3 Physical · [1] 4.7 Chaos; Weakened ×2 rounds (60% to land) · [2] 4.2 Chaos; Poison 1.5/turn ×3 rounds (60% to land)
- **C04.F2** · Marker 1★ (Marks a merc (the setup), light hits) · stands in rank 2 · HP 14
  - C04.F2.a1 main "Bleeding Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 5.2 Physical; Bleed 1.8/turn ×3 rounds (60% to land) · [1] 5.2 Chaos; Poison 1.8/turn ×3 rounds (60% to land) · [2] 7.8 Physical
  - C04.F2.a2 secondary "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
    flavor tags (change nothing in play): [0] grim · [1] wild · [2] shadow
- **C04.F3** · Horror 1★ (stress attacks) · stands in rank 3 · HP 14
  - C04.F3.a1 main "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank
    [0] 4.3 Physical; Blinded ×2 flips (60% to land) · [1] 3.3 Fire; Burn 1.2/turn ×3 rounds (60% to land) · [2] 3.3 Physical; Bleed 1.2/turn ×3 rounds (60% to land)
  - C04.F3.a2 secondary "Wail": from ranks 3-4 → every merc: +4 stress each [cooldown 2]
    flavor tags (change nothing in play): [0] holy · [1] arcane · [2] grim

### C05 · Constructs, level 4 · premise: clockwork sentries guarding a dead alchemist's vault
A room fight, 2 foes front to back. Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1.
- **C05.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 25
  - C05.F1.a1 main "Nibble": from any rank → 1 merc in ranks 1-2
    [0] 9.3 Physical · [1] 7.9 Lightning; Shocked ×1 hit (60% to land) · [2] 6.2 Chaos; Poison 2.2/turn ×3 rounds (60% to land)
  - C05.F1.a2 secondary "Bone Bash": from rank 1 → 1 merc in rank 1: Stun ×1 turn (60% to land) [cooldown 3]
    [0] 5.6 Physical · [1] 4.2 Lightning; Shocked ×1 hit (60% to land) · [2] 3.7 Physical; Bleed 1.3/turn ×3 rounds (60% to land)
- **C05.F2** · Brute 2★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 69
  - C05.F2.a1 main "Slam": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 14.9 Physical · [1] 9.9 Fire; Burn 3.5/turn ×3 rounds (60% to land) · [2] 13.1 Frost; Chilled ×2 rounds (60% to land)
  - C05.F2.a2 secondary "Bellow": from ranks 1-2 → every merc: +4 stress each [cooldown 3]
    [0] Slowed ×2 rounds (60% to land) · [1] Weakened ×2 rounds (30% to land) · [2] Chilled ×2 rounds (45% to land)
  - C05.F2.a3 secondary "Sweep": from ranks 1-2 → every merc in ranks 1-2
    [0] 8.9 Physical each · [1] 5.9 Chaos each; Poison 2.1/turn ×3 rounds (60% to land) · [2] 7.2 Frost each; Chilled ×2 rounds (60% to land)

### C06 · Bandits, level 5 · premise: toll-takers fortifying a ruined bridge fort
A hallway fight, 3 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C06.F1** · Skirmisher 2★ (fast and fragile, front or middle) · stands in rank 1 · HP 16
  - C06.F1.a1 main "Poison Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 10.2 Physical; Poison 3.6/turn ×3 rounds (60% to land) · [1] 10.2 Physical; Bleed 3.6/turn ×3 rounds (60% to land) · [2] 14.2 Frost; Chilled ×2 rounds (60% to land)
  - C06.F1.a2 secondary "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: steps 1 rank forward or back
    [0] 11.3 Physical · [1] 7.5 Chaos; Poison 2.6/turn ×3 rounds (60% to land) · [2] 7.5 Fire; Burn 2.6/turn ×3 rounds (60% to land)
- **C06.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 24
  - C06.F2.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 8.9 Physical · [1] 5.9 Chaos; Poison 2.1/turn ×3 rounds (60% to land) · [2] 7.3 Chaos; Weakened ×2 rounds (60% to land)
  - C06.F2.a2 secondary "Execute Outright": from ranks 1-2 → 1 merc in ranks 1-2: finishes a target under 20% HP
    [0] 4.3 Physical · [1] 2.8 Chaos; Poison 1/turn ×3 rounds (60% to land) · [2] 3.2 Frost; Chilled ×2 rounds (60% to land)
- **C06.F3** · Marker 2★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 21
  - C06.F3.a1 main "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: steps forward 1 rank
    [0] 6.8 Physical · [1] 4.5 Fire; Burn 1.6/turn ×3 rounds (60% to land) · [2] 5.8 Lightning; Shocked ×1 hit (60% to land)
  - C06.F3.a2 secondary "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
    flavor tags (change nothing in play): [0] grim · [1] wild · [2] shadow

### C07 · Undead, level 6 · premise: a plague pit beneath a city hospital
A room fight, 2 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C07.F1** · Guard 4★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 54 · mods: Charging (every 3rd round a shown Charged Blow (big single hit: capped at half a merc, never crits); a landed stun interrupts it); Warded (+25 defense vs Fire, Frost, Lightning, Chaos)
  - C07.F1.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 7.3 Physical · [1] 4.8 Fire; Burn 1.7/turn ×3 rounds (60% to land) · [2] 6 Chaos; Weakened ×2 rounds (60% to land)
  - C07.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] holy · [1] shadow · [2] storm
- **C07.F2** · Brute 1★ (size 2 (fills 2 ranks): big slow hits) · stands in ranks 2-3 · HP 81
  - C07.F2.a1 main "Slam": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 14.8 Physical · [1] 12.1 Chaos; Weakened ×2 rounds (60% to land) · [2] 9.8 Chaos; Poison 3.4/turn ×3 rounds (60% to land)
  - C07.F2.a2 secondary "Stomp": from ranks 1-2 → 1 merc in rank 1: Stun ×1 turn (60% to land) [cooldown 3]
    [0] 10.4 Physical · [1] 8.6 Frost; Chilled ×2 rounds (60% to land) · [2] 6.9 Fire; Burn 2.4/turn ×3 rounds (60% to land)

### C08 · Beasts, level 7 · premise: giant marsh insects nesting in a peat bog
A hallway fight, 3 foes front to back. Family traits (every foe here): takes 20% more from Fire, speed +1; twist: Blood frenzy: 25% more damage vs Bleeding mercs.
- **C08.F1** · Bruiser 1★ (heavy single hits from the front) · stands in rank 1 · HP 35
  - C08.F1.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 11.2 Physical · [1] 7.5 Physical; Bleed 2.6/turn ×3 rounds (60% to land) · [2] 7.5 Fire; Burn 2.6/turn ×3 rounds (60% to land)
  - C08.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] grim · [1] holy · [2] iron
- **C08.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 29
  - C08.F2.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 10.1 Physical · [1] 8.3 Chaos; Weakened ×2 rounds (60% to land) · [2] 6.7 Chaos; Poison 2.4/turn ×3 rounds (60% to land)
  - C08.F2.a2 secondary "Claw": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 12.1 Physical · [1] 10.3 Chaos; Weakened ×2 rounds (60% to land) · [2] 10.9 Frost; Chilled ×2 rounds (60% to land)
  - C08.F2.a3 secondary "Weakening Howl": from ranks 1-3 → every merc [cooldown 3]
    [0] Weakened ×2 rounds (60% to land) · [1] Exposed ×2 rounds (60% to land) · [2] Blinded ×2 flips (72% to land)
- **C08.F3** · Marker 2★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 26
  - C08.F3.a1 main "Pounce": from ranks 2-3 → 1 merc in ranks 1-2: steps forward 1 rank
    [0] 7.7 Physical · [1] 6.4 Chaos; Weakened ×2 rounds (60% to land) · [2] 5.2 Fire; Burn 1.8/turn ×3 rounds (60% to land)
  - C08.F3.a2 secondary "Mark Prey": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
    flavor tags (change nothing in play): [0] grim · [1] wild · [2] shadow
  - C08.F3.a3 secondary "Pounce on the Marked Prey": from ranks 2-3 → a Marked merc at any rank: steps forward 1 rank
    [0] 8.5 Physical · [1] 5.7 Chaos; Poison 2/turn ×3 rounds (60% to land) · [2] 7.4 Lightning; Shocked ×1 hit (60% to land)

### C09 · Cult, level 8 · premise: a choir singing to something beneath the salt mine
A room fight, 3 foes front to back. Family traits (every foe here): 20% Chaos defense, takes 15% more from Physical; twist: Whispers: its hits add 2 stress.
- **C09.F1** · Payoff 2★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 1 · HP 36
  - C09.F1.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 12.4 Physical · [1] 8.2 Physical; Bleed 2.9/turn ×3 rounds (60% to land) · [2] 8.2 Fire; Burn 2.9/turn ×3 rounds (60% to land)
  - C09.F1.a2 secondary "Finishing Blow": from ranks 1-2 → 1 merc in ranks 1-2: up to +150% the more HP the target has lost
    [0] 7.4 Physical · [1] 4.9 Fire; Burn 1.7/turn ×3 rounds (60% to land) · [2] 4.9 Chaos; Poison 1.7/turn ×3 rounds (60% to land)
- **C09.F2** · Payoff 3★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 37 · mods: Vampiric (heals 50% of the damage it deals (at its 1★ hit size))
  - C09.F2.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 12.4 Physical · [1] 8.2 Fire; Burn 2.9/turn ×3 rounds (60% to land) · [2] 8.2 Chaos; Poison 2.9/turn ×3 rounds (60% to land)
  - C09.F2.a2 secondary "Two-Foe Finishing Blow": from ranks 1-2 → every merc in ranks 1-2: up to +150% the more HP the target has lost
    [0] 5.9 Physical each · [1] 3.9 Physical each; Bleed 1.4/turn ×3 rounds (60% to land) · [2] 3.7 Chaos each; Weakened ×2 rounds (60% to land)
- **C09.F3** · Marker 3★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 30 · mods: Enraged (under 50% HP: deals 30% more, +2 speed)
  - C09.F3.a1 main "Throw and Step In": from ranks 2-3 → 1 merc in ranks 1-3: steps forward 1 rank
    [0] 8.2 Physical · [1] 6.8 Chaos; Weakened ×2 rounds (60% to land) · [2] 5.5 Fire; Burn 1.9/turn ×3 rounds (60% to land)
  - C09.F3.a2 secondary "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
    flavor tags (change nothing in play): [0] grim · [1] wild · [2] shadow
  - C09.F3.a3 secondary "Deep Throw and Step": from ranks 1-3 → 1 merc in ranks 2-4: steps 1 rank forward or back
    [0] 9.1 Physical · [1] 8.1 Frost; Chilled ×2 rounds (60% to land) · [2] 6 Chaos; Poison 2.1/turn ×3 rounds (60% to land)

### C10 · Constructs, level 9 · premise: stone guardians waking in a mountain tomb
A hallway fight, 3 foes front to back. Family traits (every foe here): 30% Physical defense, takes 25% more from Lightning, resists Bleed 50%, resists Poison 75%, speed -1; twist: Plodding: speed −1.
- **C10.F1** · Guard 1★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 58
  - C10.F1.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 7.6 Physical · [1] 5 Chaos; Poison 1.8/turn ×3 rounds (60% to land) · [2] 5 Fire; Burn 1.8/turn ×3 rounds (60% to land)
  - C10.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] rotten · [1] arcane · [2] storm
  - C10.F1.a3 secondary "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2
    [0] 4.2 Physical each · [1] 2.8 Physical each; Bleed 1/turn ×3 rounds (60% to land) · [2] 2.8 Fire each; Burn 1/turn ×3 rounds (60% to land)
- **C10.F2** · Guard 2★ (protects its allies (guards, taunts, shields)) · stands in rank 2 · HP 64
  - C10.F2.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 8.7 Physical · [1] 5.8 Chaos; Poison 2/turn ×3 rounds (60% to land) · [2] 7.7 Frost; Chilled ×2 rounds (60% to land)
  - C10.F2.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] iron · [1] storm · [2] grim
  - C10.F2.a3 secondary "Rattling Sweep": from ranks 1-2 → every merc in ranks 1-2
    [0] 4.8 Physical each · [1] 3.2 Chaos each; Poison 1.1/turn ×3 rounds (60% to land) · [2] 3.2 Physical each; Bleed 1.1/turn ×3 rounds (60% to land)
- **C10.F3** · Caster 1★ (debuffs and light magic from the back) · stands in rank 3 · HP 29
  - C10.F3.a1 main "Gaze of Doubt": from ranks 2-4 → 1 merc at any rank
    [0] 8.8 Physical; Blinded ×2 flips (60% to land) · [1] 8.8 Lightning; Shocked ×1 hit (60% to land) · [2] 8.6 Chaos; Weakened ×2 rounds (60% to land)
  - C10.F3.a2 secondary "Numbing Sting": from ranks 1-3 → 1 merc in ranks 1-2
    [0] 4.4 Physical; Slowed ×2 rounds (60% to land) · [1] 5.2 Physical · [2] 3.6 Chaos; Weakened ×2 rounds (60% to land)
  - C10.F3.a3 secondary "Dread Whisper": from ranks 2-4 → 1 merc at any rank: +8 stress
    [0] 1.8 Physical · [1] 1.8 Fire · [2] 1.8 Frost

### C11 · Bandits, level 10 · premise: army deserters taxing caravans at a mountain pass
A hallway fight, 3 foes front to back. Family traits (every foe here): 10% Physical defense; twist: none (Mark/payoff pairs).
- **C11.F1** · Bruiser 2★ (heavy single hits from the front) · stands in rank 1 · HP 51
  - C11.F1.a1 main "Strike and Riposte": from rank 1 → 1 merc in rank 1: it gains Riposte 7.7 ×1 charge
    [0] 15.3 Physical · [1] 13.5 Frost; Chilled ×2 rounds (60% to land) · [2] 10.2 Physical; Bleed 3.6/turn ×3 rounds (60% to land)
  - C11.F1.a2 secondary "Rank-Adapting Strike": from ranks 1-3 → 1 merc in ranks 1-2: from rank 1: it gains 0.4 shield; from rank 2: 100% power; from rank 3: steps forward 1 rank
    [0] 14.7 Physical · [1] 12 Chaos; Weakened ×2 rounds (60% to land) · [2] 12.9 Frost; Chilled ×2 rounds (60% to land)
- **C11.F2** · Payoff 1★ (cashes in the Mark: a big hit on a Marked merc) · stands in rank 2 · HP 39
  - C11.F2.a1 main "Prey Strike": from ranks 1-3 → 1 merc in ranks 1-3: +80% vs a Marked target
    [0] 12 Physical · [1] 8 Physical; Bleed 2.8/turn ×3 rounds (60% to land) · [2] 8 Chaos; Poison 2.8/turn ×3 rounds (60% to land)
  - C11.F2.a2 secondary "Strike the Weakest": from ranks 1-3 → the lowest-HP merc in ranks 1-3
    [0] 8.4 Physical · [1] 6.6 Lightning; Shocked ×1 hit (60% to land) · [2] 7 Frost; Chilled ×2 rounds (60% to land)
- **C11.F3** · Marker 1★ (Marks a merc (the setup), light hits) · stands in rank 3 · HP 31
  - C11.F3.a1 main "Throw": from ranks 1-3 → 1 merc in ranks 1-3
    [0] 8 Physical · [1] 6.6 Chaos; Weakened ×2 rounds (60% to land) · [2] 6.8 Lightning; Shocked ×1 hit (60% to land)
  - C11.F3.a2 secondary "Mark Target": from ranks 1-3 → 1 merc at any rank: Mark: Exposed ×2 rounds (60% to land)
    flavor tags (change nothing in play): [0] grim · [1] wild · [2] shadow
  - C11.F3.a3 secondary "Stunning Flash": from ranks 1-3 → 1 merc in ranks 1-3: Stun ×1 turn (60% to land) [1× per fight]
    flavor tags (change nothing in play): [0] wild · [1] rotten · [2] holy

### C12 · Undead, level 10 · premise: a frozen keep where a dead king's honour guard still drills
A room fight, 3 foes front to back. Family traits (every foe here): takes 25% more from Fire, resists Bleed 75%, resists Poison 75%; twist: Unfeeling: Stun resist +25%.
- **C12.F1** · Guard 3★ (protects its allies (guards, taunts, shields)) · stands in rank 1 · HP 72 · mods: Hasted (+3 speed)
  - C12.F1.a1 main "Grave Slash": from ranks 1-2 → 1 merc in ranks 1-2
    [0] 9.2 Physical · [1] 6.1 Physical; Bleed 2.1/turn ×3 rounds (60% to land) · [2] 7.8 Lightning; Shocked ×1 hit (60% to land)
  - C12.F1.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] holy · [1] shadow · [2] grim
- **C12.F2** · Guard 2★ (protects its allies (guards, taunts, shields)) · stands in rank 2 · HP 69
  - C12.F2.a1 main "Death Knell": from ranks 2-4 → 1 merc at any rank: +4 stress
    [0] 9.2 Physical · [1] 7.8 Lightning; Shocked ×1 hit (60% to land) · [2] 7.6 Chaos; Weakened ×2 rounds (60% to land)
  - C12.F2.a2 secondary "Guard the Fallen": from ranks 1-2 → another ally: Guarded ×2 rounds
    flavor tags (change nothing in play): [0] holy · [1] iron · [2] storm
  - C12.F2.a3 secondary "Bone Shield": from ranks 1-2 → itself: 9 shield [cooldown 2]
    flavor tags (change nothing in play): [0] grim · [1] storm · [2] rotten
- **C12.F3** · Summoner 2★ (calls weak minions into the fight) · stands in rank 3 · HP 39
  - C12.F3.a1 main "Hex Bolt": from ranks 2-4 → 1 merc at any rank
    [0] 6.1 Chaos · [1] 5.2 Lightning; Shocked ×1 hit (60% to land) · [2] 4.1 Fire; Burn 1.4/turn ×3 rounds (60% to land)
  - C12.F3.a2 secondary "Call Fodder": from ranks 2-4 → itself: calls a Fodder (HP 19) if there is room [cooldown 3]
    flavor tags (change nothing in play): [0] arcane · [1] iron · [2] shadow
