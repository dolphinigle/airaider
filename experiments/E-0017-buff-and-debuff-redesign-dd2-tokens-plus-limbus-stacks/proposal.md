# Status proposal (Claude, 2026-10-24)

Unruled. Replaces DD-style durations and the E-0007 effects list.

## 1. Two kinds of status

- **Tokens** (Darkest Dungeon 2): change ONE event (the next hit taken, the next attack, the next turn). No duration: a token waits until it is used, then it is gone. Up to 3 of each. **Opposites cancel 1 for 1**: giving Block to a Vulnerable unit removes one Vulnerable instead.
- **Stacks** (Limbus): repeat, written **potency × count** (🩸 3×3). Each trigger does the potency, then count −1. A new application **adds its potency and raises the count to at least its own** (no potency × count blow-up; findings: doubling compounds).
- Both clear at fight end. Shields stay separate (HP above HP).

## 2. Tokens

| good | bad (cancels it) | used up when |
|---|---|---|
| 🛡 Block: −50% damage | 🎯 Vulnerable: +50% damage | the unit takes a hit |
| 💪 Strength: +50% damage | 🥀 Weak: −50% damage | the unit attacks |
| 💨 Dodge: the hit misses entirely | ⊕ Marked: no dodging; mark payoffs deal more | a hit lands / a payoff uses it |
| ⏩ Haste: acts first | ⏪ Slow: acts last | the next round's order |
| 🍀 Blessed: better heads chance | 🌫 Blinded: worse heads chance | the unit's next flip set |

No opposite:
- 💫 **Stun:** skips its next turn. Then 1 turn stun-proof (E-0012's lock fix). Stays limited and single-target. On a boss, a stun cancels the shown big move.
- 🎭 **Taunt:** foes must target this unit.
- 🤝 **Guarded** (on an ally): the guard takes that ally's next hit.
- ↩ **Riposte:** hits back when hit.

How the old list maps: Exposed and Sundered become Vulnerable. Weakened becomes Weak. Emboldened becomes Strength. Staggered becomes Slow + Vulnerable on yourself. D-0066's dodge charge is the Dodge token. "Guarded 2 rounds" becomes 2 Guarded tokens.

## 3. Stacks: one per damage type

Ticks happen at the start of the unit's own turn (D-0170).
- 🩸 **Bleed** (Physical): takes potency damage per tick. The plain damage-over-time (DoT).
- ☠ **Poison** (Chaos): takes potency damage per tick, and the unit gets **half healing** while poisoned. It answers foe healers and Regen.
- 🔥 **Burn** (Fire): takes potency damage per tick. **When a burning unit dies, its Burn jumps to the unit behind it.** This suits Fire's area identity.
- ⚡ **Shocked** (Lightning): **every hit it takes deals +potency damage**, count −1 per hit (Limbus Rupture). It rewards multi-hits and focus fire.
- ❄ **Chilled** (Frost): **−potency speed coins**, count −1 per turn. Frost slows; there is no shatter (shatter was rejected in E-0007).
- 💚 **Regen:** heals potency per tick.

Sizes stay where they are: DoT potency = ceil(25% of the ability's expected hit), count 3, rounded once.

## 4. Landing and resistance

- **No skill flip to land.** That rule (D-0115) is what made Bleed miss 5 of 5.
- A debuff on a hit lands at **100% − the target's resistance to it**. The chance is shown when picking the target ("🩸 90%").
- Buffs and moves always land.
- Accuracy mods (Lucky, Consistent on a debuff ability) give +% land. Lingering gives +1 count, or +1 token.
- **Resistance is one % per status group:** Bleed, Poison, Burn, Shock, Chill, Stun, Debuff (every bad token). Capped at 75%. This already matches the gear (Warded) and traits (Stubborn).
- **Mercs:** 10% to everything, plus traits and gear.
- **Foes:** 10% base, then family and role shape it:
  - Undead: Bleed and Poison 100% (immune).
  - Beasts: Bleed 0%.
  - Constructs: Stun 75%.
  - Bosses: Stun 50%.
  - Most 100% resists live on families, so the quest preview tells you which squad to bring.

## 5. Death's Door

**Does a DoT tick on Death's Door count as a hit (+1 injury)?** In Darkest Dungeon, yes: it is what makes Bleed scary and cures worth carrying. Claude leans yes.

## 6. Damage types (designer's follow-up question)

What is ruled is only the principle:
- each foe family has a % per damage type (D-0066, D-0070), shown in the preview (D-0119);
- a mod never cancels a family's weakness (D-0116);
- mercs get type resists only from traits.

**Not designed yet:** the sizes and the per-family table. Proposed:
- One tier step = 25%. A family has **one weakness (+25% damage taken) and one resist (−25%)**. Rarely, an immunity: Undead ignore Chaos.
- Bosses and starred foes keep their family's table.
- Draft table (the family names are placeholders; the v4 family list is not ruled):

| family | weak | resist |
|---|---|---|
| Undead | Fire | Physical |
| Beasts | Fire | Frost |
| Bandits | Lightning | none |
| Cultists | Physical | Chaos |
| Constructs | Lightning | Physical |
| Spirits | Lightning | Physical (50%) |

- A family that resists a damage type also resists that type's stack, so the two read as one fact.
