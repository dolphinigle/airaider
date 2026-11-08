# Combat and foes
The autobattle: a squad of 1 to 3 mercs fires two locked abilities each on cooldowns against a quest's foes, and wins by Power plus the right answers to the foes' battle mods.

Every number on this page is a starting sketch that testing may change (D-0321). Who goes on a quest, quest lines, checks, rewards and Retreat's payout: [quests.md](quests.md). Merc level, attributes, skill levels, relic slots, injury traits: [mercs.md](mercs.md). Sprites, the run screen and AI naming: [ui-ai.md](ui-ai.md).

## Pending effective-level HP refinement (D-0389)

Consolidated D-0389: mercs/Thralls keep real level/EXP, effective level = min(real, supported cap), HP uses effective level and wages real level. Per D-0390, real level never exceeds what Morale/Terror supports when levelling, and the XP bar (character and each skill) holds at most one level of overflow, then stops; earned real levels are not erased by support loss (D-0390). Skills are a separate BASE-level progression track. Current combat formulas below remain shipped baseline; new effective-HP/EXP rules are not yet implemented. Keep fewer readable normal-fight actions and longer bosses in the later fast balance pass.

## The shape of combat

- **Fights are full autobattles.** The player acts before the fight, by picking the squad and its order; inside it the only input is the Retreat button (D-0289, D-0293, D-0305).
- **A fight is mostly a Power check, with a little strategy:** more levels, more mercs or more damage solve it. On harder quests the squad must also answer the foes' battle mods, or lose (D-0293, D-0297).
- **The squad is 1, 2 or 3 mercs,** growing over the game; the quest sets the size (D-0293). Detail: [quests.md](quests.md).
- **No per-quest loadout:** the player picks mercs, never their abilities (D-0293).
- **Combat stays simple in v5:** one idea per ability, no synergies (D-0296).
- **Power is a merc's computed combat number;** most combat stats funnel into it (D-0289). It shows on the Roster and the squad picker, and picks the board's squad, whose fighting level sets the quest level ([quests.md](quests.md)). Formula: Open details.
- **A wide roster wins:** no merc answers everything, and the battle mods come in opposed pairs (Swarm / Single target, Evasive / Thorns), so no merc covers every quest (D-0293, D-0295).

## The fight, second by second

- **The fight is live, timed in seconds** (D-0293).
- **Order:** the player sets the squad's order, as in v4; the front merc is the first living one (D-0296, D-0315). Foes stand in a line too; a boss's place in it depends on the boss (D-0295).
- **Targeting is front to back** unless the ability says otherwise, for mercs and foes alike (D-0296).
- **Each equipped ability fires as soon as its cooldown is up;** the cooldown restarts when it fires (D-0293).
- **A global queue:** abilities that come up together wait in a queue and fire one after another, so animations never stack (D-0293).
- **No auto-attack.** Between abilities a merc stands still (D-0293). Every merc has two abilities, weak ones filling what its battle skills leave, so no merc stands idle (D-0331).
- **A fight ends when one side is down** (D-0315). Then the quest moves on with no click (D-0305).

## Abilities

- **A battle skill gives one ability,** rolled from that skill's pool: the engine deals three, the AI picks one; with the AI off, the engine's pick stands (D-0293, D-0294).
- **A merc has 0, 1 or 2 battle skills, one ability each, locked for life** with their mods (D-0293, D-0298).
- **Every merc has exactly 2 abilities:** each one its battle skills leave missing is a weak ability (D-0331; below).
- **An ability's level is its battle skill's effective level** × the skill's attribute factor, and scales its damage directly (D-0293, D-0297, D-0308, D-0332). Detail: [mercs.md](mercs.md).
- **One hit per use** on its target(s). The one exception is Random Hits: its %/s is split over several hits, each at its own random foe (D-0296, D-0306).
- **Hit size = the ability's %/s × its cooldown,** in units of the merc's base damage (Open details), so 100%/s on a 5s cooldown is a 500% hit (D-0306).
- **Abilities carry plain generic names** (Quick Strike, Attack All Foes); the AI renames them in game, and battle skills are skinned for the merc (D-0293, D-0296).
- **Healing is rare; damage always outpaces healing** (D-0293).
- **Attributes:** every battle skill has an attribute, three per attribute, and D-0346, D-0325's rule scales it like any skill: the ability fights at effective level × (1 + 5% × (attribute − 10)) (D-0332). On top, STR adds damage, DEX shortens cooldowns and CON adds HP, each a small 1% a point from 10 (D-0298, D-0332). The attribute is fractional (kept in tenths) and read unrounded, so STR 11.3 is +1.3% damage (D-0457). Detail: [mercs.md](mercs.md).

