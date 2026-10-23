# Quests

How a quest plays out: fights and coin-flip skill checks, told in quick simple lines.

## Structure

- A quest resolves through **fights** and **skill checks** (everything else) (D-0053).

- A skill check is a **test** the engine rolls when the quest is made (seen in E-0001).
- Each test names **one, two or rarely three stats** plus a core skill (D-0019, D-0021), and has a **fixed threshold**: the number of heads needed (D-0013).
- The merc flips the coins of every named stat plus the skill together. **Heads ≥ threshold** is a success. Only the merc flips; foes have no coins (D-0013).
- A quest states a **minimum number of successes**; harder quests need more (D-0008).
- Quests have a **level**, which feeds the XP rules (D-0012).
- Big coin pools are fine: coins flip together or in batches.

## Text (D-0123)

- The world is **dark fantasy**; the tone is **light and fast** (D-0006). The voice is **arcade callouts**, as in E-0001 run 1 ("Suddenly a bear appears!").
- **Card hook:** the situation plus a short order with "!" ("The chapel bells ring every night. Make them stop!").
- **Node lines:** one line per moment saying what is there; "!" only when something jumps out, otherwise a plain sentence. **Results:** a plain sentence of what the merc did.
- The **engine** prints every tag and number ("combat begins", the check, gold, HP), never the prose (D-0007).
- **v4 images are emoji:** fixed engine icons per node type, check skill, foe family and effect; the AI picks one scene emoji per line and writes a stored image prompt for later.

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

## Fights

- A fight is **displayed** as animation, not read. The AI writes one line at its start and one at its end, plus the sprites (D-0023).
- Losing a fight **injures**, never kills (D-0024).
- A fight is **played by hand**: on each merc's turn the player picks the ability and the target. Some later quests disable manual play, so their fights run on the mercs' tactics (D-0053).
- Each merc equips **four abilities** (D-0047). A **tactic** has three slots, a condition, an action and a target (D-0030), and its parts are loot (D-0034).
- Working model, not locked: a party on a 2×3 grid, abilities = base abilities + priced modifiers named by the AI, damage per heads (D-0025 proposed; E-0003).

## Open

- What happens during a quest besides the tests (choices, push or retreat), and the fight model: E-0003.
- What failing a test or a quest costs (wounds, loot, death).
- Presentation: pixel-art sprites (AI-made, D-0023), coin-flip animation.

## Nodes (D-0057)

A quest is a **straight line of nodes**, no forks. Each node is a **combat** or a **skill check** ("found a treasure box!"). The line is **fixed** and the **quest preview shows it** (D-0059): `COMBAT – SURVIVAL – COMBAT – ??? – BOSS`. A check node names the skill it tests (any skill, battle or check, D-0058). **Some nodes are hidden** until reached. Working shape: a pass gives loot, a buff or knowledge for the next fight; a fail costs stress, HP, or makes the next fight harder.

## The board (D-0122)

- **3 random quests a week**; the player takes one. Each has a **level, stars and an expiry**.
- **Reserve at most one.** Reserving another replaces it. Unreserved quests expire at the end of the week if not picked; the reserved one expires only when its own expiry is due. Reserve and expiry are **the main time pressure**.
- **Losing injures the goers.** An injury is a trait (many kinds); the infirmary heals it.
- **A merc's week** (Darkest Dungeon): go on the quest, rest, or get healed. Losing costs gold through healing and stress relief.
- **Rewards:** mainly gold, rarely materials (for the forge). No relics or captives in v4.
- **Text:** the engine holds the numbers, the AI writes light, action-focused flavor (D-0120). Images are placeholders for now (AI-generated later).
