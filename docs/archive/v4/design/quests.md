# Quests

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

The weekly board, a quest's line of fights and checks, how it pays and hurts, and how its text is written.

## The board (D-0122)

- **3 random quests a week**; the player takes one. Each has a **level, stars, an expiry (1–3 weeks), a squad size, a family and its rewards**, all shown (D-0122, D-0131 → D-0173). Squads of 3 until Prestige II, then 4 on every quest (D-0236).
- **Level** = the foes' level: one quest at the roster's top merc level, one at the median (rounded down), one at the bottom (D-0131 → D-0173, D-0163).
- **Reserve at most one.** Reserving another replaces it. Unreserved quests expire at week end; the reserved one when its own expiry is due. Reserve and expiry are **the main time pressure** (D-0122).
- **Stars are rare and unlocked by Company Prestige:** 3★ at Tier III, 4★ at V, 5★ at VII, each new star rare at first (D-0126, D-0131 → D-0173). A **deed quest** shows up when the next tier's deed is unmet (D-0134).
- **Squad size:** every quest takes 3 mercs from week 1, and 4 on every quest from Prestige II (D-0165 → D-0173, D-0163 → D-0236). No tutorial in the prototype (D-0165 → D-0173).

## The quest line (D-0057, D-0059, D-0131 → D-0173)

A straight, fixed line of nodes, shown in the preview, some hidden (`???`):
**Squads of 3 get three Short quests** (D-0173); **lengths open with Prestige** (D-0260 → D-0271): all Shorts until IV; **from IV at most one Short** (IV–VI: Short, Medium, Medium; from VII: Short, Medium, Marathon) (D-0245, D-0249); the three levels are dealt to the three lengths at random (working). **Short 2–3 fights, Medium 3–5, Marathon 5–8** (the Long, renamed, D-0249), growing with quest level; Medium and Marathon are much riskier and pay much more. Fights per line, the boss included (working, D-0249):

| quest Lv | Short | Medium | Marathon |
|---|---|---|---|
| 1–3 | 2 | 3 | 5 (4 + B) |
| 4–6 | 3 | 4 (3 + B) | 6 (5 + B) |
| 7–9 | 3 (2 + B) | 5 (4 + B) | 7 (6 + B) |
| 10+ | 3 (2 + B) | 5 (4 + B) | 8 (7 + B) |

A check after the first fight and every second one after it; Medium has one `???` node, the Marathon two; the last fight before the boss (or the line's end, Short excepted) is a 4-rank room. **The Marathon has a healing point after half its fights** (⛺): every living goer heals to full HP; stress and injuries stay (D-0249; the line is the engine's for now, an AI line later).

- **Fights:** hallways 3 bodies, rooms 4 ranks, the boss a frame plus one rule (D-0119 → D-0174, D-0117). A star scales the threat budget about ×1.1 (on-level win ≈ 96 / 92 / 86 / 76 / 65%); 4–5★ foes come starred and modded.
- **Checks:** one named skill fitting the place; the **engine picks the merc with the best chance** (D-0126). Coins: the attribute + the skill level, **+8 if the merc has the skill** (D-0262). Heads needed: T = 6 + ceil(L / 2) + (★ − 1) (D-0163 → D-0262), so an on-level merc with the skill passes about 95%, one without it about 30% on a strong stat. Pass: gold, a buff for the next fight, a reveal, or a 1★ recruit ticket (D-0276). Fail: HP, stress, or a harder next fight (D-0131 → D-0173).
- **Between nodes:** no HP comes back; only heals restore it (D-0173). **The formation resets after each fight**: the squad stands back in the order the player set (at embark, or swapped between nodes); moves and knock-backs last only for the fight (designer, 2026-10-27). **Retreat** is open between nodes and at the start of any merc's turn in a fight (D-0165 → D-0173).
- **Every merc starts a quest at full HP, and HP heals on the way home** (D-0163, D-0234); injuries and stress carry.
- **The `???` node** is rolled when the quest is made, a fight or a check at 50 / 50, and shown on arrival (D-0059, D-0203 → D-0205).
- **Check results** (D-0203 → D-0205): the node's text names one outcome each way. Pass: the node's gold share again, or a random good token on every goer (or a bad one on every foe) at the next fight's start, or the next `???` revealed, or a 1★ recruit ticket at the quest's level, its facts rolled with the quest (D-0276; working odds: the ticket 2, each other outcome 1). A check's ticket is found like a node's: a retreat keeps it, a wipe loses it. Fail: the picked merc loses 20% of max HP, or +15 stress, or the next fight's pack gets +1★.
- **Squad size is exact;** with too few able mercs a quest can't be taken (D-0203 → D-0205).

## Winning, retreating, losing (D-0125, D-0126, D-0131 → D-0173, D-0165 → D-0173)

- **Win:** the full reward.
- **Retreat always succeeds** and is never automatic: retreating in time is the player's job (D-0166).
- **Retreat:** keeps the gold and tickets found so far, +20 stress to every goer, **no new injuries**, and no merc XP (D-0160). Each ticket is pinned to a node when the quest is made and shown in the preview (a boss holds one); gold splits evenly over the nodes (D-0163).
- **Wipe** (the whole squad dead): 20% of the gold found so far.
- **Death's Door** (D-0165 → D-0173, Darkest Dungeon without the save roll): at 0 HP a merc enters Death's Door and **takes 1 injury**. They stay in rank and keep acting (working: 25% less damage) until healed above 0, also after the fight (working, D-0173). **Every hit taken on Death's Door is another injury, a damage-over-time tick included; all ailments tick once together, so one injury (D-0196). Injuries cap at 3: a hit on Death's Door with 3 injuries kills the merc for good,** and so does reaching 0 HP with 3 injuries already (D-0203 → D-0205). "Downed" in stress rules means entering Death's Door. No knockouts. Retreat and the Infirmary prevent deaths; the injury count is always shown.
- **Losing is painful** (designer): a 4-merc Marathon wipe costs about 2.5 weeks of income to fix, plus the lost pay (D-0133).

