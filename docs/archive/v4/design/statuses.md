# Statuses

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

Buffs, debuffs and resistances, shared by mercs and foes: tokens (Darkest Dungeon 2) and stacks (Limbus Company).

## Three kinds (D-0177 → D-0186)

- **Tokens** change one event. They have a count of copies; each trigger spends one.
- **Stacks** repeat, written potency × count (🩸 3×3). Each trigger does the potency, then count −1. Each application is its own instance; they never merge (D-0195).
- **States** last a number of the holder's turns set by the skill and work every time their trigger comes up: Riposte, Marked, Taunt, Guarded, Stealth, Root, Dread (foe-only). No copies, no cap; giving one again keeps the longer duration.
- **Lasting buffs** (designer, 2026-10-28, D-0286 proposed; not built): small buffs that last the whole fight and never expire (Leadership and Performance; Claude's draft: Valor +10% damage, Resolve −10% damage taken, Composure −12% stress gained (designer), Cadence +1 speed coin); up to 3 copies each, like tokens. Their own kind, not tokens: a card that gives one is usable once or twice a fight at most. Strong in boss fights, weak in skirmishes.
- **Sins** (designer, 2026-10-28, D-0286 proposed; first named penances; not built): Martyr's burdens for the rest of the fight, the dark mirror of lasting buffs. **A sin is not a debuff and nothing removes it**; it clears at fight end. A Martyr's penance card gives a random one (designer: "game is better with risks"); none repeats in a fight; they stack. The list, the seven deadly sins (designer, 2026-10-28): Pride (+50% damage taken), Greed (its damage halved), Lust (+50% stress gained), Envy (−20 points heads chance on its flips), Gluttony (healing taken halved, a penance card's 100% heal too), Wrath (its debuffs and ailments land 50% less often), Sloth (−10 speed coins). Once every sin is taken, a penance card gives none (designer).
- **Removal works only on statuses that run out** (designer, 2026-10-28, D-0286 proposed: "the remove debuff things only work on buffs/debuffs with duration"): cleanses, strips and converts touch tokens, states and stacks. Lasting buffs, sins and Deathward never run out, so nothing removes them.
- **Shields are not statuses:** a layer of HP above HP.
- **Stacks tick each time the holder acts**, before the action (a stunned turn counts; a boss with two actions ticks twice), except Shocked (the next direct hit taken) and Chilled (built: the holder's damaging actions; the rework: the direct hits taken). Tokens marked ⏱ go at the holder's turn start (D-0170 → D-0194). All clear at fight end.

## Landing (D-0178)

- **A card's status keeps its kind whatever element the card deals** (D-0225); its size is its own flip (D-0255): a Bleeding Cut turned to Fire still bleeds.
- **An ailment lands on a pure %, like a token** (designer, 2026-10-28, D-0286 proposed: "ailment always land will be changed. some enemies will have ailment resistance"; built: a stack always lands): the card's chance (merc cards 100%) minus the target's Ailment resistance, shown before the target is picked; no coin flip decides it (findings: a coin-flip land felt bad). Regen and the other stacks always land. Once landed, on a merc card the stack the stack flips its own coins: round(its share × the merc's coins), each heads 1 potency, **at least 1** (D-0255). A stack that rides a hit keeps the hit's Strength / Weak, damage mods and splash share after its flip (D-0258); a coin-share question is open (D-0259, proposed). The count is fixed by the ability. Then resistance cuts the potency (rounded up, D-0169). A foe stack is a share of the foe's hit.
- **A token or a bad state lands on a pure %:** the ability's chance (working: merc cards 100%, foe cards 60%, D-0204) minus the target's resistance, shown before the target is picked. **A forced move** (push, pull, Knocking) lands the same way against Move resistance (D-0207). Buffs, good states, a unit's own moves and ally swaps always land.

## Resistances (D-0179 → D-0181, D-0207), all %

| resistance | cuts | start |
|---|---|---|
| **Defense** per damage type | direct hits, and stacks of that type; cap 90%, a weakness is negative (PROT) | mercs 0% (no v4 trait or gear gives it; vulnerability tokens push it below 0); foes by family, one 25% step (D-0177 → D-0186) |
| **DoT** | Bleed, Burn and Poison potency, added to the type's Defense | 0%; rare (designer) |
| **Ailment** | the chance a Bleed, Poison or Burn lands (D-0286 proposed, not built) | 0%; some foes more, by foe |
| **Debuff** | the chance of every bad token except Stun | 10% |
| **Stun** | the chance to stun; consecutive stuns get harder (working: +50% after each stun until the unit acts) | 10%; bosses 50% |
| **Move** | the chance of a forced move (push, pull) | 10% (working); Immovable and Grappled 100% (D-0207); Root stops every move |

**Debuff, Stun and Move resistance vary from foe to foe** (designer, 2026-10-27: "the resistance varies monster to monster. same as debuff res, stun res"), set in each foe's stat block for the bestiary rework; built today: a flat start for every unit (bosses 50% Stun). Mercs have all three too.

## Token rules (D-0182 to D-0187)

Damage order and how tokens enter it: D-0203 → D-0205 (quests.md, Fights).

- **Spent on use:** the attacker's tokens when it makes a damaging action, the defender's when a foe action hits it. One copy covers the whole action. DoT ticks never spend or use a token.
- **Spent at the holder's turn start:** the rest (marked ⏱ below).
- **Copies add uses, never strength.** Cap 3 copies (of each tier, D-0184 → D-0187); Stun 1.
- **Expiry:** a token not added to for 3 of its holder's turns expires; a new copy restarts the 3 turns.
- **Opposites cancel 1 for 1:** a copy given to a unit holding its opposite removes one opposite instead.

## Token list (Claude's draft; values open, E-0017)

**The list grows as needed** (designer): add a token whenever an ability or foe wants one, following the rules above. The skill roster differs: not final either, but it grows only with strong justification.

**Generic** (used across skills and foes). **Plus tiers** (D-0184 → D-0187): 3 of each tier may sit together; one copy per trigger, the plus one first; an opposite cancels either tier, the plus one first. Working: a plus tier is 1.5× the base.

| token | effect | plus | spent | opposite |
|---|---|---|---|---|
| 💪 Strength | +50% damage | +75% | attacks | 🥀 Weak |
| 🥀 Weak | −50% damage | −75% | attacks | 💪 Strength |
| 🍀 Blessed | +20 points heads chance on its flips (D-0229) | +30 | any action that flips coins (D-0204) | 🕯 Cursed |
| 🕯 Cursed | −20 points heads chance on its own flips; on a foe, coins flipped against it get +20 points (D-0229, D-0230) | −30; +30 | any action that flips coins; on a foe, a merc's attack on it | 🍀 Blessed |
| 🗡 Keen | +50% crit chance (D-0226) | the attack crits | attacks | — |
| 🛡 Block | −50% direct damage | −75% | attacked | 🎯 Vulnerable |
| 🎯 Vulnerable | +50% direct damage | +75% | attacked | 🛡 Block |
| 💨 Dodge | 50% to dodge the attack | 75% | attacked | — |
| 🔰 Ward | stops the next bad token or stack that would land | — | when it stops one | — |
| 💫 Stun | skips the turn (cap 1) | — | ⏱ | — |
| ⏩ Haste / ⏪ Slow | acts first / last | — | ⏱ | each other |
| 🔥⬇ Fire Vulnerability (one per damage type) | −30% Defense for that type, can go below 0: it lets hits of that type still get through a resistant foe, not a stronger Vulnerable (designer, 2026-10-28, D-0286 proposed; built: −50%) | −45% (built: −75%, D-0228) | ⏱ | — |
| 🩸⬇ Festering | −50% DoT resistance, can go below 0 | −75% (D-0228) | ⏱ | — |
| 🪦 Deathward | prevents the injury for reaching Death's Door; can't be gained on Death's Door (no expiry; built cap 1; the normal cap of 3 copies, since Berserk's Frenzy gives 2: designer, 2026-10-28, D-0286 proposed) | — | reaching Death's Door | — |
| 💔 Grievous | healing received −50% (shields unaffected); almost only foes give it (D-0207) | −75% | each heal received, Regen ticks included | — |

**Every token that changes a number sits near 50% in value** (D-0228): +50% damage, −50% damage taken, a 50% dodge or miss, +50% crit chance; Blessed and Cursed a bit lower (±20 heads points), since they work on every flip (D-0229); a type Vulnerability −30%, since it is for breaking through a resistant foe (D-0286 proposed); heads bonuses add up (Blessed 20 + a Cursed target 20: 50 → 90%, cap 95%, D-0230); a plus tier is 1.5×, except Keen+ (a sure crit, D-0226). Haste and Slow change order, not a number, and stay as they are.

A token's potency, if it has one, is fixed by the skill; only a stack's potency is coin-rolled (D-0178, D-0184 → D-0187).

**Specific** (one skill's own token):

| token | skill | effect | spent |
|---|---|---|---|
| ✊ Grappled | Unarmed | can't be moved; grapple payoffs deal more or stun (built; the rework replaces it with the 🌳 Root state) | ⏱ |

Added by the ability port (D-0204): 💥 **Empowered** (+50% power on the next action of any kind; + tier +75%; spent on use), 🔁 **Lingering** (the next action's stacks +1 count, tokens +1 copy, states +1 turn; spent on use), 🗣 **Echo** (the next action fires twice; spent on use).

Candidates (checked against Darkest Dungeon 2 and Slay the Spire, E-0017): Brittle (shields gained −50%), Disarmed / Silenced (boss only).

Old names: Braced → Block; Emboldened, Empowered, Raging → Strength; Exposed, Sundered → Vulnerable; Weakened → Weak; Blinded → Cursed; Staggered → Slow + Vulnerable on yourself.

## State list (D-0186; Claude's draft)

| state | effect |
|---|---|
| ↩ Riposte | strikes back at every attack, for its potency (% damage, set by the skill) |
| 🎭 Taunt | foes must target it; giving it ends Stealth |
| 🌑 Stealth | foes can't target it unless they have no other choice (area attacks still hit); giving it ends Taunt; it ends only when a card says so (designer, 2026-10-28, D-0286 proposed: Stealth Shot keeps it, Assassinate ends it); built: it ends when the holder deals damage (D-0204) |
| 🩸↩ Leech | its attacks heal 15% of the damage dealt (D-0204) |
| 🧱 Steeled | gains no stress (D-0204) |
| ❄🛡 Frostguard | each attacker gets Chilled (D-0204) |
| 😤 Vengeful | each attack it takes gives it 1 Strength (D-0204) |
| 🤝 Guarded | the guard takes every attack meant for it; one guard at a time |
| ⊕ Marked | mark payoffs deal more; a bad state (Debuff resistance, Ward); some payoffs end it |
| 🌳 Root | can't move or be moved: no steps of its own, no push or pull, no swap; a bad state on a foe (Debuff resistance, Ward). Unarmed's Grapple roots the foe and the grappler (designer, 2026-10-28, D-0286 proposed; replaces ✊ Grappled, not built) |
| 😱 Dread | **foes only give it, to mercs**: +4 stress at each of the holder's turns; a bad state (Debuff resistance, Ward). Stress does nothing to foes, so no merc card or mod gives it (D-0281 → D-0284) |

## Stack list (Claude's draft, E-0017; no extras on the damage stacks, D-0188 → D-0194)

Damage per tick: potency = ceil(25% of the ability's actual hit), count 3. **Stacks never merge** (D-0195, DD2): each application is its own instance with its own potency and count, and all instances proc together (Bleed 3×4 then 2×2 = two Bleeds, shown 🩸 5: 3×4 + 2×2).

Each one triggers every time the holder acts (D-0191 → D-0194), except Shocked and Chilled, which have their own triggers. **Regen heals first**, then the damage stacks tick as one sum (D-0192).

| stack | type | each trigger |
|---|---|---|
| 🩸 Bleed | Physical | potency damage |
| ☠ Poison | Chaos | potency damage |
| 🔥 Burn | Fire | potency damage |
| ⚡ Shocked | Lightning | the **next direct hit** it takes deals +potency, then it ends; no count; every Shocked instance is cashed by that hit (D-0195; designer 2026-10-28, D-0286 proposed: still no count, the next hit only; its bonus is part of the hit, so the hitter's Strength multiplies it; delayed, so its potency runs higher than a hit's); the bonus is part of that hit, never a second hit, so it can't add a Death's Door injury (designer) (D-0190 → D-0195) |
| ❄ Chilled, reworked as ❄ **Frostbite** | Frost | **the rework (designer, 2026-10-28, D-0286 proposed; not built):** a Shocked that lasts 3 hits: each direct hit the holder takes deals +potency, then count −1 (count 3). Its bonus is part of the hit (the hitter's Strength multiplies it; never a Death's Door injury of its own). Shocked bursts once, for fast fights against low-HP foes; Chilled pays over 3 hits, for high-HP foes, and pays most with many hitters and area attacks (one count from each foe hit). Slow comes from Frost's cards, not from Chilled. **Built:** when the holder deals damage, each hit of that action is cut by the potency (not below 0), then count −1; Shocked reversed (D-0194) |
| 💚 Regen | — | heals potency |

**Ailments** are the damage stacks: Bleed, Poison, Burn. **On Death's Door a tick is a hit** (D-0196): all ailments tick once together, so one injury per action; Regen heals first.
