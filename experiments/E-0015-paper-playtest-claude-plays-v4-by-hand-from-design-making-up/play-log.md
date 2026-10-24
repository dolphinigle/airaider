# Paper playtest, run 1: weeks 1–3

Claude plays both sides, rules from `docs/design/` as of `8b5e1a4`, every roll made up but kept plausible (expected heads ± a little). `GAP-n` marks a hole in the rules; `[call]` marks the working call used to keep playing (listed in README).

Numbers used: hit 1.0 per head × power; merc HP 30 ± 3 per CON point; foe standard HP H(L) 12.9 / 14.0 at Lv 1 / 2 × size class; foe hit F(L) 6.6 / 6.9; foe speeds by role (E-0012 `params.mjs`, `enemies.mjs table`).

---

## Start: 3 Lv 1 mercs, 100 gold, Tier I (squad 1–2)

```
🛡 BRANN   human (northerner) ♂ · 2★ · Lv 1 · Soldier 2★          HP 39 · stress 0
   Ex-soldier. Held a bridge alone for an hour. Now wants a real wage.
   STR 12  DEX 9  INT 8  CHA 10  CON 13  LUK 10     talents STR+ CON+
   🦒 Tall · 🦁 Brave · 🐂 Stubborn
   ⚔ Shield-and-Axe (Weapon and Shield) 2★ ●     🛡 Shieldwall Drill (Defender) 1½★ ●
   🧗 Athletics 2★ ●   👁 Perception 1★ ●
   Abilities: Axe Chop (90%, foe 1–2, 0 cd) · Stand Behind Me (guard an ally 2 rounds)
   Kit: Soldier's Kit Lv 2 1★ (coin cap 16)        speed coins 7 (DEX 9, Tall −1, Stubborn −1)

🏹 SEFA    human (southern) ♀ · 2★ · Lv 1 · Hunter 2★            HP 27 · stress 0
   Ex-hunter. Tracked a man-eater for a month. Now hunts for coin.
   STR 9  DEX 13  INT 10  CHA 11  CON 9  LUK 11     talents DEX++
   🥢 Skinny · 🦅 Sharp-eyed · ⏳ Patient · 🤲 Kind · 💰 Greedy
   🏹 Longbow (Shooting) 2½★ ●     🩹 Field Stitching (Doctor) 1★ ●
   🌲 Survival 2★ ●   👁 Perception 2★ ●
   Abilities: Fletcher's Shot (100%, from ranks 3–4, foe 2–4) · Stitch Up (heal 90%)
   Kit: Hunter's Kit Lv 1 1★ (cap 14)              speed coins 14 (−3 in round 1, +1 from round 3)

🪓 KOVO    orc ♂ · 1½★ · Lv 1 · Thug 2★                           HP 33 · stress 0
   Ex-thug. Broke the wrong man's jaw. Now leaves town fast.
   STR 14  DEX 10  INT 7  CHA 8  CON 11  LUK 9      talents STR+ DEX+
   🍖 Fat · 🩹 Scarred · 😡 Wrathful
   🪓 Greataxe (Two-handed) 1½★ ●     👊 Pub Brawling (Dirty Fighting) 1★ ●
   😠 Intimidation 1★ ●   🧗 Athletics 1½★ ●
   Abilities: Wide Chop (60% to foes 1 and 2) · Knee to the Gut (50%, Weakened)
   Kit: Thug's Kit Lv 1 1★ (cap 14 — Wide Chop flips 15, so the cap trims a coin from day one)
```

- **GAP-11 (where starting mercs come from):** design says "3 Lv 1 mercs". `[call]` engine-rolled like recruits, merc star 1★–2★, no ticket, no hire cost.
- **GAP-12 (two-attribute rounding):** W&S is (STR 12 + CON 13) / 2 = 12.5. `[call]` round half up → 13 + skill 1 = 14 coins.
- Note: a Lv 1 merc has **2 abilities** (one per battle skill at skill Lv 1, cadence 1/3/5/7/9). Four-slot loadouts start at skill Lv 3–5.

## Week 1