### Targets and shapes

| Shape | Who it hits |
|---|---|
| Single (default) | the front foe |
| Splash | the front foe, and a smaller share to every other foe |
| All | every foe |
| Two-foe | the front foe and the one behind it |
| Back line | the last foe in line |
| Random | a random living foe, rolled per hit |

The answer shapes are **Area, Random, Fast, Slow, Sure hit and Wound** (D-0296). Defense, dodge and buffs are Power, not answers (D-0294).

### The 47 abilities (data)

The ability list lives in `docs/battle-abilities.html` (its `SKILLS` array) and the build ports it to the engine's data (D-0296, D-0323). Shape per skill: `[skill, damage type, note or skill passive, abilities]`; per ability: `[name, effect text, cooldown s, worth %/s, answer shapes, tags]`. The port turns the effect text into fields: shape, %/s, splash %/s, hit count, sure hit, token and who gets it, wound seconds, passive (damage taken, dodge).

| Skill | Type | Abilities (cooldown s) |
|---|---|---|
| Two-handed | Physical | Splash Attack (6), Attack All Foes (7), Heavy Strike (12) |
| Polearm | Physical | Attack All Foes (5), Two-Foe Attack (6), Sure Strike (7) |
| Weapon and Shield | Physical | Crippling Attack: Weak+ (5), Guarding Attack: passive −10% damage taken (5), Weakening Attack: Weak on every foe (6) |
| Dual Wield | Physical | Quick Strike (2), Wounding Quick Strike (2), Random Quick Strike (1.5) |
| Single Weapon | Physical | Sure Strike (5), Evasive Attack: passive +10% dodge (5), Heavy Sure Strike (9) |
| Unarmed (passive +10% dodge) | Physical | Quick Strike (2), Heavy Strike (10), Evasive Quick Strike: passive +10% dodge (3) |
| Shooting | Physical | Heavy Sure Strike (9), Random Hits ×4 (8), Back-Line Strike, sure (7) |
| Throwing | Physical | Weakening Quick Strike: Weak (2.5), Random Hits ×3 (3.5), Crippling Attack: Weak+ (3.5) |
| Fire Magic | Fire | Splash Attack (8), Quick Strike (2), Attack All Foes (12) |
| Frost Magic | Frost | Heavy Strike (10), Weakening Attack All: Weak on each (8), Random Hits ×3 (4) |
| Lightning Magic | Lightning | Random Hits ×3 (5), Quick Strike (1.5), Random Heavy Strike (8) |
| Holy Magic | Physical | Empowering Attack: Strength on an ally (5), Rallying Attack: Strength on every ally (7), Empowering Attack All (7) |
| Dark Magic | Chaos | Wounding Attack: no heal 3s (5), Crippling Attack: Weak+ (5), Empowering Attack: Strength on self or an ally (5) |
| Animal Companion | Physical | Quick Strike (2.5), Heavy Strike (8), Empowering Attack, Weakening Attack, Random Hits ×3 (all 5) |
| Berserk (D-0333) | Physical | Mighty Attack: Strength+ on self (3), Desperate Attack: passive, below half HP all its cooldowns twice as fast (5), Mighty Bracing Attack: Strength+ and Block+ on self (8) |

Animal Companion has five abilities; the AI picks the pet and names them (D-0296). Minimum stars for battle skills: [mercs.md](mercs.md) (D-0298).

### Weak abilities (D-0331)

A merc with fewer than two battle-skill abilities fills each gap with a weak ability: a one-skill fighter gets 1, a merc with no battle skill gets 2.
- **Half budget, 50%/s; Physical; no mods.** Five generic ones, in the engine's data beside the 47:

| Ability (generic) | Cooldown | Effect | Worth |
|---|---|---|---|
| Quick Strike | 2s | 100% hit | 50%/s |
| Heavy Strike | 8s | 400% hit | 50%/s |
| Random Hits ×2 | 4s | 2 × 125% at random foes (×0.8) | 50%/s |
| Two-Foe Attack | 6s | 200% to each of the front two foes (1.5×) | 50%/s |
| Weakening Strike | 4s | 140% hit + Weak on the target | 35 + 15 = 50%/s |