**Injuries** are traits with one effect, kept until treated in the Infirmary; an injured merc can still quest (D-0131 → D-0173): Broken Arm (25% reduced weapon damage), Cracked Ribs (20% reduced max HP), Twisted Ankle (−2 speed coins), Concussion (−3 check coins), Deep Gash (starts fights Bleeding), Torn Muscle (−3 STR), Sprained Wrist (−3 DEX), Ringing Ears (−3 INT), Black Eye (−2 LUK), Fever (30% increased stress taken), Bad Back (25% reduced healing received), Shaken (+10 stress at each fight start).

## Rewards (D-0126, D-0131 → D-0173, D-0133)

- Mostly **gold**, plus **recruit tickets** and **material tickets** (a gacha pull; a ticket guarantees its star, in half steps, and can climb to 5★ on the pull ladder, D-0274, base.md). Relics and captives are out of v4; if they come back they likely use tickets too (D-0165 → D-0173).
- **Every reward has a value.** A quest's value budget V = P(L) × star factor (0.6 / 0.8 / 1 / 1.25 / 1.5) × 0.25 × fight count (a boss counts 2) × risk factor (Short 1, Medium 1.25, Marathon 1.5) (D-0245, working; replaces the flat length factor), with P(L) = 100 × (1 + 0.25(L−1)). The engine rolls the tickets, subtracts their value, and pays the rest as gold. A boss always drops a ticket.
- **Drops show on the card** before the pick.
- **Every board offers at least one ticket** (D-0271): if none of the three quests rolled one, one is dealt again with a ticket.
- After a pull, **hiring the recruit or taking the material is free** (D-0126 → D-0270); the choice is take it or let it go. (Real game, the designer's lean: tickets become the main reward and selling them makes gold, D-0272.)

## Text (D-0123, D-0132)

- **Voice: arcade callouts**, E-0001 run 1 ("Suddenly a bear appears!"). Card hook = the situation + a short order with "!". Node lines: one line per moment, "!" only when something jumps out. Results: a plain sentence of what the merc did. The engine prints every tag and number.
- **v4 images are emoji:** fixed engine icons per node type, skill, family and effect; the AI picks one scene emoji per line and writes a stored image line for later.
- **The engine picks, the AI writes:** the engine deals level, stars, length, family, place, two quest-wide keyword atoms, a goal kind (clear, rescue, retrieve, hunt, destroy, stop), the node line and the rewards; the card call writes title, hook, emoji, image line; at departure the packs are built and named (D-0120); the run call writes the start, node, pass/fail, win/lose lines and one line per ticket.
- Fights are written as family and count ("3 Undead"); the fight screen shows exactly who. A ticket line says where and how the squad got it; the recruit or material is built from that line at the pull. The ticket's core facts (recruit: race, gender, background, weapon skill; material: level, star, trait count) are rolled when the quest is made, so the line can't contradict them (D-0160).
- Model: GPT-6 Luna (D-0124).

Sample (designer-approved):
```
🏚 QUEST  The Drowned Chapel         Lv 4 ★★★ · 👤👤👤 · 💀 Undead · ⏳ 2 weeks
  The chapel bells ring every night. Make them stop!
  ⚔ ─ 🏊 ─ ⚔ ─ ❓ ─ 🏰
💀 Skeletons rise from the water!                      ⚔ combat begins
🌊 The nave is flooded. Someone has to swim across.    🏊 ATHLETICS
     ✔ Brann swims across and ties off a rope.         💰 +30
     ✘ Brann sinks and comes up coughing.              ❤ Brann −10%
🏁 QUEST COMPLETE. The bells go quiet.                 💰 +180
```

## Fights in brief

Played by hand on a 4-rank Darkest Dungeon line; AI lines only before and after (D-0023, D-0053, D-0041 → D-0174). **A squad fills ranks from the front, no gaps** (ranks 1 to n, in the player's order), so push and pull keep their value. Speed ties go to the merc, then higher DEX (D-0163). A merc with nothing that reaches can only swap or pass; there is no fallback attack, and losing that way is the game (D-0165 → D-0173). **A merc's turn:** an equipped ability usable from its rank that reaches a target, a swap with an adjacent ally, or pass; retreat at the start of any merc's turn (D-0203 → D-0205). **Engine defaults** (D-0203 → D-0205): crits (a merc crit makes every coin of that hit heads, 5% per hit; a foe crit ×1.5, 5%, never on a shown hit), turn order (mercs flip DEX coins, foes use a flat role speed; highest first; Haste first, Slow last), foe AI (E-0012's policy; regular moves hidden, a boss's shown), and the damage order: coins or flat hit × increased × more (Strength / Weak, Death's Door's 25% less, foe crit) → cap against the merc's max HP (foe hits: 40% hidden, 50% shown) → × (1 − Defense) → × Block / Vulnerable → − the attacker's Chilled → + the target's Shocked → round up → shields → HP. Foes: design/enemies.md.
