# Paper playtest, run 2: weeks 1–4 (rules through D-0159)

Same method as run 1: Claude plays both sides, rolls made up near expected values. New since run 1: tutorial week (D-0159), melee starters, squads of 3 from quest 2, ranks fill from the front, mid-fight retreat, no fallback attack (D-0157), D-0158 calls. `GAP-n` continues run 1's numbering.

## Start: 3 melee starters, 100 gold

```
🔨 HILD    dragonkin ♀ · 2★ · Lv 1 · Laborer 2★                   HP 43 · stress 0
   Ex-laborer. Carried a church bell up a hill. Now carries a maul.
   STR 11  DEX 9  INT 9  CHA 10  CON 13  LUK 10     talents CON++
   🪨 Tough · 🧘 Calm · 🙏 Humble
   🔨 Maul (Two-handed) 2★ ●   🦎 Thick Hide (Survivor) 1★ ●   🧗 Athletics ●  🍲 Cooking ●
   Abilities: Bell-Ringer (110%, foe 1, 0 cd) · Lick Wounds (heal self 80%, cd 2)

🗡 TAMSIN  catfolk ♀ · 1½★ · Lv 1 · Thief 2★                      HP 27 · stress 0
   Ex-thief. Robbed a duke's bedroom. Now robs for wages.
   STR 10  DEX 13  INT 10  CHA 12  CON 9  LUK 11     talents DEX+ LUK+
   🐁 Short · 💥 Reckless · 💋 Lustful
   🗡 Twin Daggers (Dual Wield) 1½★ ●   🃏 Gutter Tricks (Dirty Fighting) 2★ ●   🔓 Thievery ●  👁 Perception ●
   Abilities: Twin Strike (two hits of 50%, foe 1–2) · Call the Weak Spot (Mark any foe)

🌾 ODO     human (eastern) ♂ · 2★ · Lv 1 · Farmer 2★               HP 30 · stress 0
   Ex-farmer. Speared a wolf off his porch. Now spears for coin.
   STR 12  DEX 10  INT 11  CHA 9  CON 10  LUK 10     talents STR+ INT+
   🤲 Kind · ✝ Zealous
   🔱 Spear (Polearm) 2★ ●   🌿 Herb-Lore (Doctor) 1½★ ●   🍲 Cooking ●  🧗 Athletics ●
   Abilities: Thrust (100%, from ranks 2–3, foe 1–3) · Poultice (heal ally 90%)
```
All three can act from rank 1 or 2 ✓ (Odo's spear from rank 2).

## Week 1: the tutorial

```
📋 NOTICE BOARD — Week 1                                            💰 100 · Tier I
 T 🐀 Rats in the Granary     Lv 0 ★ · 👤👤 · Beasts · tutorial   ⚔ ─ 🧗 ─ ⚔🎟   🎟 1★ recruit · 💰 5
     Rats are eating the town's winter grain. Clear them out!
```
V = P(0) 75 × 0.6 × 0.55 = 25 → 20-gold ticket + 5 gold.

Hild [1], Odo [2]. Tamsin rests.
- Fight 1: Rat 4.8, Rat 4.8, Big Rat 5.8 (Lv 0: Lv 1 × 0.75). Hild's Bell-Ringer (12 coins, 6 heads × 110% × 1.21 Calm at full HP) = 8: one rat a swing. Two rounds, Hild −5. ✔
- Check: 🧗 ATHLETICS, Hild 12 coins vs T 5 → 81%. ✔ "Hild climbs the grain pile and kicks the nest down." Pass: the next fight starts Hasted.
- Fight 2: three rats, two rounds. ✔ Odo heals Hild once.
```
🏁 QUEST COMPLETE. The granary is quiet.                    💰 +5   🎟 1★ recruit
🎟 A farm girl who chased the rats with a pitchfork wants in.
```
Shop: 105 − 13 − 13 (Hild, Odo → Lv 2) = 79. Pull the ticket:
```
🪃 MAE    human (western) ♀ · 1★ · Lv 1 · Farmer 2★                HP 30
   Ex-farm girl. Fought off rats with a pitchfork. Now wants real monsters.
   🪃 Sling (Throwing) 1★ ●   🐕 Old Dog Bram (Animal Companion) 1½★ ●   🍲 Cooking ●  🌲 Survival ●
```
Hire 25 → 54.
- **GAP-17 (the ticket line vs the recruit):** traits are engine-rolled (D-0145), but the line is written before the pull. If the pull rolls a Witch, "farm girl with a pitchfork" is wrong. `[call]` the engine rolls a ticket's core facts (race, gender, background, weapon skill; for a material: level, star, trait count) **when the quest is made**; the ticket line is written from them and the rest is rolled at the pull. Here the roll said human ♀ Farmer, Throwing.

Tutorial verdict: easy, teaches fight → check → fight → ticket → hire → Training Hall in one go. 5 gold feels like nothing, but the ticket is the prize.

## Week 2: first squad of 3

```
📋 NOTICE BOARD — Week 2                                            💰 54 · Tier I
 1 ⚰ Grave Robbers           Lv 2 ★  · 👤👤👤 · Bandits · ⏳ 1 wk   ⚔ ─ 👁 ─ ⚔           💰 41
 2 🐺 The Howling Wood        Lv 1 ★  · 👤👤👤 · Beasts  · ⏳ 2 wk   ⚔ ─ 🌲 ─ ⚔ ─ ❓ ─ 🏰🎟  🎟 1★ material · 💰 45
 3 🔔 The Bell Tower          Lv 1 ★★ · 👤👤👤 · Undead  · ⏳ 3 wk   ⚔ ─ 📜 ─ ⚔🎟         🎟 1★ recruit · 💰 24
```
Take 2 with Hild [1], Tamsin [2], Odo [3]. Mae rests. Not reserving 3 (it will expire).

- Fight 1 (Wolf, Wolf, Crow): Tamsin's Twin Strike flips 13 coins ((13 + 10)/2 → 12, +1) **once per hit**.
  - **GAP-18 (multi-hit flips):** `[call]` each hit flips on its own; a crit is per flip.
  - ✔ in 3 rounds. Hild 43 → 30, Tamsin 27 → 20.
- Check: 🌲 SURVIVAL. Engine pick: Tamsin and Hild both 11 coins; Tamsin wins the tie on DEX. T 5 → 73%. ✘ 4 heads. Fail: the next fight +1 foe star.
- Fight 2: an ★★ Alpha Wolf leads. Tamsin ▸ Call the Weak Spot: the status flip uses skill-level coins (1 at skill Lv 1), heads ≥ 1 → lands 50%; no resist. ✔ Marked. Hild's Bell-Ringer on a Marked foe ×1.3 = 10.5. ✔ Hild 22 → breather 28.
- ❓ turns out to be a check: 📜 LORE, "A shrine of antlers. Whose is it?" Odo 11 coins → 73%. ✔ +8 💰.
- ROOM (4 ranks): Bear 22 (Bruiser) · Wolf · Wolf · Crow (howls: 4 stress to all).
  - R2: the Bear crits Hild for 11 (cap 40% of 43 = 17). Hild 13.
  - R3: Hild ▸ Lick Wounds 6 (cap 15% = 6.5) → 19. Wolf and Bear → Hild 7.
  - **Retreat?** Gold found is 4/5 of 45 = 36; the 🎟 is pinned to the room. Push.
  - R4: the Bear downs Hild. The line steps forward: Tamsin [1], Odo [2] (his spear still works from 2 ✓).
  - R5–R7: Tamsin Marks the Bear, Odo's Thrust and Tamsin's daggers finish it; the Crow last. ✔
```
🏁 QUEST COMPLETE. The wood goes quiet.                       💰 +54   🎟 1★ material
🎟 Behind the bear's den: a rack of old iron antlers.
   Hild: downed → 🩸 Deep Gash (starts fights Bleeding)
   Stress: Hild 18 · Tamsin 23 · Odo 23
   XP: Tamsin ⬆ Lv 2 · Hild, Odo 1 of 2 to Lv 3 (a quest 1 below gives full XP)
```
Shop: 54 + 54 = 108 − 13 (Tamsin) = 95. **Prestige II:** deed "win 2 quests" ✔ (the tutorial counts) → 15 → 80.
- **GAP-21 (deed progress):** `[call]` counts from the game's start, not from the last tier bought.

Material pull: "Antler Iron" 1★ Lv 1 · Heavy, Sturdy. 15 + forge 30 = 45 for a Lv 1 kit. Same level as the kits we already have → skip.

## Week 3: a 2★ Medium and a mid-fight retreat

```
📋 NOTICE BOARD — Week 3                                  💰 80 · Tier II · deed III: 3-merc wins 1/2
 1 ⚓ Smugglers' Cove         Lv 2 ★★ · 👤👤👤 · Bandits · ⏳ 2 wk   ⚔ ─ 🔓 ─ ⚔ ─ ❓ ─ 🏰🎟  🎟 2★ recruit · 💰 66
 2 💀 The Bone Pit            Lv 2 ★  · 👤👤👤 · Undead  · ⏳ 1 wk   ⚔ ─ 📜 ─ ⚔           💰 41
 3 🐺 Wolfsbane               Lv 1 ★  · 👤👤👤 · Beasts  · ⏳ 1 wk   ⚔ ─ 🌲 ─ ⚔           💰 33
```
The decision: Hild has Deep Gash. Infirmary (her week) leaves Tamsin, Odo and Lv 1 Mae for a 2★ quest. **Player sends Hild injured**, Tamsin, Odo; Mae rests. (A real choice ✓.)

- Fight 1 ✔ (Hild starts Bleeding: 3 rounds of DoT). Check: 🔓 THIEVERY, Tamsin 14 coins vs T 7 (Lv 2, 2★) → 60%. ✔ +10 💰. Fight 2 ✔. ❓ = an ambush fight ✔.
- Before the room: Hild 15/43 · Tamsin 10/27 · Odo 25/30. Found: 4/5 × 66 = 53 gold. The 🎟 2★ recruit is in the room. **Push.**
- ROOM: Smuggler Captain (Guard 26) · Cutthroat · Bosun (Healer) · Pistoleer.
  - R2: the Pistoleer crits Tamsin → **downed** (→ 🦴 Broken Arm). Line: Hild [1], Odo [2].
  - R3: Hild 6 HP, Captain 10/26 being healed, Pistoleer untouched. Odo can heal or poke, not both.
  - **Mid-fight retreat** at the start of Hild's turn (D-0157): keep 53 gold, lose the ticket, +20 stress each, no new injuries.
```
🏳 RETREAT. The smugglers jeer from the cave mouth.           💰 +54
   Stress: Hild 38 · Tamsin 53 (downed +10, retreat +20) · Odo 58 (ally downed +15, +20)
   Tamsin: 🦴 Broken Arm
```
- **GAP-19 (retreat XP):** `[call]` a retreat gives no merc XP (skill XP from the fights it did still counts).

Shop: 80 + 54 = 134.

## Week 4: the roster squeeze

Hild (Deep Gash) and Tamsin (Broken Arm) want the Infirmary (2 slots ✓, 13 each), and Odo (58) wants the Tavern (31). That leaves only Mae, and every quest needs 3 mercs.
- Option A: heal everyone and skip the week's quest.
- Option B: hire more. The Merchant's always-there 1★ recruit ticket costs 40, hiring 31 (median Lv 2) = 71.
- **Player:** buys and hires (→ 63), sends Hild and Tamsin to the Infirmary (→ 37), Odo quests at 58 stress (no Tavern), with Mae and the new recruit (Lv 1, Shooting, rank 3 ✓).

This is the Darkest Dungeon squeeze: the roster must outgrow the squad. It came on its own in week 4.

---

## Run 2 findings
- **The tutorial works** as a teaching quest, and the 5 gold doesn't matter.
- **A squad of 3 fixes run 1's dead turns.** With ranks filled from the front, every merc had a usable card except Odo choosing between heal and poke.
- **Mid-fight retreat produced the best decision of both runs:** a ticket in the room, the tank at 6 HP. Pinned tickets make retreat matter.
- **Injuries create the roster squeeze by week 4,** pushing hiring and the Merchant's always-there ticket, exactly as designed.
- **Gold is tight but works:** about 135 at week 3 against level-ups 13, Infirmary 13, Tavern 31, hire 31, and a 71-gold emergency hire.
- **Stress now moves** (38 / 53 / 58 by week 3) from downs and one retreat. Tavern prices (31 for −50) make it a real choice.
- New calls: GAP-17 (ticket facts rolled when the quest is made), GAP-18 (one flip per hit), GAP-19 (no merc XP on retreat), GAP-21 (deeds count from the game's start).
