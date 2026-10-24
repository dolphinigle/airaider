# Statuses

Buffs, debuffs and resistances, shared by mercs and foes: tokens (Darkest Dungeon 2) and stacks (Limbus Company).

## Two kinds (D-0177)

- **Tokens** change one event. They have a count of copies; each trigger spends one.
- **Stacks** repeat, written potency × count (🩸 3×3). Each trigger does the potency, then count −1.
- **Shields are not statuses:** a layer of HP above HP.
- Statuses proc at the start of the affected unit's turn (D-0170). All clear at fight end.

## Landing (D-0178)

- **A stack always lands.** The ability's own coin flip sets the potency; the count is fixed by the ability. Then resistance cuts the potency (rounded up, D-0169). 0 heads, no stack.
- **A token lands on a pure %:** the ability's chance minus the target's resistance, shown before the target is picked. Buffs and moves always land.

## Resistances (D-0179 → D-0181), all %

| resistance | cuts | start |
|---|---|---|
| **Defense** per damage type | direct hits, and stacks of that type; cap 90%, a weakness is negative (PROT) | mercs 0% (traits, gear); foes by family, one 25% step (D-0177) |
| **DoT** | Bleed, Burn and Poison potency, added to the type's Defense | 0%; rare (designer) |
| **Debuff** | the chance of every bad token except Stun | 10% |
| **Stun** | the chance to stun; consecutive stuns get harder (working: +50% after each stun until the unit acts) | 10%; bosses 50% |

## Token rules (D-0182, D-0183)

- **Spent on use:** the attacker's tokens when it makes a damaging action, the defender's when a foe action hits it. One copy covers the whole action. DoT ticks never spend or use a token.
- **Spent at the holder's turn start:** the rest (marked ⏱ below).
- **Copies add uses, never strength.** Cap 3 copies; Stun 1.
- **Expiry:** a token not added to for 3 of its holder's turns expires; a new copy restarts the 3 turns.
- **Opposites cancel 1 for 1:** a copy given to a unit holding its opposite removes one opposite instead.

## Token list (Claude's draft; values open, E-0017)

**The list grows as needed** (designer): add a token whenever an ability or foe wants one, following the rules above. The skill roster differs: not final either, but it grows only with strong justification.

**Generic** (used across skills and foes):

| token | effect | spent | opposite |
|---|---|---|---|
| 💪 Strength | +50% damage | attacks | 🥀 Weak: −50% damage |
| 🍀 Blessed | better heads chance on its flips | attacks | 🌫 Blinded: worse heads chance |
| 🗡 Keen | more crit chance (or Crit: the attack crits; open) | attacks | — |
| 🛡 Block | −75% direct damage | attacked | 🎯 Vulnerable: +50% direct damage |
| 💨 Dodge | the attack misses | attacked | ⊕ Marked |
| ↩ Riposte | hits the attacker back | attacked | — |
| 🔰 Ward | stops the next bad token or stack that would land | when it stops one | — |
| 💫 Stun | skips the turn | ⏱ | — |
| ⏩ Haste | acts first | ⏱ | ⏪ Slow: acts last |
| 🤝 Guarded | the guard takes the attacks meant for it | ⏱ | — |
| 🎭 Taunt | foes must target it | ⏱ | 🌑 Stealth |
| 🌑 Stealth | single-target attacks can't pick it (the Stealth skill) | ⏱ | 🎭 Taunt |
| ⊕ Marked | no dodging; mark payoffs deal more | ⏱ | 💨 Dodge |

**Specific** (one skill's own token):

| token | skill | effect | spent |
|---|---|---|---|
| ✊ Grappled | Unarmed | can't be moved; grapple payoffs deal more or stun | ⏱ |

Candidates (checked against Darkest Dungeon 2 and Slay the Spire, E-0017): Frail (shields gained −50%), Disarmed / Silenced (boss only).

Old names: Braced → Block; Emboldened, Empowered, Raging → Strength; Exposed, Sundered → Vulnerable; Weakened → Weak; Staggered → Slow + Vulnerable on yourself.

## Stack list (Claude's draft; extras open, E-0017)

Damage per tick: potency = ceil(25% of the ability's actual hit), count 3. Working: a new application adds its potency and raises the count to at least its own.

| stack | type | each trigger |
|---|---|---|
| 🩸 Bleed | Physical | potency damage at turn start |
| ☠ Poison | Chaos | potency damage at turn start; half healing received (open) |
| 🔥 Burn | Fire | potency damage at turn start; jumps to the unit behind when it dies (open) |
| ⚡ Shocked | Lightning | +potency damage on each hit it takes, count −1 per hit |
| ❄ Chilled | Frost | −potency speed coins, count −1 per turn |
| 💚 Regen | — | heals potency at turn start |

Open: does a DoT tick on Death's Door count as a hit (an injury)?