```
📋 NOTICE BOARD — Week 1                                            💰 100 · Tier I Sellswords
 1 🐺 Wolves at the Mill      Lv 1 ★   · 👤👤 · Beasts  · ⏳ 1 wk   ⚔ ─ 🌲 ─ ⚔    💰 33
     Wolves took the miller's dog. Get it back!
 2 🗡 The Toll Bridge          Lv 1 ★★  · 👤👤 · Bandits · ⏳ 2 wk   ⚔ ─ 😠 ─ ⚔    🎟 1★ recruit · 💰 24
     Bandits charge a toll on the king's bridge. Clear them out!
 3 💀 Bones in the Barrow      Lv 1 ★   · 👤   · Undead  · ⏳ 3 wk   ⚔ ─ 📜 ─ ⚔    💰 33
     Something walks the old barrow at night. Put it down!
```
Values check: V = P(1) × star × Short 0.55 → 33 (1★), 44 (2★: 20-gold ticket + 24 gold). ✓

**Player:** take 2 with Brann + Sefa. Reserve 3. Kovo rests.

- **GAP-4 (week order):** when are merc actions picked? `[call]` at the week's start, alongside the quest: each merc is set to quest / rest / Infirmary / Tavern; the quest runs; then a free **shop phase** (Training Hall, hiring, forge, Merchant, Prestige) that costs no merc-weeks.
- **GAP-14:** is the reserved quest one of the 3? `[call]` it keeps its own slot; 3 fresh quests still come each week.

### Node 1 — FIGHT (hallway, Bandits)
```
🗡 Bandits block the bridge!                                  ⚔ combat begins
   You  [4] Sefa 27/27   [3] —   [2] —   [1] Brann 39/39
   Foes [1] Bridge Thug 8 (Skirmisher)  [2] Cudgel Man 9 (Striker)  [3] Slinger 9 (Marker)
```
- **GAP-1 (small squads and ranks):** with 2 mercs, are they ranks 1–2? Then Sefa (Shooting: from ranks 3–4) has no usable attack at all. `[call]` mercs pick any rank at fight start and may leave ranks empty; melee reaches the front-most merc. Sefa takes rank 4.

**Round 1** — speed: Sefa 11 coins → 6 · Thug 6 · Slinger 5 · Brann 7 coins → 4 · Cudgel 4.
- **GAP-8 (speed ties):** `[call]` merc before foe; between mercs, more DEX first.
- Sefa ▸ Fletcher's Shot → Slinger: 14 coins, 9 heads × 100% × 0.89 (STR 9 −1%, Kind −10%) = **8**. Slinger 1/9.
- Thug ▸ Brann **6**. Brann 33.
- Slinger ▸ Mark Target → Brann (Marked 2 rounds: takes 30% more).
- Brann ▸ Axe Chop → Thug: 14 coins, 8 heads × 0.9 × 1.22 (STR +2%, Tall +10%, Brave +10%) = **8.8**. Thug down. Line shifts: Cudgel [1], Slinger [2].
- Cudgel ▸ Brann 7 × 1.3 Marked = **9**. Brann 24.

**Round 2** — Sefa 8 · Slinger 5 · Brann 3 · Cudgel 4.
- Sefa ▸ Fletcher's Shot → Slinger, dead.
- Cudgel ▸ Brann **9** (still Marked). Brann 15/39.
- Brann ▸ Axe Chop → Cudgel **6.6**. Cudgel 2/9.

**Round 3** — Sefa (15 coins, Patient) 9 · Brann 3 · Cudgel 4.
- Sefa: the only foe is in rank 1; Fletcher's Shot reaches 2–4. Her only other ability is Stitch Up. ▸ Stitch Up → Brann: 11 coins, 5 heads × 90% × 0.8 (ally heal, D-0121) × 1.0 (Kind +15%, Brave −15%) = **3.6**. Brann 18.6.
- Cudgel ▸ Brann **7**. Brann 11.6.
- Brann ▸ Axe Chop, Cudgel down. **WIN.**
```
🏁 The bridge is ours!            Brann 11.6/39 · Sefa 27/27
   between fights +15%: Brann 17.5
```
Brann lost 70% of his HP in a 3-body hallway at Lv 1. The Mark on the only front-liner did most of it.

