# E-0017 migration: every pre-v4 status effect in the new vocabulary (Claude, 2026-10-24)

**Purpose.** Lets the v4 build port abilities, mods and foes mechanically. A translation, not a design change: ⚑ marks the cases that need the designer (see **Flags**).

**Sources.** E-0007 `baseline.mjs` (31 skills, 267 abilities, the two blood skills included), E-0007 `brainstorm.md` (§Effects list, §Mod catalog, §Buff mods), E-0012 `sim/enemies.mjs` (FOE_SKILLS, FAMILIES, MODS, bosses, K), `sim/abilities.mjs` (FX, CARD_RULES), `sim/skin.mjs` (FLAVORS, riders), `sim/statuses.mjs` + `sim/params.mjs` (defaults). Rules: `docs/design/statuses.md`, D-0177 to D-0197.

**Rules applied.**
1. Names: Exposed, Sundered → 🎯 Vulnerable · Weakened → 🥀 Weak · Emboldened, Empowered, Raging → 💪 Strength · Braced → 🛡 Block · Blinded → 🕯 Cursed · Slowed → ⏪ Slow · Haste → ⏩ Haste · Staggered → ⏪ Slow + 🎯 Vulnerable on self · Keen → 🗡 Keen · Blessed (n flips) → n 🍀 Blessed · Mark → ⊕ Marked (state, payoff only) · Taunting, Guarded, Riposte, Hidden → 🎭 Taunt, 🤝 Guarded, ↩ Riposte, 🌑 Stealth (states, in the holder's turns) · Grappled → ✊ Grappled · Stun → 💫 Stun (cap 1). "strong X" → the plus tier, or ×1.6 potency on a stack; "light X" → ×0.6 potency (E-0012 `P.strength`).
2. Stacks: 🩸 Bleed, ☠ Poison, 🔥 Burn, ❄ Chilled = **⌈x%⌉×3**: potency ceil(x% of this ability's actual hit on that target), count 3, x = 25 (strong 40, light 15). ⚡ Shocked = ⌈x%⌉, no count. 💚 Regen = ⌈15%⌉×3 of the ability's heal flip at 100% power (E-0012 `regenShare`; strong 25). A card with no hit flips at 100% power for the potency. Every application is its own instance (D-0195).
3. "N rounds" on a token → N copies (cap 3 per tier); on a state → N turns. **No number on the card → E-0012's default** (`P.st`): Vulnerable, Weak, Slow, Cursed, Block, Haste, Grappled 2 copies; Strength, Blessed, Keen 1; Marked, Taunt, Guarded 2 turns; Riposte 1 turn; Stealth 3 turns (⚑F2).
4. Landing: stacks always land (potency coin-rolled, cut by the type's Defense + DoT resistance). Bad tokens and Marked land on a %: **merc cards 100%, foe cards 60%** (E-0012 `K.chance`) minus Debuff resistance (Stun: minus Stun resistance) (⚑F1); one roll per token per target. Buffs, moves and self-drawbacks always land. Coin mods: on stacks they raise potency (more heads), on tokens they add land %.
5. Removed rules: skill flip to land (D-0178), durations in rounds (D-0182), merged stacking (D-0195), no misses (D-0184: Cursed and Dodge miss), Marked stopping dodge (D-0184), Chilled slowing (D-0194), Poison and Burn extras (D-0188). Rows that leaned on them are flagged.

Notation: "on you" = the user. "(all)" = every target of the card gets it. Rows list only abilities whose effect changes; each table ends with the unchanged ones.

## Merc abilities (E-0007 baseline.mjs)

### Two-handed
| ability | old effect | new effect |
|---|---|---|
| Armor-Breaking Strike | Sundered | 2 🎯 Vulnerable ⚑F6 |
| Stunning Blow | Stun | 💫 Stun |
| Three-Foe Cleave | you are Staggered next round | 1 ⏪ Slow + 1 🎯 Vulnerable on you ⚑F7 |
| Reckless Strike | you are Exposed until your next turn | 1 🎯 Vulnerable on you ⚑F7 |

Unchanged (4): Heavy Strike, Cleave, Knockback Strike, Swing Through on Kill.

### Polearm
| ability | old effect | new effect |
|---|---|---|
| Bleeding Thrust | Bleed | 🩸 ⌈25%⌉×3 |

Unchanged (8): Thrust, Back-Rank Thrust, Advancing Lunge, Retreating Jab, Pulling Strike, Pushing Strike, Advancing Back-Rank Thrust, Advancing Hook Lunge.

### Weapon and Shield
| ability | old effect | new effect |
|---|---|---|
| Taunt and Shield | Taunting 2 rounds; 40% shield | 🎭 Taunt 2 turns; 40% shield |
| Brace | Braced 2 rounds | 2 🛡 Block |
| Taunting Strike | Taunting 1 round | 🎭 Taunt 1 turn on you |
| Stunning Shield Bash | Stun | 💫 Stun |

Unchanged (5): Strike, Shield Self, Shield Ally, Knockback Shield Bash, Shield All Allies.

### Dual Wield
| ability | old effect | new effect |
|---|---|---|
| Deep Bleeding Cut | strong Bleed (50% hit) | 🩸 ⌈80%⌉×3 (= 40% of a standard hit) ⚑F5 |
| Bleeding Cut | Bleed | 🩸 ⌈25%⌉×3 |
| Burst Bleed | takes all remaining Bleed now, Bleed ends | takes the sum of potency × count of every 🩸 instance now; all end |

Unchanged (5): Twin Strike, Heavy Slash and Fall Back, Heavy Slash and Step In, Strike the Bleeding (any 🩸 instance), Spinning Slash and Step.

### Single Weapon
| ability | old effect | new effect |
|---|---|---|
| Strike and Riposte | Riposte, 1 charge | ↩ Riposte 60% for 1 turn ⚑F12 |
| Riposte Stance | 30% shield; Riposte, 2 charges | 30% shield; ↩ Riposte 60% for 2 turns ⚑F12 |

Unchanged (6): Slash, Rank-Adapting Strike, Advancing Lunge, Strike and Shield, Strike and Fall Back, Reaching Thrust.

### Unarmed
| ability | old effect | new effect |
|---|---|---|
| Grapple | Grappled | 2 ✊ Grappled |
| Weakening Blow | Weakened | 2 🥀 Weak |
| Stunning Punch | Stun | 💫 Stun |
| Grapple Slam | vs Grappled: Stun, Grapple ends | vs ✊ Grappled: 💫 Stun (Stun %), all Grappled copies end |

Unchanged (4): Punch, Knockback Kick, Far Knockback Throw, Strike the Grappled.

### Shooting
| ability | old effect | new effect |
|---|---|---|
| Bleeding Shot | Bleed | 🩸 ⌈25%⌉×3 |
| Slowing Shot | Slowed | 2 ⏪ Slow |

Unchanged (5): Aimed Shot, Back-Rank Shot, Close Shot, Volley, Ricochet Shot.

### Throwing
| ability | old effect | new effect |
|---|---|---|
| Bleeding Throw | Bleed | 🩸 ⌈25%⌉×3 |
| Poison Throw | Poison | ☠ ⌈25%⌉×3 |

Unchanged (6): Throw, Throw and Fall Back, Throw and Step In, Three-Foe Throw, Deep Throw and Step, Leap and Throw.

### Fire
| ability | old effect | new effect |
|---|---|---|
| Close Fire Spray | Burn | 🔥 ⌈25%⌉×3 |
| Fire Bolt | Burn | 🔥 ⌈25%⌉×3 |
| Strong Burn | strong Burn (40% hit) | 🔥 ⌈100%⌉×3 (= 40% of a standard hit) ⚑F5 |
| Close Fire Sweep | Burn | 🔥 ⌈25%⌉×3 (all) |
| Heavy Close Fire Strike | Burn | 🔥 ⌈25%⌉×3 |
| Back-Rank Fire Lash | Burn | 🔥 ⌈25%⌉×3 |
| Cauterize Wounds | removes Bleed, Poison and Burn | removes every 🩸 ☠ 🔥 instance |
| Fireball | Burn | 🔥 ⌈25%⌉×3 (all) |
| Detonate Burn | takes all remaining Burn now, Burn ends | takes the sum of potency × count of every 🔥 instance now; all end |

Unchanged (0).

### Frost
| ability | old effect | new effect |
|---|---|---|
| Strong Chill | strong Chilled (50% hit) | ❄ ⌈80%⌉×3 (= 40% of a standard hit) ⚑F5 |
| Chilling Lance | Chilled | ❄ ⌈25%⌉×3 |
| Freezing Blast | Stun | 💫 Stun |
| Chilling Ice Shield | foes that hit you are Chilled | new state Frostguard 3 turns: each foe that attacks you gets ❄ ⌈25%⌉×3 (flipped at cast) ⚑F19 |
| Chill Into Shield | removes Chilled from every foe; 20% shield per Chilled removed | removes every ❄ instance from every foe; 20% shield per instance removed |

Unchanged (3): Ice Shard, Ice Shield, Frost Strike and Shield.

### Lightning
| ability | old effect | new effect |
|---|---|---|
| Shocking Spark | light Shocked | ⚡ ⌈15%⌉ |
| Arcing Bolt | Shocked on the main target | ⚡ ⌈25%⌉ on the main target |
| Close Shock | Shocked | ⚡ ⌈25%⌉ |
| Twin Bolt | Shocked | ⚡ ⌈25%⌉ (all) |
| Lightning Bolt | Shocked | ⚡ ⌈25%⌉ |
| Shock All Foes | Shocked | ⚡ ⌈25%⌉ (all) |
| Spread Shock | the foe's Shocked also lands on its neighbours | its hit cashes the foe's ⚡ instances; copies of them (as they stood) land on the foes next to it |

Unchanged (1): Chain Lightning.

### Holy
| ability | old effect | new effect |
|---|---|---|
| Bless Ally | Blessed until its next flip | 1 🍀 Blessed ⚑F44 |
| Cleanse Ally | removes every negative status | removes every bad token, bad state and stack instance |
| Cleanse All Allies | removes one negative status from each | removes one bad status from each (one token kind, one state or one stack kind) ⚑F14 |
| Bless All Allies | Blessed until each one's next flip | 1 🍀 Blessed (all) ⚑F44 |
| Cash In Blessings | heals 25% per Blessed flip; Blessed ends | heals 25% per 🍀 copy (either tier); all Blessed end |

Unchanged (5): Smite, Shield Strike, Heal Ally, Heal All Allies, Shield Ally.

### Dark
| ability | old effect | new effect |
|---|---|---|
| Curse of Weakness | strong Weakened | 2 🥀 Weak+ |
| Curse of Exposure | strong Exposed | 2 🎯 Vulnerable+ |
| Curse of Marking | strong Mark | ⊕ Marked 3 turns (states have no tier: +1 turn) ⚑F11 |
| Blinding Curse | 30% Chaos; Blinded | 30% Chaos; 2 🕯 Cursed |
| Triple Curse | Weakened, Exposed and Slowed | 2 🥀 Weak, 2 🎯 Vulnerable, 2 ⏪ Slow (each rolls) |
| Weaken All Foes | Weakened | 2 🥀 Weak (all) |
| Consume Curses | 40% more per debuff on the foe; debuffs end | 40% more per bad status kind on the foe; all its bad tokens and states end ⚑F14 |

Unchanged (3): Shadow Bolt, Dark Heal, Dark Heal All Allies.

### Defender
| ability | old effect | new effect |
|---|---|---|
| Guard Ally | Guarded 2 rounds | 🤝 Guarded 2 turns (you guard it) |
| Taunt | Taunting 2 rounds | 🎭 Taunt 2 turns |
| Shield and Guard Ally | 40% shield; Guarded 2 rounds | 40% shield; 🤝 Guarded 2 turns |
| Shield Self and Taunt | 60% shield; Taunting 1 round | 60% shield; 🎭 Taunt 1 turn |
| Brace and Taunt | Taunting 2 rounds; Braced | 🎭 Taunt 2 turns; 2 🛡 Block |
| Hardening Guard | Guarded 2 rounds; 20% shield per hit taken for it | 🤝 Guarded 2 turns; 20% shield per attack you take for it |

Unchanged (2): Shield Ally, Shield All Allies.

### Berserk
| ability | old effect | new effect |
|---|---|---|
| Blood Rage | 20% HP; Raging 3 rounds | 20% HP; 3 💪 Strength ⚑F8 |
| Battle Trance | Raging 1 round; Exposed until your next turn | 1 💪 Strength; 1 🎯 Vulnerable on you ⚑F7 |
| Reckless Strike | Exposed until your next turn | 1 🎯 Vulnerable on you ⚑F7 |
| Blood Rage and Haste | 20% HP; Raging and Haste | 20% HP; 2 💪 Strength, 2 ⏩ Haste ⚑F8 |
| Bloodthirst | 3 rounds: attacks heal 15% of damage | new state Leech 3 turns: your attacks heal 15% of the damage ⚑F17 |
| Catch Breath | 40% heal; your Raging ends | 40% heal; all your 💪 Strength copies end |
| Wounded Fury | Raging, stronger the more HP lost | 💪 Strength, 1 copy + 1 per third of HP lost (cap 3) ⚑F9 |

Unchanged (2): Feeding Strike, Bloody Three-Foe Whirl.

### Executioner
| ability | old effect | new effect |
|---|---|---|
| Emboldening Kill | on a kill, Emboldened | on a kill, 1 💪 Strength |
| Hastening Kill | on a kill, Haste | on a kill, 2 ⏩ Haste |

Unchanged (6): Finishing Blow, Strike the Weakest, Reaching Execution, Steep Finishing Blow, Two-Foe Finishing Blow, Execute Outright.

### Survivor
| ability | old effect | new effect |
|---|---|---|
| Regenerate | strong Regen | 💚 ⌈25%⌉×3 |
| Cleanse Self | removes every negative status | removes every bad token, bad state and stack instance on you |
| Brace | Braced 2 rounds | 2 🛡 Block |
| Adrenaline Rush | Haste and Emboldened | 2 ⏩ Haste, 1 💪 Strength |
| Regenerate and Brace | Regen and Braced | 💚 ⌈15%⌉×3, 2 🛡 Block |
| Shrug Off and Heal | 30% heal per status removed; removes every negative status | removes every bad status; 30% heal per bad status kind removed ⚑F14 |

Unchanged (3): Heal Self, Steel Yourself, Desperate Heal.

### Precision
| ability | old effect | new effect |
|---|---|---|
| Lucky Flips | Blessed, 2 flips | 2 🍀 Blessed |
| Sharpen | Keen | 1 🗡 Keen |
| Clear Sight | removes Blinded; Blessed, 1 flip | removes your 🕯 Cursed (both tiers); 1 🍀 Blessed |
| Sharpen Ally | Keen | 1 🗡 Keen |
| Lucky Flips and Sharpen | Blessed, 3 flips; Keen | 3 🍀 Blessed, 1 🗡 Keen |
| Bless Ally | Blessed, 2 flips | 2 🍀 Blessed |
| Certain Crit | your next action crits | 1 🗡 Keen+ (your next attack crits) |

Unchanged (0).

### Warfare
| ability | old effect | new effect |
|---|---|---|
| Move Ally | forward: Emboldened; back: Braced | forward: 1 💪 Strength; back: 2 🛡 Block |
| Swap Allies | both gain Haste | 2 ⏩ Haste each |
| Mark Target | Mark | ⊕ Marked 2 turns ⚑F11 |
| Order Armor Break | Sundered | 2 🎯 Vulnerable ⚑F6 |
| Order Flank | Emboldened and Haste | 1 💪 Strength, 2 ⏩ Haste |
| Weaken All Foes | Weakened | 2 🥀 Weak (all) |
| Haste All Allies | Haste | 2 ⏩ Haste (all) |

Unchanged (1): Order Fall Back.

### Leadership
| ability | old effect | new effect |
|---|---|---|
| Embolden Ally | Emboldened | 1 💪 Strength |
| Brace Ally | Braced | 2 🛡 Block |
| Embolden Self and Ally | Emboldened | 1 💪 Strength each |
| Embolden All Allies | Emboldened, 1 attack | 1 💪 Strength (all) |
| Brace All Allies | Braced | 2 🛡 Block (all) |
| Embolden and Calm All Allies | Emboldened; others lose a little stress | 1 💪 Strength (all); others lose a little stress |

Unchanged (2): Calm Ally, Order Ally to Act Again.

### Performance
| ability | old effect | new effect |
|---|---|---|
| Haste Song | Haste | 2 ⏩ Haste |
| Emboldening Song | Emboldened | 1 💪 Strength |
| Regen Song | Regen | 💚 ⌈15%⌉×3 |
| Slowing Note | Slowed | 2 ⏪ Slow |
| Haste All Allies | Haste | 2 ⏩ Haste (all) |
| Regen All Allies | Regen | 💚 ⌈15%⌉×3 (all) |
| Haste and Regen All Allies | Haste and Regen | 2 ⏩ Haste, 💚 ⌈15%⌉×3 (all) |

Unchanged (3): Calming Song, Encore, Ally Acts Again.

### Animal Companion
| ability | old effect | new effect |
|---|---|---|
| Pet Weakening Attack | Weakened | 2 🥀 Weak |
| Pet Slowing Attack, Long Range | Slowed | 2 ⏪ Slow |
| Pet Bleeding Attack | Bleed | 🩸 ⌈25%⌉×3 |
| Pet Poison Attack | Poison | ☠ ⌈25%⌉×3 |
| Pet Marks Foe | Mark | ⊕ Marked 2 turns ⚑F11 |
| Pet Stunning Attack | Stun | 💫 Stun |

Unchanged (7): Pet Attack Short Range, Pet Attack Mid Range, Pet Shields You, Pet Pulling Attack, Pet Heals Ally, Pet Comforts Ally, Pet Three-Foe Attack.

### Dirty Fighting
| ability | old effect | new effect |
|---|---|---|
| Blinding Dust | Blinded | 2 🕯 Cursed |
| Weakening Cut | Weakened | 2 🥀 Weak |
| Mark Target | Mark | ⊕ Marked 2 turns |
| Strike the Debuffed | 40% more per debuff on the foe | 40% more per bad status kind on the foe ⚑F14 |
| Stunning Flash | Stun | 💫 Stun |
| Slowing Trip | Slowed | 2 ⏪ Slow |
| Exposing Strike | Exposed | 2 🎯 Vulnerable |

Unchanged (1): Yank Forward.

### Retaliation
| ability | old effect | new effect |
|---|---|---|
| Riposte Stance | Riposte, 2 charges | ↩ Riposte 60% for 2 turns ⚑F12 |
| Strike and Riposte | Riposte, 1 charge | ↩ Riposte 60% for 1 turn ⚑F12 |
| Grow Angry When Hit | each hit you take until your next turn makes you Emboldened | new state Vengeful 1 turn: each attack you take gives 1 💪 Strength ⚑F20 |
| Taunt and Riposte | Taunting 1 round; Riposte, 1 charge | 🎭 Taunt 1 turn; ↩ Riposte 60% for 1 turn ⚑F12 |
| Brace and Riposte | 30% shield; Braced; Riposte, 1 charge | 30% shield; 2 🛡 Block; ↩ Riposte 60% for 1 turn ⚑F12 |
| Unleash Ripostes | 50% more per Riposte charge; charges end | 50% more per Riposte turn left; Riposte ends ⚑F13 |

Unchanged (2): Payback Strike, Strike Back at Attacker.

### Stealth
| ability | old effect | new effect |
|---|---|---|
| Hide | Hidden | 🌑 Stealth 3 turns ⚑F15 |
| Ambush Strike | 160% instead while Hidden | 160% instead while in 🌑 Stealth ⚑F15 |
| Ambush Shot | 150% instead while Hidden | 150% instead while in 🌑 Stealth ⚑F15 |
| Hide and Fall Back | Hidden; step back 1 | 🌑 Stealth 3 turns; step back 1 ⚑F15 |
| Hide and Step | Hidden; step 1 | 🌑 Stealth 3 turns; step 1 ⚑F15 |
| Lasting Hide | Hidden, lasts through one attack | 🌑 Stealth 3 turns; survives your first damaging action ⚑F15 |
| Ambush and Stay Hidden | 140% while Hidden; on a kill, stay Hidden | 140% while in 🌑 Stealth; on a kill, Stealth stays ⚑F15 |
| Ambush Anywhere | while Hidden: any foe, 140% | while in 🌑 Stealth: any foe, 140% ⚑F15 |

Unchanged (0).

### Doctor
| ability | old effect | new effect |
|---|---|---|
| Bandage Ally | Regen; removes Bleed | 💚 ⌈15%⌉×3; removes every 🩸 instance |
| Cure Damage Statuses | removes Poison, Bleed and Burn | removes every ☠ 🩸 🔥 instance |
| Cure Debuffs | removes Stun, Slowed, Blinded and Weakened | removes 💫 Stun and every ⏪ Slow, 🕯 Cursed, 🥀 Weak copy (both tiers) |
| Poison Cut | Poison | ☠ ⌈25%⌉×3 |
| Instant Regen | heals all remaining Regen now; Regen ends | heals the sum of potency × count of every 💚 instance now; all end |

Unchanged (4): Heal Ally, Triage Heal, Big Heal Kit, Heal All Allies.

### Alchemy
| ability | old effect | new effect |
|---|---|---|
| Poison Flask | strong Poison (50% hit) | ☠ ⌈80%⌉×3 (= 40% of a standard hit) ⚑F5 |
| Armor-Breaking Acid | strong Sundered | 2 🎯 Vulnerable+ ⚑F6 |
| Blinding Powder | Blinded and Weakened | 2 🕯 Cursed, 2 🥀 Weak |
| Fire Bomb | Burn | 🔥 ⌈25%⌉×3 (all) |
| Regen and Haste Potion | strong Regen and Haste | 💚 ⌈25%⌉×3, 2 ⏩ Haste |
| Poison All Foes | Poison | ☠ ⌈25%⌉×3 of a 100% flip (all) |
| Burst Poison | takes all remaining Poison now; Poison ends | takes the sum of potency × count of every ☠ instance now; all end |

Unchanged (1): Healing Potion.

### Concentration
| ability | old effect | new effect |
|---|---|---|
| Empower Next Action | Empowered: next action 60% more power | 1 💪 Strength ⚑F10 |
| Slow Heavy Empower | Empowered at 100%; you act last next round | 1 💪 Strength+; 1 ⏪ Slow on you ⚑F10 |
| Lengthen Next Statuses | your next action's statuses get +1 count | new token Lingering: your next action's stacks +1 count, tokens +1 copy, states +1 turn ⚑F21 |
| Quickened Mind | Haste 2 rounds | 2 ⏩ Haste |
| Calm Focus | Braced 2 rounds | 2 🛡 Block |
| Sharp Focus | Emboldened, 2 attacks | 2 💪 Strength |
| Focused Flow | Haste and Emboldened | 2 ⏩ Haste, 1 💪 Strength |
| Repeat Next Action | your next action fires twice | new token Echo: your next action fires twice ⚑F21 |

Unchanged (1): Cut Cooldowns.

### Carousing
| ability | old effect | new effect |
|---|---|---|
| Stress-Proof Drink | no stress 3 rounds; then Weakened 1 round | new state Steeled 3 turns (no stress); when it ends, 1 🥀 Weak ⚑F16 ⚑F18 |
| Emboldening Drink | Emboldened, 3 attacks; then Slowed 1 round | 3 💪 Strength; when the last goes, 1 ⏪ Slow ⚑F16 |
| Bracing Painkiller | Braced 3 rounds; then Weakened 1 round | 3 🛡 Block; when the last goes, 1 🥀 Weak ⚑F16 |
| Haste Stimulant | Haste and Emboldened; then Weakened 2 rounds | 2 ⏩ Haste, 1 💪 Strength; when the Haste goes, 2 🥀 Weak ⚑F16 |
| Fire Breath | 100% Fire; Burn | 🔥 ⌈25%⌉×3 |
| All-Out Bender | Emboldened, Haste and Braced 3 rounds; then lose your next turn | 3 💪 Strength, 3 ⏩ Haste, 3 🛡 Block; when the Block goes, 💫 Stun on you ⚑F16 |

Unchanged (2): Bottle Strike, Healing Flask for Ally.

### Beast Blood
| ability | old effect | new effect |
|---|---|---|
| Bleeding Bite | Bleed | 🩸 ⌈25%⌉×3 |
| Mark Prey | Mark | ⊕ Marked 2 turns |
| Slowing Bite | Slowed | 2 ⏪ Slow |
| Strike the Marked Prey | 80% more against a Marked foe | 80% more against a ⊕ Marked foe |
| Beast Healing | Regen 3 rounds | 💚 ⌈15%⌉×3 |
| Weakening Howl | Weakened | 2 🥀 Weak (all) |
| Pounce on the Marked Prey | only the Marked foe, any rank | only the ⊕ Marked foe, any rank |

Unchanged (2): Claw, Pounce.

### Ancient Blood
Bloodline status (baseline CALLS): Fire → 🔥 ⌈25%⌉×3 · Frost → ❄ ⌈25%⌉×3 · Lightning → ⚡ ⌈25%⌉ · Chaos → 2 🥀 Weak ⚑F22.

| ability | old effect | new effect |
|---|---|---|
| Short Breath | its status | the bloodline status ⚑F22 |
| Hardened Scales | Braced 2 rounds | 2 🛡 Block |
| Wide Breath | its status | the bloodline status (all) ⚑F22 |
| Long Breath | its status | the bloodline status ⚑F22 |
| Shed Skin | removes every debuff; Exposed until your next turn | removes every bad token, bad state and stack instance; 1 🎯 Vulnerable on you ⚑F7 |
| Emboldening Roar | Emboldened 2 rounds | 2 💪 Strength |
| Blood-Fed Breath | its status; 15% HP | the bloodline status (all); 15% HP ⚑F22 |
| Stunning Roar | Stun | 💫 Stun |
| Any-Element Breath | that element's status | the picked element's status, as above ⚑F22 |

Unchanged (1): Dragon Blood Mending.

**Totals:** 267 abilities: 172 translated, 95 unchanged; 56 carry an ability-specific flag.

## Effects list (E-0007 brainstorm.md §Effects list, baseline NEW_STATUSES)

| old | old rule | new |
|---|---|---|
| Bleed / Poison / Burn | damage each round, count in rounds | 🩸 ☠ 🔥 stack ⌈25%⌉×3, ticks each time the holder acts (D-0191) |
| Shocked | next hit deals more, count in hits | ⚡ stack: next direct hit +potency, then ends (D-0193) |
| Chilled | open (acts later) | ❄ stack: cuts each hit of the holder's damaging action by potency, count −1 (D-0194) |
| Stun | loses next turn; always limited, single target | 💫 token cap 1, ⏱; still always limited and single target |
| Mark | allies deal more to it | ⊕ Marked state, payoff only (D-0184) ⚑F11 |
| Sundered | Physical defense down | 🎯 Vulnerable ⚑F6 |
| Exposed | takes more damage | 🎯 Vulnerable |
| Weakened | deals less damage | 🥀 Weak |
| Slowed / Haste | acts later / earlier | ⏪ Slow / ⏩ Haste, ⏱, cancel each other |
| Blinded | worse heads chance (no misses) | 🕯 Cursed: −15 heads; on a foe, misses 15% (D-0184/0185) |
| Staggered | acts last, takes more | ⏪ Slow + 🎯 Vulnerable on self |
| Emboldened | attacks deal more, count in attacks | 💪 Strength |
| Blessed | better heads, count in flips | 🍀 Blessed, spent per attack ⚑F44 |
| Riposte | strikes back, count in charges | ↩ Riposte state, potency %, turns ⚑F12 |
| Regen | heals each round | 💚 stack, heals first (D-0192) |
| Braced | takes less damage | 🛡 Block |
| Taunting | foes target you first | 🎭 Taunt state |
| Guarded | the guard takes its hits; one guard per ally | 🤝 Guarded state, one guard at a time |
| Raging | attacks deal much more | 💪 Strength ⚑F8 |
| Keen | next attack crits more often | 🗡 Keen (+25% crit) |
| Empowered | next action more power | 💪 Strength ⚑F10 |
| Grappled | can't move or be moved | ✊ Grappled token, ⏱ |
| Hidden | targeted last; ends when you deal damage | 🌑 Stealth state ⚑F15 |
| "debuffs flip coins to land" | skill flip (D-0115) | removed: stacks always land, tokens on % (D-0178) |

## Mods (E-0007 brainstorm.md §Mod catalog, §Buff mods)

| mod | old effect | new effect |
|---|---|---|
| Bleeding / Poisoning / Burning / Chilling | inflicts that status, worth ~10% of the damage | adds 🩸 / ☠ / 🔥 / ❄ ⌈10%⌉×3, always lands ⚑F29 |
| Shocking | inflicts Shocked, ~10% | adds ⚡ ⌈10%⌉ ⚑F29 |
| Debuffing | one debuff from the effects list; 50% reduced damage; single target | one bad token (Weak, Vulnerable, Cursed, Slow, a type Vulnerability, Festering) at 2 copies, or ⊕ Marked 2 turns; lands on %; rest unchanged |
| Stunning | stun; +1 cd on a 0-cd ability | 💫 Stun on Stun %; +1 cd |
| Hastening / Emboldening / Blessed (heal) | gives the target Haste / Emboldened / Blessed | 2 ⏩ Haste / 1 💪 Strength / 1 🍀 Blessed on the target |
| Swift (self buff) | gives you a buff | 2 ⏩ Haste on you; "any buff" = one good token at its default copies |
| Purifying | removes every negative status | removes every bad token, bad state and stack instance on the target |
| Regenerating (heal) | part of the heal later as regen, more in total | part of the heal becomes a 💚 instance (count 3), more in total |
| Opportunist | more damage on a foe with any status | any token, state or stack |
| Remedial | more healing on an ally with any negative status | any bad token, bad state or stack |
| Composed | softens its self-debuff | drops one token from its self-drawback (Staggered → Slow only) |
| Potent | its statuses are stronger | stacks ×1.5 potency; tokens give their plus tier (none: +1 copy); states ×1.5 potency or +1 turn |
| Lingering | its statuses +1 count; rare, lots of cd | stacks +1 count, tokens +1 copy, states +1 turn; rare, lots of cd |
| Lucky | +5% heads chance | +5 points heads, so more stack potency; on a token-only card +5% land |
| Consistent | reroll a bad flip once | rerolls a bad potency flip; on a token-only card +10% land ⚑F26 |
| Gamble | all heads or all tails; damage and heals only | same; on a stack card the potency is now all-or-nothing too ⚑F27 |
| Reckless | 15% more power; take 15% more until your next turn | 15% more power; 1 🎯 Vulnerable on you ⚑F28 |
| Ponderous | more power; you act last | more power; 1 ⏪ Slow on you |
| Double Strike / Echo | small chance to fire again | same; the repeat's statuses are new instances / copies |
| Lasting (Bless) | +1 count; lots of cd | +1 🍀 copy (cap 3); lots of cd |
| Self-blessing (Bless) | you get it too | you get the same 🍀 copies |
| Hastening / Emboldening / Regenerating (Bless) | extra buff on the target | 2 ⏩ Haste / 1 💪 Strength / 💚 ⌈15%⌉×3 |

Unchanged (39): Fiery, Frosty, Charged, Dark, Brutal, Heavy, Guarding, Vampiric, Empathic, Overflow, Advancing, Retreating, Rallying, Sheltering, Reaching, Footwork, Executing, Opening Blow, Triage, Comforting, Desperate, Fresh, Haunted, Serene, Crushing, Wild, Unsteady, Fraught, Blood Price, Transfusion, Unique, Soothing, Calming, Quick, Measured, Splitting, Splitting (heal), Well-stocked, Mending. (26 translated.)

## Foes (E-0012 sim)

Foe stacks have a fixed potency (foes don't flip): ⌈35%⌉ of the foe's actual hit (`K.dot`), light ×0.6 (⌈21%⌉), strong ×1.6 ⚑F38. Foe Regen ⌈10%⌉ of a standard foe HP ×3 (`K.regen`); foe Riposte 50% (`K.riposte`). Foe bad tokens land at 60% − the merc's Debuff resistance; Stun 60% − Stun resistance. Human foes use the merc rows above with these numbers.

### Foe skills (FOE_SKILLS)
| ability | old effect | new effect |
|---|---|---|
| Gaze of Doubt (Horror) | 40%; Blinded | 40%; 2 🕯 Cursed |
| Swarm Bite (Swarm) | light Bleed | 🩸 ⌈21%⌉×3 |
| Venom Bite / Spit Venom (Venom) | Poison | ☠ ⌈35%⌉×3 |
| Numbing Sting (Venom) | Slowed | 2 ⏪ Slow |
| Blight Cloud (Venom) | light Poison, all | ☠ ⌈21%⌉×3 (all) |
| Bone Bash (Undeath) / Stomp (Brute) | Stun, cd 3 | 💫 Stun, cd 3 |
| Guard the Fallen (Undeath) | Guarded 2 | 🤝 Guarded 2 turns on the ally |
| Bellow (Brute) | stress; Slowed, all | stress; 2 ⏪ Slow (all) |
| Prey Strike / Prey Shot (Hunt) | 80% more vs Mark | 80% more vs ⊕ Marked |

Unchanged (14): Dread Whisper, Wail, Haunting Touch, Nibble, Skitter Strike, Grave Slash, Rattling Sweep, Bone Shield, Unholy Mend, Death Knell, Slam, Sweep, Call Fodder, Hex Bolt.

### Foe mods (MODS), families, bosses, riders, constants
| source | old | new |
|---|---|---|
| Warded (mod) | +25 defense vs Fire, Frost, Lightning, Chaos | +25% Defense for those 4 types, now also cutting 🔥 ❄ ⚡ ☠ potency (D-0180) ⚑F31 |
| Armored (mod) | +25 Physical defense | +25% Physical Defense, now also cutting 🩸 potency |
| Regenerating (mod) | heals 10% of a standard foe HP each turn; halved under Bleed or Burn | a permanent 💚 ⌈10%⌉ of standard foe HP (no count), healing first each time it acts; halving kept as the mod's line ⚑F33 |
| Riposting (mod) | strikes back at the first hit each round, 25% of its hit | ↩ Riposte 25%, re-given for 1 turn at each of its turn starts ⚑F30 |
| Steadfast (mod) | Stun resist +30%; a landed Stun becomes Slowed half the time | +30% Stun resistance; a landed 💫 becomes 1 ⏪ Slow half the time |
| Charging (mod) | a landed stun interrupts the Charged Blow | a landed 💫 interrupts it (unchanged) |
| Hasted, Brutal, Vampiric, Volatile, Splitting, Commander, Mender, Bulwark, Dreadful, Enraged, Executioner, Relentless, Treasure | no status | unchanged |
| Undead (family) | Bleed 75%, Poison 75% resist; Unfeeling: Stun +25% | no per-status resist slot (D-0180); Stun +25% stays ⚑F32 |
| Constructs (family) | Bleed 50%, Poison 75% resist | same gap ⚑F32 |
| Beasts (family) | 25% more vs Bleeding mercs | 25% more vs a merc holding any 🩸 instance |
| family `def` (all) | % per type, direct hits only | same % now also cuts that type's stacks (D-0180); snap to 25% steps (D-0177) |
| boss `phase` | cleansed; Raging 20% / 35% for the fight | cleansed of bad statuses; a phase stat "deals 20% / 35% more", not a token ⚑F36 |
| boss `core` | Guard gives Guarded n 1 each round | the Guard gives 🤝 Guarded 1 turn each round |
| boss Stun | `bossStunResist` 30%; a landed stun interrupts the shown big move | 50% Stun resistance (statuses.md); interrupt kept |
| `stunResist` window | +100% Stun resist for 2 rounds after a stun | +50% Stun resistance per stun until the unit acts (D-0179) |
| caps | foe Defense ≤ 60%, resists ≤ 80% | Defense ≤ 90%; Debuff and Stun ≤ 75% (post-stun bonus above) (D-0179) |
| `K.chance` / `K.stunChance` | foe status lands 60% | foe token base 60% ⚑F1 |
| card rule `taunt` | Taunting comes with Braced 30% for as long | 🎭 Taunt N turns + N 🛡 Block (Block is 50%) ⚑F3 |
| card rule `exposed` | Mark → a tag + Exposed at Mark's size | dropped: Marked is payoff only (D-0184) |
| skin FLAVORS | Physical+Bleed, Fire+Burn, Frost+Chilled, Lightning+Shocked, Chaos+Poison, Chaos+Weakened | +🩸, +🔥, +❄, +⚡, +☠ (stacks, always land), Chaos+🥀 Weak (token, lands on %) |
| skin RIDER / DEBUFFS | debuff-swap menu Weakened, Blinded, Chilled, Exposed, Slowed; prices per 2 rounds × 60% land | swap menu 🥀 Weak, 🕯 Cursed, 🎯 Vulnerable, ⏪ Slow (❄ leaves: a stack, priced like a DoT rider) ⚑F35 |
| statuses.mjs Guarding, StunResist | engine markers | folded into 🤝 Guarded and the consecutive-stun rule |
| statuses.mjs Resolved, Breakdown | stress outcomes | unchanged (stress layer, not a status) |
| statuses.mjs Leech, Steeled, Frostguard, Vengeful, Lingering, Echo | sim-only statuses | new states / tokens ⚑F17 to F21 |

## Flags

General:
- **F1** Token base land chance is unruled. Proposed: merc cards 100%, foe cards 60% (E-0012 `K.chance`), Stun the same bases minus Stun resistance.
- **F2** Cards that give no number use E-0012's defaults (2 copies of most debuffs, Block and Haste; 1 Strength, Blessed, Keen; states 2 turns, Stealth 3). Proposed: confirm, or 1 copy as DD2 does.
- **F3** Token sizes jumped: Strength +50% (Emboldened was 25%, Raging 40%), Vulnerable +50% (Exposed 20%), Weak −50% (25%), Block −50% (Braced 25–30%). Proposed: re-run E-0012's status value check before pricing cards.
- **F4** Sizing a DoT from the actual hit (rule) instead of a 100% hit (E-0012 `dotShare`) cuts DoT on low-power cards by 40–60% (Bleeding Throw 60%, Pet Poison Attack 50%, Poison Cut 40%, area cards). Proposed: accept, since status mods scale with the hit too.

Abilities:
- **F5** Strong stacks on low-power cards (Deep Bleeding Cut, Strong Burn, Strong Chill, Poison Flask) at ⌈40%⌉ of their small hit would be worse than the plain cards. Written at a stated % so the potency stays 40% of a standard hit; confirm.
- **F6** Sundered → Vulnerable loses "armor break", which D-0180 names as the answer to armor. Proposed: Armor-Breaking Strike, Order Armor Break and Armor-Breaking Acid give Physical Vulnerability (−50% Physical Defense, Acid the + tier) instead.
- **F7** Self-drawbacks "until your next turn" (both Reckless Strikes, Battle Trance, Shed Skin, Three-Foe Cleave) become tokens that last until spent or for 3 turns. Proposed: accept (DD2 works this way).
- **F8** Raging and Emboldened merge into Strength, so Berserk loses its own buff. Proposed: Raging → Strength+ (Blood Rage 3 Strength+, Blood Rage and Haste 2 Strength+, Battle Trance 1 Strength+).
- **F9** Wounded Fury ("stronger the more HP lost") can't scale smoothly as a token. Proposed: 1 Strength + 1 per third of HP lost (cap 3).
- **F10** Empowered boosted any action, heals and shields included; Strength boosts damage only. Proposed: a new Empowered token (+50% power on the next action of any kind, Empowered+ +75%).
- **F11** Mark no longer adds damage taken (D-0184), so Mark-only cards in skills with no payoff (Warfare Mark Target, Pet Marks Foe, Curse of Marking) do nothing alone. Proposed: give Warfare, Animal Companion and Dark one Marked payoff each.
- **F12** Riposte charges became turns, so a Riposte now strikes back at every attack while it lasts instead of once per charge. Proposed: keep 60% for 1-turn Ripostes and cut 2-turn ones to 40%.
- **F13** Unleash Ripostes counted charges, which no longer exist. Proposed: 50% more per Riposte turn left, then Riposte ends.
- **F14** "Per debuff" counts (Consume Curses, Strike the Debuffed, Shrug Off and Heal, Cleanse All Allies' "one") would explode now that tokens have copies and stacks never merge. Proposed: each token kind (all tiers and copies), each bad state and each stack kind counts as 1.
- **F15** Hidden ended when you dealt damage; Stealth in statuses.md doesn't. Proposed: Stealth ends when the holder deals damage (Lasting Hide survives the first), or every Ambush card is spammable.
- **F16** The Carousing hangovers ("then X") ran on round timers, and tokens are spent per use. Proposed: the hangover lands when the buff's last copy is spent or expires, or when the state ends.
- **F17** Bloodthirst needs a new state, Leech (3 turns: your attacks heal 15% of the damage). Proposed: add it to the state list.
- **F18** Stress-Proof Drink needs a new state, Steeled (3 turns: you gain no stress). Proposed: add it to the state list.
- **F19** Chilling Ice Shield needs a new state, Frostguard (3 turns, E-0012's length: each attacker gets ❄ ⌈25%⌉×3). Proposed: add it to the state list.
- **F20** Grow Angry When Hit needs a new state, Vengeful (1 turn: each attack you take gives 1 Strength). Proposed: add it to the state list.
- **F21** Lengthen Next Statuses and Repeat Next Action need new tokens: Lingering (your next action's stacks +1 count, tokens +1 copy, states +1 turn) and Echo (your next action fires twice). Proposed: add both to the token list.
- **F22** The Chaos bloodline breathes Weak (a token that rolls to land) while the other bloodlines breathe their type's stack, and mercs.md says one status per damage type, Chaos → Poison. Proposed: Chaos breath leaves ☠ Poison.
- **F44** Blessed is spent on attacks only, so Bless on a healer or support never helps its heal or shield flips. Proposed: Blessed is spent on any action that flips coins.

Mods:
- **F26** Consistent's reroll would make a failed 90% land roll near-certain on a token-only card. Proposed: +10% land instead (the rate D-0197 gives one coin).
- **F27** Gamble was barred from accuracy, but stack potency isn't accuracy now, so a Gamble stack card is all-or-nothing. Proposed: allow it.
- **F28** Reckless's "take 15% more until your next turn" becomes 1 Vulnerable (+50% on the next hit). Proposed: accept the bigger, single-hit drawback.
- **F29** The status mods were "worth ~10% of the damage", total or per tick unclear. Written as ⌈10%⌉×3 (about 30% total); confirm.

Foes:
- **F30** Riposting renewed as a state strikes back at every attack, not just the first each round. Proposed: lower it to 15%, or keep "first attack each round" as the mod's own line.
- **F31** The foe mod Warded clashes with the 🔰 Ward token and the gear mod Warded. Proposed: rename the foe mod Spellproof.
- **F32** Undead and Constructs had per-status resists (Bleed, Poison) that have no slot after D-0180/D-0181. Proposed: express them through the proposal §6 family table (Undead immune to Chaos, Constructs resist Physical), not through DoT resistance, which would also blunt Burn on Fire-weak Undead.
- **F33** Regenerating's "halved under Bleed or Burn" is a stack interaction, and D-0188 removed stack extras. Proposed: keep it as the mod's own counter-line.
- **F35** The skin rider prices assumed 2 rounds at 60% land. Proposed: re-measure for tokens spent per use and stacks that always land.
- **F36** The boss phase's "Raging n 99" can't be a token (cap 3, spent per use). Proposed: a phase stat (deals 20% / 35% more), like Enraged.
- **F38** Foe stack potency is fixed at 35% of the foe's hit (foes don't flip) against the mercs' coin-rolled 25%. Proposed: confirm.