- **Each is based on a non-battle skill and scales with it:** the first weak ability on the merc's highest-star non-battle skill, the second on the next (ties: higher trained level, then the skill list's order). Its level is that skill's effective level × the skill's attribute factor, as for any ability (D-0332, replacing D-0331's "without the factor").
- **Picks and names:** the engine picks a different one of the five for each weak slot and deals that slot three: its pick and two the merc's other slot doesn't hold. The AI picks one and names it from the base skill (a miner's Quick Strike might read "Pick Jab"). If the other slot's reply took that move first, the move stays and the AI's name still lands, so every weak ability carries an AI name. With the AI off, the engine's pick and the generic name stand.
- **Training:** a fight trains a weak ability's base skill at the fight's rate, as it does a battle skill; work and checks train it as before (D-0331).

## The ability budget

- **Every ability is worth 100%/s** of the merc's base damage to one foe; on budget is 85–115%/s (sketch). The 47 sit at 90–105%/s on the table (D-0306, D-0333).
- **Prices** (sketch, the balancer tunes them, never the rules) (D-0306):
  - Area: each foe hit by "every foe" counts 2×, a splash 1×, two foes 1.5×.
  - Random target ×0.8; can't be dodged ×1.1. Fast or slow costs nothing.
  - Tokens: Weak 15%/s, Weak+ 30%/s, Strength 15%/s, Strength+ and Block+ (on self) 30%/s at a cooldown of 5s or less (× 5 ÷ cooldown above it); on every foe or ally ×2 (D-0333 for Strength+ and Block+).
  - Below half HP, all the merc's cooldowns twice as fast: 60%/s (D-0333 sketch). Measured (E-0047, a bare two-ability merc): Desperate Attack is worth about 110%/s alone or in front against even foes (the merc spends about half the fight below half HP, so the haste is worth about 70), about 120 in front of a squad, about 75 in the back and about 50 in fights the merc wins easily. In budget on the main case, so the numbers stand.
  - A passive of X% less damage taken or +X% dodge is worth X%/s; can't heal 25%/s while it lasts. A skill's passive is paid by its abilities.
  - Not priced: damage type, level, stars, mods.
- **New mechanics are priced before use:** no ability uses an effect the table doesn't price (D-0306).

## Damage types, dodge, crits

- **Five damage types: Physical, Fire, Frost, Lightning, Chaos** (D-0296). Mercs have no resistances (D-0315).
- **Dodge, no accuracy:** a merc's dodge is rolled per hit taken (D-0293). A sure hit ("can't be dodged") ignores dodge and Evasive (D-0293, D-0295).
- **Foes have no dodge;** Evasive is their version (D-0315).
- **Crits exist:** the Keen mod adds crit chance (D-0294). Base chance and multiplier: sketch 5%, ×2.

## Tokens and passives

- **A token works on its holder's next hit, then is spent** (D-0296):
  - **Weak** (on a foe): its next hit deals 15% less. **Weak+:** 30% less.
  - **Strength** (on a merc): its next hit deals 15% more.
  - **Strength+** (on a merc): its next hit deals 30% more (D-0333). Strength stays at 15%.
  - **Block+** (on a merc): the next foe hit it takes deals 30% less (D-0333).
- **No heal** is a timed state: the foe can't heal for 3s (D-0296).
- **Passives are fixed:** on from the fight's first second, never stacking or changing; using the ability adds nothing (D-0296).
- **Below half HP, twice as fast** (Desperate Attack's passive, D-0333): while the merc is below half its max HP, every cooldown it has runs twice as fast. It is the one passive gated on HP.

## Ability mods

- **A mod is worth about +10% damage;** conditional ones are stronger, since they do nothing against the wrong foes (D-0294).
- **Mod count is rolled (RNG, as in v4):** higher stars make more mods likelier, at most 5 (5 extremely rare), zero only at 1★ or 1½★ (D-0294, D-0308). Odds by star (sketch):

  | Star | 0 | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|---|
  | 1★ | 50 | 50 | | | | |
  | 1½★ | 20 | 65 | 15 | | | |
  | 2★ | | 60 | 35 | 5 | | |
  | 2½★ | | 25 | 55 | 20 | | |
  | 3★ | | | 55 | 40 | 5 | |
  | 3½★ | | | 20 | 60 | 20 | |
  | 4★ | | | | 60 | 39 | 1 |
  | 4½★ | | | | 20 | 77 | 3 |
  | 5★ | | | | | 90 | 10 |

- **The engine deals mods; the AI picks;** with the AI off, the engine picks at random (D-0294, D-0321). At most one conversion per ability (D-0294, D-0308).
- **Mods are themes:** a mod is a much weaker version of a theme's abilities, or a conversion that trades one theme for another (D-0294). The list may grow (D-0294).

| Category | Mod | Effect (sketch) | Answers |
|---|---|---|---|
| Conversion | to X | damage becomes type X, +8%; never its own type | Weak / Resistant / Immune |
| Pure | Potent | +10% damage | |
| Pure | Leech | heals 10% of the damage dealt | |
| Pure | Keen | +10% crit chance | |
| Pure | Quick | −10% cooldown | |
| Pure | Heavy | +50% cooldown, +65% damage | |
| Pure | Charging | +20% damage in the fight's first 10s | |
| Pure | Slow Start | −20% damage in the first 10s, +20% after | |
| Pure | Guarded | −10% damage taken | |
| Pure | Evasive | +10% dodge for the merc | |
| Answer | Cleaving | 10% of the hit to every other foe | Swarm |
| Answer | Focused | +30% against a lone foe | Single target |
| Answer | Accurate | can't be dodged | Evasive |
| Answer | Warded | this ability takes no Thorns damage | Thorns |
| Answer | Wounding | the foes it hits can't heal for 3s | Regenerating |
| Answer | Slayer | +30% to bosses | Boss |

## Battle mods

Battle mods are the quest's traits, not a foe's: the AI picks them from an even-threat deal of about 4, shown on the quest card (D-0295, D-0310). They don't ramp with level (D-0297). **Even threat** (Claude's reading of D-0310, E-0039 round 7): each mod scales its quest's foe HP and damage by a measured factor (Swarm 1.18, Single target 0.95, Regenerating 0.9, the rest 1), so each mod's quests win about alike for the same squad (before: hard won 76% with Swarm and 37% with Single target on the sim).

| Battle mod | The foes | Answer |
|---|---|---|
| Swarm | 5 foes, the fight's strength split five ways | Area |
| Single target | 1 foe holding the whole strength | Random targeting |
| Evasive | the next hit on each foe deals 75% less, renewed every 4s (sketch) | Fast hits, sure hits |
| Thorns | each merc hit that lands hurts its attacker | Slow hits; Warded |
| Regenerating | foes heal over time | Wound (no-heal) |
| Boss | one bigger foe in the quest's last fight | none needed; Slayer helps |
| Weak / Resistant / Immune to X | from the family (below) | deal X / deal another type |

- **Most fights have 2–4 foes;** Swarm makes 5, Single target 1 (D-0295, D-0310).
- **The boss is oomph only:** bigger numbers, AI-named, no rule of its own, no required answer (D-0295, D-0310, D-0315).
- **Type multipliers** (sketch): Weak +50% damage taken, Resistant −50%, Immune none (D-0295, D-0315).

## Foes

- **A foe is a name and a look:** no roles, kits, abilities or AI. The AI names 2–3 foes and the boss per quest (D-0310).
- **Families: Humanoid, Beast, Undead, Construct, Eldritch, Unknown.** A quest has one, shown on its card (D-0310). Each fixes a Weak and a Resist:

| Family | Weak | Resist |
|---|---|---|
| Undead | Fire | Frost |
| Eldritch | Physical | Chaos |
| Construct | Lightning | Physical |
| Beast | Frost | Lightning |
| Humanoid | Chaos | Fire |
| Unknown | the engine deals about 3 balanced pairs or none; the AI picks one | |

- **Immune is rare:** on some hard quests the family's Resist becomes Immune (D-0310).
- **One attack on a timer** (D-0315): when it runs out, the foe hits and the timer restarts; there is no queue. Each foe's first timer starts at a random offset.
- **It hits the front merc,** the first living one in the squad's order; when that merc is out, the next takes the hits (D-0315).
- **The hit has no type.** The merc's dodge is rolled; a Weak token on the foe cuts it; the merc's defensive passives cut it (D-0315).
- **Numbers come from the quest level's table:** HP, hit size and timer, the same for every foe in a fight (D-0297, D-0315).
- **Looks:** one normal and one boss sprite sheet per family; AI-named foes wear their family's sprite (D-0310). Detail: [ui-ai.md](ui-ai.md).

## The ramp with quest level

- **Foes grow by a hand-tuned table per quest level, not a formula** (D-0297). Sketch: about +20% HP and damage a level, matching a level of merc skill (D-0297, D-0321).
- **Early rows** keep foes level with a bare merc of that level, so wrong types still win at levels 1–3. **Later rows** run ahead of skill level alone, so by level 18 the squad needs the right types and decent mods (D-0297).
- **Skill level is the main Power lever;** relics, Morale (D-0297's "Comfort", renamed by D-0298) and room effects are the extras that close the late gap (D-0297).
- **The spread is narrow:** the best normal squad plays about 1 level up, a stupid-optimized one 2–3 (D-0297).

## HP, injuries, death, Retreat

- **Merc HP comes from merc level and CON** (sketch: +20% a level) (D-0297, D-0298).
- **HP carries over between a quest's fights,** and heals fully when the squad comes home (D-0293, D-0305, D-0450), except in a Medicine shortage: if every Medicine good is out of stock then, the wounded keep their HP into next week ("no medicine: the wounded stay wounded"), and the next fight's start HP and the shown odds read the carried HP (D-0451, accepted, not built; [mercs.md](mercs.md) "Injuries and death"). **After each fight every merc in the squad heals a fixed share of max HP** (sketch 15%), so the front merc is not ground down fight after fight; the autobattler itself stays light on healing (D-0324).
- **0 HP: out of the fight and 1 injury.** The merc returns with 1 HP in the next fight, plus the heal after the fight (D-0324). No Death's Door (D-0305).
- **The 4th injury kills** (D-0305, D-0308). Injury traits and their treatment: [mercs.md](mercs.md), [base.md](base.md).
- **A wipe ends the quest** (D-0305).
- **Retreat is an optional button, pressable at any time;** never a prompt (D-0305, D-0315). Payout: [quests.md](quests.md).
- **Skill XP:** both battle skills gain XP in a fight (D-0298); a weak ability's base skill gains XP there too, at the fight's rate (D-0331). Detail: [mercs.md](mercs.md).
- **Shown:** the attack pose when a unit hits, the hurt pose when it is hit; the text UI logs each hit as a line (D-0315, D-0319, D-0320).

## Not in v5

- Generic threat battle mods (+20% damage and the like), more battle mods, more tokens (D-0295, D-0296).
- The support skills (Doctor, Defender as battle skills) and the cut skills: Executioner, Stealth, Alchemy, Beast Blood, Ancient Blood (D-0296; Berserk is back, D-0333).
- AI-generated foe families (D-0310).
- Foe attack patterns or telegraphed boss hits; the cheap fix if fights feel flat (D-0315).
- Skill Star-up (postgame, D-0308).
- The real-time AI game master, quest branches and "???" nodes (D-0289, D-0305). Detail: [quests.md](quests.md).

## Open details

- **Power:** the merc's summed ability %/s × base damage, with mods counted at their sketch values, times its max HP relative to a bare merc of its level, as one relative number; weak abilities count at their 50%/s worth, so every merc has Power (D-0331). Claude's reading of D-0289.
- **Base damage:** the merc's base damage per second comes from the ability's level through the same table as the foes, × (1 + STR bonus). Claude's reading.
- **Global queue:** per merc; a queued ability fires 0.5s (sketch) after the one before it, and its cooldown restarts when it fires. Claude's reading.
- **Opening cooldowns:** a merc's abilities start on a full cooldown; foes start at a random offset (D-0315). Claude's reading.
- **Mod count:** rolled per ability from the odds table at its battle skill's star; the merc's star skews it through the skill-star roll (D-0298, D-0308). Claude's reading.
- **Focused vs random targeting:** Single target's shape answer is random targeting (D-0296); Focused stays as its answer mod and counts only in fights that started with one foe. Claude's reading.
- **Token holders:** "an ally" is a random living squad mate (self if alone); "self or an ally" is any living merc. A unit holds one debuff (the stronger stays) and one Strength at a time, Strength+ counting as the stronger Strength; Block+ is a separate token, one at a time. Random Hits spend a Strength on the first hit. Self tokens land after the ability's own hit, so they work on the next use. Block+ cuts only a foe's timed hit (not Thorns), and a dodged hit leaves it up. The low-HP haste rescales the time left on each running cooldown when the merc crosses half HP, either way. Claude's reading (build).
- **Thorns:** each landed hit deals its attacker a flat 10% of a foe hit (sketch), so fast hits hurt more. Claude's reading.
- **Regenerating:** foes heal 3% max HP a second (sketch). Claude's reading.
- **Merc base dodge** is 0%; dodge comes from passives, mods and traits. Claude's reading.
- **Battle mods per fight:** every fight in a quest carries the quest's battle mods and family. Every quest's last fight holds the boss ([quests.md](quests.md)), so Boss is never dealt; the boss stands in for one foe, so the counts hold (with Single target the lone foe is the boss). **Its place in the line** (D-0295: "it depends on the boss") comes from a stable hash of its quest, front, middle or back, the same for the estimate and the fight. Claude's reading (build).
- **Stalled fights:** a fight still running at 180s (sketch) ends as a Retreat. Claude's reading.
- **Death timing:** the merc dies when its 4th injury lands and leaves the fight at once. Claude's reading.
- **Retreat in a run:** a Retreat pressed while a fight plays cuts that fight at that second (D-0326): the fight resolves up to it (`retreatAt`), what was taken before stands, and the cut fight counts as not cleared. Between nodes, Retreat ends the run before the next node.
- **Simulation:** a fixed time step (sketch 0.1s) and the save's seeded RNG, so a fight replays the same and runs headless in the bench. Claude's reading. A fight must sim cheaply: a 240-week bench seed runs thousands of fights (D-0323).
- **Hit size and speed:** the hit uses the data cooldown; DEX, Tall, Quick and Heavy change only the actual cooldown (Heavy's +65% goes on the hit). Mod bonuses add (Potent, conversion, Heavy, Charging, Slow Start, Focused, Slayer), then Strength, crit (rolled once a use; per hit for Random Hits) and the type multiply. Claude's reading (build).
- **Evasive and Thorns in play:** every foe starts the fight shielded, and the shields renew on a fight-wide 4s clock; a sure hit leaves the shield up. Thorns strikes once a use (per hit for Random Hits), sized by the struck foe's hit, never dodged, cut by guards. Cleaving's splash ignores both. A dodged foe hit still spends its Weak. Claude's reading (build).
- **Shown odds:** the board, the run screen and the auto-player show the real fight played out (E-0043 round 8a, Claude's reading): each fight left in the quest, run 64 times on local seeds with HP carried between fights, the downed back at 1 HP with an injury (the 4th kills), D-0324's heal after each won fight; win = the share of runs that clear every fight (checks shown beside it), each fight's odds given the run reached it, and what a run costs (who goes down how often, the injuries a run, the chance a merc dies). The run screen adds the odds of clearing the rest from the HP now. E-0042's playtests found the analytic estimate below under-read a fight's HP cost 1.3–2.3×, so runs shown at 83–96% wiped; played out, every calibration bin sits within a few points of the real run (`cli calib`).
- **Form:** each fight rolls the foes' form once, a factor on every foe hit in that fight, log-uniform with a spread of 0.3 (the sd of its log; about ×0.6 to ×1.7). It is the fight's luck: without it a fight near the squad's strength was decided before it started, and every quest read 4% or 96% (E-0043 round 8b, `cli curve`). The shown odds play it out like the rest of the fight. HP bars and the foe table stay as they are. Claude's reading (build).
- **Estimate (analytic, the auto-player's quick squad search only):** `estimateFight`: win chance from the Power ratio (time to wipe ÷ time to kill), a fight past the stall limit counted lost; a quest's chance multiplies its fights' with HP carried. It is calibrated against the sim with a measured table (E-0039 round 4, `calib.ts`, about 22,000 sim fights of the auto-player's real squads): the fight's length and the foes' damage a second by squad size and battle mod; Regenerating counts every foe the squad's area, back-line and random hits keep hurt; HP carried to the next fight is 1.1 × a fight's mean loss (a bad fight leaves less than the mean), then D-0324's heal after the fight (round 6: 1.3 before the heal). A Regenerating fight stalls in the estimate when the squad's damage on one foe can't outpace the regeneration of the toughest foe left alone (round 7; playtest 5: a boss with Immune Physical + Regenerating read 93% and stalled), and round 7 set each mod's foe damage so the quest estimate meets the sim by mod (`modwin.ts`). Claude's reading (build; round 3's estimate lost 1.4× less HP than the sim and read 68–98% on hard quests that wiped).

## Core gaps

None.

## Build checklist

1. A fight runs with no player input; only Retreat can interrupt it (D-0289, D-0305).
2. A squad takes 1 to 3 mercs in the player's order; the quest sets the size (D-0293, D-0296).
3. A merc fires only its two locked abilities: its battle skills' and weak ones filling the gaps (D-0293, D-0331).
4. An ability fires when its cooldown is up, and its cooldown restarts when it fires (D-0293).
5. Two abilities ready at once fire one after another through the queue, never on the same instant (D-0293).
6. A single-target ability hits the first living foe, a back-line one the last; foe attacks always hit the first living merc (D-0296, D-0315).
7. Each Random Hits hit picks its own random living foe; a non-random ability hits each target once a use (D-0296).
8. Hit size equals %/s × cooldown × base damage, before mods, tokens and type multipliers (D-0306).
9. Every ability in the ported data sits at 85–115%/s on D-0306's price table (D-0306); each of the five weak abilities sits at 50%/s, Physical, with no mods (D-0331).
9a. A weak ability's damage scales with its base skill's effective level × that skill's attribute factor (D-0331, D-0332); fights give that skill no XP (D-0331).
10. Damage scales with the ability's skill level (D-0297) × the skill's attribute factor (D-0332).
10a. Every battle skill has an attribute; STR still adds damage fight-wide on top of the factor (D-0332).
11. A sure hit is never dodged and ignores Evasive's cut (D-0293, D-0295).
12. Foes never dodge; a merc's dodge is rolled per hit it takes (D-0293, D-0315).
13. Weak cuts the holder's next hit by 15%, Weak+ by 30%, Strength adds 15% to the next hit, Strength+ 30%, Block+ cuts the next hit its merc takes by 30%, and each is then spent (D-0296, D-0333).
14. Passives are on from the first second and never grow with use (D-0296); Desperate Attack's haste runs only while its merc is below half max HP (D-0333).
15. A mod count never exceeds 5, and zero mods appear only at 1★ or 1½★ (D-0294).
16. No ability has two conversion mods, or a conversion to its own type (D-0294).
17. Swarm fights have 5 foes, Single target fights 1, others 2–4 (D-0295, D-0310).
18. Weak, Resistant and Immune come from the quest's family table; Unknown takes a pair from a deal (D-0310).
19. Evasive cuts the next hit on a foe by 75% and renews on its timer (D-0295, D-0315).
20. Thorns hurts the attacker on every landed hit, except a Warded ability (D-0294, D-0315).
21. Regenerating foes heal over time, and none heals while under a no-heal effect (D-0294, D-0315).
22. Every normal foe in a fight shares HP, hit size and timer from the quest level's table, and the boss has bigger ones; foe numbers live in data, not code (D-0297, D-0310, D-0315, D-0321).
23. Each foe's first attack comes at a random offset, then on its timer (D-0315).
24. A merc at 0 HP leaves the fight, gains 1 injury, and starts the next fight at 1 HP plus the heal after the fight (D-0305, D-0324).
25. HP carries between a quest's fights, plus a fixed 15% of max HP (sketch) after each fight, and is full again at the base (D-0293, D-0305, D-0324).
26. A merc's 4th injury kills it (D-0305, D-0308).
27. When every merc is out, the quest ends as a wipe (D-0305).
28. With the AI off, fights, foe names and ability picks still resolve from the engine's deals (D-0294, D-0321).
29. The text UI logs every hit as a line (D-0315).
30. A hit of type X does more to a foe Weak to X, less to one Resistant, and nothing to one Immune; mercs take untyped hits (D-0295, D-0315).
31. Each fight rolls one form factor for all its foes' hits, within the spread; the shown odds include it (Claude's reading, E-0043 round 8b).