### Node 2 — CHECK (Intimidation)
```
😠 The toll-keeper won't open the gate. Make him!           😠 INTIMIDATION · Brann 50%
     ✔ +6 💰      ✘ Brann −10% HP
```
- Engine pick: Brann (STR 12 + CHA 10)/2 = 11 coins, no skill. Sefa 10.
- **GAP-5 (check threshold):** nothing sets it. `[call]` T = ceil((9 + L) / 2) + (★ − 1): 6 here → 11 coins pass 50%. On-level and untrained ≈ 50%; trained mercs climb with skill level.
- Flip: 5 heads. ✘ "The toll-keeper laughs in Brann's face." Brann 13.6/39.

**Retreat?** It would keep 2/3 of the gold and +20 stress each. 
- **GAP-6 (where tickets drop):** retreat keeps "tickets already found", but nothing says which node holds the ticket. `[call]` the engine pins each ticket to a node when it makes the quest, shown in the preview (🎟 over that node); a boss always holds one.
Push on.

### Node 3 — FIGHT (hallway, Bandits; not the same group as the last fight)
```
   Foes [1] Gatehouse Guard 24.5 (Guard)  [2] Knife Boy 8.4 (Skirmisher)  [3] Hedge Witch 9.8 (Healer)
```
- R1: Sefa kills Knife Boy. Guard ▸ Brann 4 → 9.6. Brann chips the Guard 8 (16.5 left).
- R2: Sefa shoots the Hedge Witch (now [2]) to 1. Witch heals the Guard +3 (19.5). Guard ▸ Brann 4 → 5.6. Brann chips 8 (11.5 left).
- R3: Sefa kills the Witch. Guard ▸ Brann 4 → 1.6. Brann ▸ Stand Behind Me makes no sense (guarding Sefa while he's the target); Axe Chop 8 (3.5 left).
- R4: Sefa heals Brann 3.6 → 5.2. **Guard crits** (×1.5) ▸ Brann 6 → **downed**.
- Now Sefa is alone against a Guard with 3.5 HP in rank 1. **Fletcher's Shot can't reach rank 1, and Stitch Up is her only other card.** By the rules she can never damage it: the Guard hits her for 4 a round until she drops on round ~10, so it's a **wipe** (or, with no mid-fight retreat, a wipe unless the 20-round cap comes first).
- **GAP-2 (dead turns and stalemates):** 2 abilities at Lv 1 plus rank gates give whole turns with nothing useful to do, and here a soft-lock. `[call, needs the designer]` every merc also has a built-in **fallback attack**: weak (50%), usable from any rank, hits foe 1–2, outside the four slots (foes already have one: E-0012's "one weak any-rank fallback").
- **GAP-3 (mid-fight retreat):** only "between nodes" exists. `[call, needs the designer]` retreat at the start of any merc's turn, DD style, same retreat pay.

Replayed with the fallback: R5 Sefa ▸ Potshot: 14 coins, 7 heads × 50% × 0.89 = **3.1** (Guard 0.4). Guard ▸ Sefa 4 → 23. R6 Potshot, Guard down. **WIN.**

```
🏁 QUEST COMPLETE. The toll is lifted.                       💰 +27   🎟 1★ recruit
🎟 The toll-keeper's nephew begs to ride with you.
   Brann: downed → 🦶 Twisted Ankle (−2 speed coins) · stress +10
   Sefa:  ally downed → stress +15
   XP: both +1 quest at level → ⬆ Level up ready
```
- Gold: 24 × (1 + CHA 1% + Greedy 10%) = 26.6 → 27.
- **GAP-13:** do Greedy and Temperate scale the whole quest's gold or a share? `[call]` the whole squad's, like CHA.
- **GAP-7 (stress numbers):** design lists the sources but no sizes. `[call]` ally downed +15, downed +10, crit taken +5, failed check +5 (when the check's fail outcome isn't already stress), quest end of a Long +10; rest −8 (E-0013); foe stress attacks 8 single / 4 all (E-0012).
- **GAP-10 (HP between quests):** `[call]` every merc starts each quest at full HP (DD); injuries and stress carry.

### Shop phase (free)
```
💰 100 + 27 = 127
 Training Hall  Brann ⬆ Lv 2 (13): CON 14, STR 13, DEX 10 → HP 42      → 114
                Sefa  ⬆ Lv 2 (13): DEX 14, CON 10, LUK 12 → HP 30      → 101
 Recruiting     spend 🎟 1★ → see the recruit:
   🎯 PIM  human (western) ♂ · 1★ · Lv 1 · Merchant 2★              HP 30
      Ex-merchant's son. Lost the family toll to bandits. Now wants it back.
      ⚔ Knife-Thrower (Throwing) 1★ ●   📣 Rally (Leadership) 1★ ●
      💬 Persuasion 1★ ●  🏙 Streetwise 1½★ ●
      Abilities: Knife Toss (70%, from ranks 1–3, foe 1–3) · Hold the Line! (party buff)
   Hire: 0.25 P(median Lv 1) = 25  → hired                              → 76
 Merchant       1★ recruit ticket 40 · 1★ material ticket 30 · 2 more   (nothing bought)
 Prestige II    15 gold + deed (unmet)
```
- **GAP-9 (deeds):** D-0134 gives the price; no tier's deed is written down. `[call]` II: win 2 quests · III: win a Lv 3 quest with 3 mercs · IV: win a 2★ Medium · V: beat a boss (Long) at Lv 5 · VI–X: a boss at Lv 6–10, rising stars.
- Training costs no week (D-0102 ✓). Level-up roll per D-0018 ✓ (Sefa's ++ only has one talented stat, so coin 2 goes random ✓).

## Week 2

```
📋 NOTICE BOARD — Week 2                                     💰 76 · Tier I
 R 💀 Bones in the Barrow    Lv 1 ★  · 👤   · Undead  · ⏳ 2 wk  (reserved)
 1 🐗 Boar Hunt at Ashford    Lv 2 ★  · 👤👤 · Beasts  · ⏳ 1 wk   ⚔ ─ 🌲 ─ ⚔    💰 41
     A giant boar is wrecking the fields. Hunt it down!
 2 🐀 The Brewer's Cellar     Lv 1 ★  · 👤   · Beasts  · ⏳ 1 wk   ⚔ ─ 🧗 ─ ⚔    💰 33
 3 🕯 Candles in the Chapel   Lv 2 ★★ · 👤👤 · Cult    · ⏳ 2 wk   ⚔ ─ 📜 ─ ⚔    🎟 1★ material · 💰 26
```
Levels: roster 2, 2, 1, 1 → top 2, median 1.5 → 1 (`[call]` round down), bottom 1.

**Actions:** Kovo + Sefa → Boar Hunt. Brann → Infirmary (10 g, his week). Pim → rest.

### Node 1 — FIGHT: piglets, a boar, a crow
- Kovo's Wide Chop: 14 coins (capped), 7 heads × 60% × 0.94 (STR +4%, Wrathful at full HP −10%) = **3.9** on each of foes 1 and 2. Sefa shoots ranks 2–4.
- Three rounds; the crow Marks Kovo; Kovo ends at 19/33 (Wrathful now about +13%). WIN. Breather → 24.

### Node 2 — CHECK (Survival)
```
🌲 The trail splits in the mud. Find the big one's den!       🌲 SURVIVAL · Sefa 71%
     ✔ next fight: the squad starts Hasted      ✘ next fight +1 foe star
```
Sefa (DEX 14 + CON 10)/2 + Survival 1 = 13 coins vs T 6 → 71%. 8 heads ✔ "Sefa finds hoof-prints deep as buckets."

### Node 3 — FIGHT: Old Tusk
```
🐗 OLD TUSK charges out of the reeds!
   Foes [1] Old Tusk 23.8 (Bruiser)  [2] Piglet 7  [3] Piglet 7
```
- Hasted: both mercs act first in round 1. Sefa clears both piglets by round 2.
- From round 3 it's Kovo vs Old Tusk in rank 1, Sefa out of reach again. She alternates Stitch Up (3.6 × 1.15 Fat = 4.1) and the fallback. Tusk hits 6.9 a round.
- Kovo, Wrathful at low HP (+25%), lands a 9-heads Wide Chop for 6.7. Old Tusk falls in round 6; Kovo stands at 3/33. **WIN.**
```
🏁 QUEST COMPLETE. Ashford eats pork tonight.                   💰 +45
   Kovo ⬆ Level up ready · Sefa 1 of 2 quests to Lv 3
```
- Gold: 41 × 1.09 (CHA −1%, Greedy +10%) = 45; the check paid a buff, not gold.
- **GAP-15 (XP from higher-level quests):** Kovo (Lv 1) on a Lv 2 quest. `[call]` a quest counts as one quest at any level at or above the merc's.
- Without the fallback, rounds 3–6 would have been four turns of Sefa only healing. Even with it, a 2-ability merc has one real choice per turn.

### Shop phase
```
💰 76 + 45 − 10 (Infirmary) = 111
 Training Hall  Kovo ⬆ Lv 2 (13): STR 15, DEX 11, CHA 9        → 98
 Prestige II    deed met (2 wins): 15 → TIER II · squad 3 · buildings up to Lv 2   → 83
 Mine           🎟 1★ material ticket (week 2)
   pull → "Ashwood" 1★ · trait Lightweight · Lv ?
```
- **GAP-16 (material level from the Mine and Merchant):** quest tickets carry the quest's level; nothing sets the Mine's. `[call]` the roster's median level.
- Ashwood Lv 1: buy 15 + forge 30 = 45 for a Lv 1 kit with 0–1 mods. Sefa's Fletcher's Shot already flips 15 into a cap of 14, so a +1 DEX mod adds nothing to her damage. **Skip; wait for a Lv 2+ material.** (Works as intended: kit level is the chase.)

## Week 3 (summary)

Board: Lv 2 · Lv 2 · Lv 1, one Medium (`⚔ ─ 📜 ─ ⚔ ─ ❓ ─ 🏰`). Squad 3: Brann [1], Kovo [2] (Wide Chop reaches from 1–2), Sefa [4].
- Brann's Stand Behind Me finally matters: he guards Kovo, and **support rides his own attack** (Axe Chop at 70%), so the turn is never wasted (D-0121 ✓, reads well).
- The `???` turns out to be a second check (Perception, Sefa ✔: reveals the room's foes before it).
- Room fight (4 ranks): Kovo downed in round 5 → 🫁 Cracked Ribs. WIN.
- Pay: V = 125 × 0.6 × 1.0 = 75 → 🎟 1★ material (Lv 2, value 19) + 💰 56. Pim rested; Barrow reserved quest expired unplayed.
- Stress after 3 weeks: Brann 10, Sefa 15, Kovo 15. **Nobody near 100.** Early packs had no stress attacks; stress only came from downs.

---

## What worked on paper
- The card → line → fight → check → pay → shop loop runs end to end with the design as written plus small calls.
- Value-split rewards, prices and the Prestige tier ladder give sensible early numbers (a quest pays 30–55; level-ups 13, Infirmary 10, hire 25, Tier II 15).
- Check auto-pick, D-0018 level-ups, traits feeding damage/speed/heal multipliers, the coin cap, the breather and support-rides-attack all resolve cleanly.
- Arcade text slots in naturally at every moment.

## What didn't
- **Rank gates + 2 abilities at Lv 1** = dead turns and a real soft-lock (GAP-1, GAP-2, GAP-3).
- **Foe hits on a lone front-liner** are heavy: every fight left the tank at 10–30% HP, and a Mark on him adds 30%. Two of three quests downed someone. Probably fine for DD feel, but the balance pass should look at 2-merc packs.
- **Stress is quiet early** until stress-dealing foes appear.
