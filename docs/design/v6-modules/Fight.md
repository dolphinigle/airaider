# Fight

One battle between a squad of up to three and up to three foes.

Uses: Core, Units, Items.

**Sources:** v5 `engine/fight/sim.ts`, `index.ts`, `foes.ts`, `edge.ts`, `steps.ts`, `abilities.ts`; numbers in `params.ts` `P.fight`, `P.foes`, `P.items`; [combat.md](../combat.md), [damage-types.md](../damage-types.md), [enemy-types.md](../enemy-types.md), [v6-build.md](../v6-build.md) section 5; [v6-rules.md](../v6-rules.md). "(n)" is a point of D-1103, "R99" a rule of [balance.md](../balance.md). *(Claude's)* marks what I settled for the builder. **Built** (`v6/packages/simulation/Fight`). 600 fights thrown at random and fought by v5's own code go the same way in ours, to the tenth of a second and the hit point (`V5FightsTests`; `tools/content/v5/fights.mts`).

## 1. In one sentence

Fighters and foes go in, a whole battle is worked out at once, and a record of every blow comes out; nobody steers it while it runs.

## 2. Owns

**Nothing in the state.** A fight's foes stand on the quest's room (Quests), a unit's HP between two fights on the walk (Quests), wounds with Units.

What goes in and out is plain data (`Battles/Bout.cs`, `Battles/Blows.cs`):

- **`Fighter`,** one of ours: class, HP and max HP, the hit at 100%, damage a second, cooldown, chance of a critical hit, move, mods, element; how much of an effect they bring about (less than all without a skill for fighting); the battle item, and whether it is used up already; and the **factors** Quests hands in, each with its reason (friend, rival, squad leader, the odd quest's answer).
- **`Foe`,** kept by Quests from the day the card is dealt: class, rank (normal, elite, boss), move, mods, starred mods with their stars, max HP, hit, cooldown, what it takes of a hit (Resistant), how poisonous it is, which of those drawn it is, which name it has.
- **`Bout`:** the squad front to back, the foes, their kind, the difficulty, the quest's level, the mods on every foe (counter and elite), and Quests' factor on the foes' HP. The luck comes beside it (rule 40).
- **`BattleRecord`,** out: won, wiped out or stalled; the length; the list of blows; how each of ours came out: HP, down or not, item used up, damage dealt and taken, healed with what they blocked for others. It is a fact, so the state keeps none of it beyond what Quests writes down. **It carries every number a screen or a sound needs** (part 5), so nobody works out a share, a threshold or a last blow a second time.

## 3. Commands

None. The player picks squad, order and items before; that belongs to Quests.

## 4. Calls

| Call | Does | Asked by |
|---|---|---|
| `FighterOf(unit, item)` | Builds one fighter from Units and Items, with all their HP. It looks at no `Duty` and no picked squad, so it serves a squad that is only being tried | Quests, Views |
| `DealFoes(dice, plan)`; the `FightPlan`: kind, difficulty, level, how many go, which fight of how many, with an elite or not, the quest's own chance | A fight's foes, by rules 26 to 34 | Quests, when it deals a card |
| `Fight(bout, luck)` → `BattleRecord` | The battle with all its blows | Quests |
| `TryFight(bout, luck)` | The same without the list of blows: for the success chance with `Luck.Average` | Quests |
| `ExpectedBonus(difficulty, level)` | What an ordinary squad has more than its skill by then | Fight, Quests |
| `SignsOf(unit, kind, mods, pack)`, `AnswerTo(mod, pack)` | The signs "good against" and "bad against" on a card, each with its reason; which item of the pack answers a mod | Views |

*(Claude's)* **The making of foes belongs here,** not in Quests: it needs every number a battle needs, and must change with them.

## 5. Facts

Fight itself tells nothing to the game: it returns the record, and Quests tells `FightEnded` with the record in it. Inside the record, in order:

| Blow | With |
|---|---|
| `Began` | the `Bout` itself, so who everybody is and what they bring; HP and max HP of each |
| `Acted` | who, ability, its element, critical or not. **For each one struck, the first struck first:** damage, HP before and after, weak or resisted, how much a block took off, whether it was the kill, **its force** (rule 42). What else it did (rules 11 to 20): on whom, how much, for how long |
| `Healed`, `Shielded` | who, by whom or by which item, how much, HP after |
| `Ticked` | burning and poison, all of one second together: who, by whom most, how much, HP after; the kill, if it was one (Regenerating is a `Healed` without a "by") |
| `StruckBack` | Spikes, Thorns, Mirrored: who, whom, how much, HP after |
| `Fell`, `Rose`, `StoodUp` | who, by whose blow or which poison (Undying; Smelling salts) |
| `ModBroken` | an item of the squad takes the foes' mod away or down: whose item, which mod, on which foes (`midquest-12`). It comes right after `Began`, for the three skins too |
| `BombThrown` | whose, damage to each, HP after |
| `ClockStarted` | foes begin to hit harder |

Each has its time in milliseconds. **What an act leads to is told after it,** in order: a block, a heal, a fall. **Playback needs nothing else;** Skip battle jumps to how it came out (3507).

- **What is not in it, because the pictures know it:** which way a swing goes (the mark in the attacker's picture; 3954, [particles.md](../particles.md) "Which way a swing goes"), where a blow leaves and lands on the figure, the words for weapon, body and voice ([sound.md](../sound.md) "Fights"). They hang on the look, not on the fight.
- **Which clip of several is heard,** and whether a merc cries out this time, is the player's machine's own chance, never the game's dice *(Claude's)*.
- **No body sound on a merc or thrall** (3947): the record says who is struck; the screen knows which side they are on.
- *(Claude's)* Test fights and the average fight (rule 40) write no list of blows, only how it ended.

The moments v5 picks out for the player (a sweep, a save, a last blow, somebody on the brink) are read off the record by the screens. No rule hangs on them.

**Hears:** nothing.

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| `Damage` (whom: unit) | rule 3 | none | relic Damage; Tall +5%, Short −5% (`P.fight.traits`); Whetstone +15% |
| `ImprovisedDamage` (whom: unit): what somebody without a fighting skill deals of a fighter's damage | ⅔ | none | relic Prodigy fighter: +10% of it a star, so at 5★ all of it |
| `Cooldown` (whom: unit) | rule 4 | none | Tall +5% |
| `Crit` (whom: unit) | 5% (`P.fight.critChance`) | 0 to 100% | Sharp-eyed +5%, Keen +10% |

Max HP is a `Stat` of Units, `Hp` (50 a WP, Constitution +1% a point from 10); a Padded jack adds 15% to it for the quest.

*(Claude's)* **Multiplied in one after another, not summed as a `Stat`:** ability and mods, front or back place, no fighting skill, and what Quests hands in (the odd quest's answer, friend, rival, squad leader). v5 multiplies all of them, and the balance rests on it. Relic Damage and Tall also multiply each other in v5: with +20% and +5% v5 has ×1.26, a `Stat` ×1.25. Small enough to let go; said here so nobody hunts for it.

## 7. Worked out

| Value | How |
|---|---|
| `FighterOf` a unit | rules 1 to 6; the unit's page shows damage a second, cooldown and hit from it |
| `Edge` | rule 32: for squad size, foes and fights, how the last fight ends for both at once; kept |
| what blow by blow wastes, by a foe's cooldown | rule 32; kept |

## 8. In the week

No step of its own. Quests runs it inside its walk (`RoomPlayed`). **Dice:** purpose `fight`, subject the quest, the room and the fighter or foe. Two throws only: the first moment of each foe, and a critical hit for each act of whoever has a chance of one. For the success chance Quests hands in test dice instead. Subject and count make the dice, so one more act of Ann's never changes Bera's luck.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Abilities, 29 | id, name, whom it reaches (front; front and next; two; all), speed (slow, normal, quick), share of the hit, second share, what else it does, whom it may belong to | v5 `data/foes.json` `abilities` with `FOE_RULES` in `fight/abilities.ts` |
| Classes of foes, 20 (`FoeClass`; "archetype" in the older pages) | name, class, how well it stands in each place, how much of its budget is HP, its abilities | [enemy-classes.json](../enemy-classes.json) `classes` |
| Our classes' abilities | class, abilities | `data/foes.json` `mercPools` |
| Ability mods | name, on which abilities, for foes too or not, what it does with its size | `P.foes.abilityMods`, `modFits` in `abilities.ts` |
| Starred foe mods, 5 | Tough, Resistant, Strong, Fast, Poisonous | `P.foes.starCurve` |
| Counter mods, 12 | name, what it does with its size, which item answers it | `P.fight.counter`, `P.foes.length`; Enemy Mods page |
| Elite mods, 4 | name, its size, its size when answered | `P.items.elite` |
| Enemy kinds, 36 | name, resists, weak to, people or not, how it leans to each archetype, raider or not | [enemy-types.md](../enemy-types.md) (resist, weak); leans in [enemy-classes.json](../enemy-classes.json) `kinds` |
| Foe names | by kind; a boss has a whole name on one of 22 words, or a first half and a word that fits its sex *(Claude's)* | v5's lists; Fae in E-0654 `names/fae.json` |
| Damage types, 6 | Physical, Fire, Frost, Lightning, Dark, Spirit | |

**Abilities, ability mods and damage types are rows of Units' content,** as Units deals everybody's attack and stands below; Fight reads them and adds the parts they are made of *(Claude's)*. The other tables are Fight's.

**No name of content in code:** what an ability or mod does is a list of parts with sizes ("knocks back, 10% of the user's cooldown"). The code knows about a dozen such parts, and no ability.

## 10. Rules and tests

**Our fighter**

1. **WP of a level** = 1 + 0.5 × (level − 1). (`P.roster.wpBase`, `wpPerLevel`) *Test:* Lv 1: 1. Lv 11: 6.
2. **Which skill they fight with:** their fighting skill; without one, their main other skill, at a third less for everything they do: hits, heals, blocks and the size of every other effect. (3334; v5 half) *Test:* Lv 1 with a fighting skill hits for 10; without one, 10 × 2/3 = 6.67.
3. **Damage a second** = 5 × WP of that skill's level × bonuses. (`P.fight.wpDps`) *Test:* Lv 11: 30.
4. **Cooldown:** 2 seconds; slow abilities × 2, quick ones × 0.5; then Quick × 0.917, Heavy × 1.5, Tall × 1.05. (`P.foes.cooldown`, `slowCd`, `quickCd`) *Test:* an ordinary Attack with Quick: 1,834 ms.
5. **Hit** = damage a second × the move's cooldown (before Quick, Heavy and Tall: these three only change how often), × 1.1 Potent, × 1.68 Heavy, × 1.1 with a mod that changes the element; at least 1. *Test:* Lv 11, Attack: 30 × 2 = 60.
6. **The type** of the hit: the element mod's; else a Magic unit's own element, Spirit for a Spirit unit, Physical for the rest. (damage-types.md)

**The run of time**

7. **A battle jumps from moment to moment** (v6-build section 5). Time is whole milliseconds. Everybody has a ready time; they act at the first tenth of a second at or after it. The next moment is the earliest of: somebody living is ready, the next bomb, a whole second while somebody bleeds or burns, the 240 s end. At least 100 ms after the last moment. *(Claude's)* No waiting list: with six fighters, looking at each one again is simplest and never wrong after a push back.
8. **Order inside one moment:** what Regenerating healed since the last moment, then burning (ours, then theirs), then our fighters front to back, then the bomb, then the foes front to back. The battle ends the instant one side is all down. (`sim.ts`) *Test:* both would fall at 7.4 s: ours acts first and wins.
9. **The first act** comes after two thirds of a cooldown for ours, and at chance between 0 and two thirds of it for a foe. (`P.fight.opening`) After acting, ours is ready one cooldown after the moment it acted; a foe one cooldown after its last ready time. *Test:* cooldown 2 s: ready at 1,333 ms, acts at 1.4, 3.4, 5.4, 7.4 s.
10. **A whole small battle.** Lv 1, Melee, alone: 50 HP, hit 10, +10% at the front = 11. Foe: 40 HP, hit 6 every 2 s, first at 1.0 s, no luck. Foe's HP: 29, 18, 7, down at 7.4 s. Ours is hit at 1, 3, 5, 7 s: 26 HP left.

**Hitting**

11. **Whom:** always from the front: the first who stands; with Cleave also the next at a smaller share; with Double the first two; with Area all. (Foe Archetypes) *Test:* Cleave 85 and 40: hit 100 gives 85 and 40; with one foe left only 85.
12. **Place** among those still standing: Melee +10%, 0, −10% at the first, second, third place; Ranged −10%, 0, +10%. (1035, 1042; `P.fight.place`) *Test:* when the front falls, the second becomes the first, from its next act on.
13. **Weak ×2, resists × 0.5.** (746; `typeWeak`, `typeResist`) *Test:* Frost, hit 60, on Elven Woods soldiers: 30; Fire: 120. Physical on the Fae: 120.
14. **A critical hit** does double. (`P.fight.critMult`) It is thrown once an act, for all it hits. Ours have 5% and more; a foe only the 10% of the mod Keen.
15. **Execute and Berserk:** more by 0.9 × the share of HP the target (or the user itself) has lost. The mods Executioner and Berserking: 0.22. *Test:* Execute 77 on a foe at half HP: 77 × 1.45 = 111.65.
16. **Burning and poison:** the ability's second share, paid in three equal parts at the next three whole seconds. The mod Poisonous adds its share of what the blow did the same way. (`dotSeconds`) *Test:* hit 60, 44.4%: 26.64, so 8.88 three times. *Two poisons in one second are paid one after the other: the one that takes the last HP has felled them, and whoever rises by Undying feels the rest. What the second did is told once, by whoever did the most of it (Claude's).*
17. **Push back:** the target is ready later, by 10% of the user's cooldown. **Weak:** hits 15% less. **Mark:** takes 10% more. Both last one cooldown of the user, in real time. The mods Stunning and Weakening do the same to the front one, Weakening for three quarters of a cooldown.
18. **For one's own side:** Block takes 20% of the user's damage in one cooldown off the next hit (Wall 40%); Brace makes the next hit 10% smaller; Heal the most hurt; Ward shields the front; Rally brings the others' next act nearer by 10% of the cooldown; Inspire gives all others, Empower the front one, +15% damage for one cooldown of the user. **A Spirit fighter is never helped by another; they help themselves.** (D-0556) Sizes: `data/foes.json`.
19. **Spikes:** the first blow the user takes, wherever they stand, after its own act is given back at 35% of its hit.
20. **Nobody dodges.** (108) **A foe that is killed still hurts who strikes it** by Thorns and Mirrored; Spikes only if it lives. A block put on top of a friend's stays the friend's, for "healed". (as v5)

**The clock**

21. **From 30 s on (40 s with a boss) foes hit 9% harder each second.** (`clockAt`, `clockBoss`, `clockRate`) *Test:* at 40 s in an ordinary fight: × 1.9.
22. **At 240 s the battle is lost.** (`hardStop`)

**Counter mods and elite mods** (R99, Enemy Mods page; `P.fight.counter`, `P.items`)

23. **A counter mod sits on every foe of a hard or nightmare quest.** The battle item that answers it works for the whole squad.

| Counter mod | Does | Its item |
|---|---|---|
| Regenerating | each foe heals by itself, all the time, the damage a second of an average one of the squad | charm: mod gone, squad +25% damage |
| Vampiric | (1 + the bonus expected at that level) ÷ 3 of the damage foes do heals their most hurt | coating: the same |
| Thorns | each Melee or Ranged hit costs the hitter 0.75 × that foe's hit | coating: the same |
| Mirrored | the same for Magic and Spirit hits | charm: the same |
| Ethereal | Melee and Ranged hits do half; bombs all | coating: the same |
| Ambush | our clock runs at half speed for the first 10 s, 20 s with a boss | charm: the same |
| Fire-, Frost-, Storm-touched | foes' damage × 1.5 | ward scroll: × 8/15 of it, so × 0.8 |
| Iron-, Hex-, Radiant-skinned | foes take two thirds | bomb (Physical, Spirit, Dark): the first throw, at 0 s, breaks every skin; then every 2 s each foe takes 6.25% of what the squad does in 2 s, doubled by its broken skin |

*Test, Ambush:* cooldown 2 s: own clock 1,333 ms is reached at 2,667 ms, so the first act is at 2.7 s; the next at own clock 3,350 ms = 6.7 s.

24. **An elite mod sits on every foe of a nightmare quest,** besides the counter mod.

| Elite mod | Does | Answered |
|---|---|---|
| Undying | each foe rises once with all its HP | with 35% |
| Ironclad | our damage halved | ÷ 1.35 |
| Frenzied | twice as fast | 1.35 times |
| Herculean | twice as hard | 1.35 times |

The item that answers also gives the squad × 1.8225 damage. (`t4Gain`) Only its class may carry an item of tier 3 or 4.

25. **Items against a mod or an element and the elite items work for the whole squad,** even when the one carrying them is down. **The others serve their carrier alone,** draught and salts once a quest: the **Healing draught** heals 30% the first time its carrier is under half HP; **Smelling salts** set them up at 10% instead of falling, with no wound. (`P.items`)

**Making the foes** (R93 to R101; `fight/foes.ts`)

26. **1 to 3 foes, each number equally likely.** (310)
27. **The leader** (elite or boss) stands where its archetype is strongest; the other places are filled by how well an archetype stands there times how the kind leans to it: rare 1, medium 1.5, common 2 (4060). A class the kind leaves out has 0: it is never dealt, as leader neither. *Test:* 10,000 lines of each kind hold its 16 classes and no other.
28. **Ability** by chance from the archetype's list; number of ability mods by the table for 1★ (normal), 2★ (elite), 3★ (boss) (`P.fight.modOdds`); each from the seven a foe may have, none twice. (141)
29. **Starred mods:** an elite one (in an easy quest always Tough), a boss Tough and in hard and nightmare one more. Stars: easy 1; medium 1 to 1½; hard 2½ to 3½; nightmare 3½ to 4½. Size = 1.2 + 1.8 × ((★ − 1) ÷ 4)². *Test:* 3★: 1.65.
30. **The fight's budget** = squad size × what an ordinary merc of that level does in a second (with the relic, mods and items they should have by then, `P.foes.eLevels`) × the length: 10 s, an easy leader 12, a boss 20 × the quest's own chance (0.95 to 1.05; the reward moves with it). Easy: × 0.8 to 1 on top.
31. **Shared among the foes** by version (1, 1.5, 2), mods and a chance of 0.9 to 1.1; each turns its share into HP and damage after its archetype.
32. **How hard they hit:** so that ordinary fights cost 15% of the squad's HP and the last one would just be the end of an ordinary squad, less 15% (`edgeMargin`). Worked out by a walk through "who falls when" (`edge.ts`), with the first acts and wasted overkill taken off (`steps.ts`).
33. *Test, by hand:* easy, Lv 1, one of ours, one foe: Balanced Fighter, elite, Tough 1★, Potent, all chances in the middle, easy factor 0.9. An ordinary squad has half a mod by then, so 5% more: 5.25 × 12 × 0.9 = 56.7. HP 54.6 (what the squad's late first act costs, 0.4 s, comes off), hit 6.77 every 2 s. *Test against v5:* the foes of 600 fights as v5's own code made them; ours have the same HP, hits and times, to a thousandth (`V5FoesTests`; `tools/content/v5/foes.mts`). *Test of the point of it:* an ordinary squad wins 300 usual fights and loses 11 to 19% of its HP on average.
34. **The foes are dealt with the card and never change after.** A condition of +25% raises their HP only, so the fight lasts longer and hurts more by the same share (R117). *Test:* 54.6 HP becomes 68.25; the hit stays. **Which of those drawn it is** is dealt with it: of a sex the player wants to see (where a class has only the other, that one), and no two alike in one fight *(Claude's)*.

**What "no decimals" and "jumping" change, and how each rule stays the same** *(all Claude's)*

35. The table:

| v5 | v6 | Why it is the same |
|---|---|---|
| Looks at every tenth of a second, most of them empty | Goes straight to the next moment (rule 7) | Acts still fall on the same tenths, so order, ties and lengths are the same. v5 already skips quiet stretches like this when nobody regenerates (`quietUntil`) |
| Ready times in decimals of a second | Whole milliseconds | A ready time is only ever compared with a tenth. 1,834 ms and 1.834 s fall on the same one |
| Regenerating heals a tenth's worth ten times a second; the only thing that forced v5 to look at every tenth | At each moment: rate × time passed, at most up to full HP; what is left over from the division is kept for the next time | Between two moments nobody is hit, so one big heal equals many small ones. *Test:* rate 5 a second, 1.4 s passed: +7. The record shows one number, not fourteen |
| Ambush: a second clock that runs at half speed | The own clock is worked back to real time: before 10 s real = 2 × own; after it, own + 5 s | The same line in both directions. *Test:* rule 23 |
| The growing clock, Weak, Mark, Strength: looked at each tenth | Read from the time when somebody acts | They matter only then |
| HP and hits: hits decimals, HP rounded for the screen | Hundredths; shares in hundred-thousandths. All factors of one hit are multiplied, divided once, rounded once | Different in the last place at most, which [v6-build.md](../v6-build.md) section 3 allows. *Test:* 6.67 × 1.1 = 7.337 → 7.34 |
| Rounds HP to whole numbers between fights | Keeps the hundredths; screens round (3744) | Up to half a HP a fight. The tests of a whole quest use v6's own numbers |

36. **A rallied ally whose turn has passed** in this moment acts one tenth later, as in v5.
37. **Whole tenths stay on purpose.** Without them the foes' numbers (rule 32) would need new sums, since they count the wasted part of each tenth.
38. **Test of the whole:** the same fight with every tenth looked at and with jumps gives the same record, for 600 fights over all moves, mods and items (only what a foe regenerates is told in smaller bits). This is Fight's most important test.
39. **Same in, same out:** the same bout and dice give the same record on every computer.

**The success chance** (what Fight gives to it; the rest in [Quests.md](Quests.md) part 10, "The success chance")

40. **Luck is taken in one of two ways:** *thrown*, or *average*: every hit is worth its average (hit × (1 + critical chance)), and each foe's first act comes at half its longest wait. The same code, so it can't drift from the real fight. *Test:* hit 11 with 5%: 11.55. Foe of 2 s: first at 667 ms, so 0.7 s.
41. **The signs on a card** say only what the rules above say: type weak or resisted, half through Ethereal, Thorns and Mirrored, and for the other classes that these do nothing to them. A mod that an item in the pack takes away has none. (`fight/matchup.ts`; its "keeps the squad standing" is out: no rule says it, *Claude's*)

**For screens and sounds**

42. **The force of a blow, on each one struck** ([sound.md](../sound.md) "Force is volume"; that it stands in the record is *Claude's*):

| Force | When, the first that holds |
|---|---|
| big | takes 30% or more of the struck one's max HP; or critical on a weakness; or kills an elite, the boss or the last foe |
| medium | takes 15% or more; or critical; or on a weakness; or any other kill; or the boss's own blow; or a rule fires (sound.md's words; read here as: a mod of the attack did its work with it, *Claude's*) |
| small | all others |

  *Test, the battle of rule 10:* ours hits 11 on 40 HP, 27.5%: medium, medium, medium; the fourth kills the last foe: big. The foe's 6 on 50 HP, 12%: small.

## 11. Changed from v5

- No Power and nothing that reads it. (2414)
- No fighting skill: a third less, not half. (3334)
- Fae resist Spirit, weak to Physical; Elven Woods resist Frost, weak to Fire; Greenskins have neither. (2697, 2701)
- Gone: the second, guessed answer about a fight (`estimateFight` with its corrections), the old table by level (`P.fight.table`), the "form" of the day (0 already), dodging, `foeExtra`, the sentences of the old text log, all fallbacks for hand-built foes and old saves.
- No order for the AI to pick a move: the ability is the unit's own.

## 12. Doesn't fit yet

- **The balance's numbers for foes** suppose items by difficulty and relics by level (`P.foes.eLevels`). They are plain content. When the balancer changes an item or relic, these must follow; a test should hold the two together.

## 13. Questions for the designer

None.
