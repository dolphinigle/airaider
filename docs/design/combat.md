# Combat and foes
The autobattle: a squad of 1 to 3 mercs, each with one attack on one timer, against a quest's foes; it wins by Power plus the right classes for the quest's traits (D-0556, D-0561).

Every number on this page is a starting sketch that testing may change (D-0321); the fight, ability-mod and foe numbers live in `v5/src/engine/params.ts` (`P.fight`, `P.foes`); the abilities on the Foe Archetypes page (R102). Who goes on a quest, quest lines, checks and rewards: [quests.md](quests.md). Merc level, attributes, skill levels, relic slots, injury traits: [mercs.md](mercs.md). Sprites, the run screen and AI naming: [ui-ai.md](ui-ai.md). How a fight looks and sounds: [presentation-plan.md](presentation-plan.md); its fight and particle sounds come first from the Sonniss one-shot library listed there under "Sound" (D-1103 point 295).

## Pending effective-level HP refinement (D-0389)

Consolidated D-0389: mercs/Thralls keep real level/EXP, effective level = min(real, supported cap), HP uses effective level and wages real level. Per D-0390, real level never exceeds what Morale/Terror supports when levelling, and the XP bar (character and each skill) holds at most one level of overflow, then stops; earned real levels are not erased by support loss (D-0390). Skills are a separate BASE-level progression track. Current combat formulas below remain shipped baseline; new effective-HP/EXP rules are not yet implemented.

## The shape of combat

- **Fights are full autobattles.** The player acts before the fight, by picking the squad and its order; inside it there is no input: a quest sent plays to its end (D-0289, D-0293, D-0305; D-0730 removed Retreat).
- **A fight is mostly a Power check, with a little strategy:** more levels, more mercs or more damage solve it; the quest's traits point at classes, so the squad picked for the quest matters (D-0293, D-0556 item 7).
- **The squad is 1, 2 or 3 mercs,** growing over the game; the quest sets the size (D-0293). Detail: [quests.md](quests.md).
- **No per-quest loadout:** the player picks mercs, never their moves (D-0293).
- **Power is a merc's computed combat number** (D-0289). It shows on the Roster and the squad picker, and picks the board's squad, whose fighting level clamps the quest board's world level ([quests.md](quests.md), D-0521). Formula: Open details.
- **A wide roster wins:** no class answers every trait (D-0293, D-0556).
- **The fight reads like Loop Hero** (D-0556 item 8): fixed places, an HP bar and an attack bar per unit, 2 to 3 actions a second at 1x, a normal 3-v-3 fight about 14 s and a boss about 21 s (D-0575: two thirds of the overhaul's first pace), one number per hit, a reason tag when a rule fired, a result card per merc. Each action plays as one held beat after Darkest Dungeon (D-0592, built per D-0608): wind-up, strike, the hit with a flash, a knock-back and its number, then a hold of the blow and hurt poses (longer for a heavier hit) while the others dim and the stage pushes in. The fight's clock stands still during each hold, so fight seconds run slower than real time at 1x (about +50% watching time). The engine's events carry all of it (below); the stage is a GUI build of its own.

## The fight, second by second

- **The fight is live, timed in seconds** (D-0293), on a fixed 0.1 s step.
- **One attack and one timer per unit,** mercs and foes alike (D-0556 item 2): when the timer runs out the unit acts and the timer restarts. No second ability, no queue, no tokens, no random targets.
- **A merc's first attack comes after two thirds of its cooldown;** each foe's first comes at a random offset within two thirds of its timer (D-0315; D-0575: the opening keeps its share of the shorter fight, `P.fight.opening`).
- **Order:** the player sets the squad's order; the front merc is the first living one (D-0296, D-0315). Foes stand in a line; a boss's place depends on the boss (D-0295).
- **Every single-target attack hits the front foe** (the first living one); foes always hit the front merc (D-0556 item 2, D-0315).
- **A fight ends when one side is down** (D-0315), or at the hard stop (240 s), which counts as a lost fight: the squad pulls back with what it banked (D-0561 item 6). Then the quest moves on with no click (D-0305).
- **The clock** (D-0556 item 15, D-0561 item 6): from 30 s (40 s in a boss fight; D-0575, was 45 / 60 on the coordinator's ruling on E-0207) every foe hit grows 9% a second past the start (D-0575, was 6%). It sits a little after a normal fight ends, so a normal squad rarely sees it and a healer-heavy squad runs into it. An event marks its start. It replaces the 180 s stall Retreat.

## Classes

A merc has 0, 1 or 2 combat skills. **Its ability is built on its main skill** (D-1103 point 1019): the skill its art shows, its highest star once its picks land, then fixed (marked MAIN on its card; no item removes it). A combat main skill fights and is the merc's class (D-0556 item 1); a work main skill fights improvised with it at half effectiveness (D-0631), even when the merc holds a combat skill. A combat skill that is not the main one has no place in a fight, the estimate or the matchups; it counts outside fights like any skill ([mercs.md](mercs.md)). Its level is the skill's effective level × its attribute factor ([mercs.md](mercs.md)). **A merc fights with one ability, from the one ability set foes use** (R102, D-1103 points 165-166; the build D-1109): its damage a second is R94's (wpDps × base WP × traits × relic), its hit that × the ability's cooldown, and the ability's parts take their shares of it.

| Class | Attribute | Its rule (both UIs; the fight call reads its first clause) | Place in the squad (D-0583) | Its pool (point 166) |
|---|---|---|---|---|
| Melee | STR | close combat; Thorns reflects it (Ethereal halves it) | +10% damage at the front, none at position 2, −10% at position 3 (D-1103 point 1042; was −10% behind) | 13: Shield Wall, Guard, Spikes, Brace, Heavy Attack, Slow Cleave, Stun, Quick Attack, DoT, Berserk, Execute, Attack, Cleave |
| Ranged | DEX | shots from range; Thorns reflects it (D-1001; Ethereal halves it) | −10% damage at the front, none at position 2, +10% at position 3 (D-1103 point 1035; was +10% behind) | 9: Heavy Attack, Stun, Double Attack, Execute, Quick Attack, DoT, Attack, Weaken, Pure DoT |
| Magic | INT | elemental spells (its element the AI's pick of two dealt, D-0562); Mirrored reflects them | none | 11: Area Weaken, Area Stun, Area Attack, Slow Area Attack, Cleave, DoT, Heavy Attack, Stun, Weaken, Slow Pure DoT, Attack |
| Spirit | CHA | Spirit damage (D-0633); its help never reaches another Spirit merc (D-0556 item 11b); Mirrored reflects it | none | 14: Rally, Ward, Heal, DoT, Area Attack, Slow Pure DoT, Area DoT, Shield Wall, Self Heal, Inspire, Quick Attack, Cleave, Stun, Weaken |
| No combat skill (D-0631) | its best skill's | an improvised attack: the class its best skill's attribute pairs with (STR Melee, DEX Ranged, INT Magic, CHA Spirit; CON, which no class pairs with, Melee), an ability from that class's pool, at half effectiveness | its class's | its class's |

- **What a merc hits is its ability's, not its class's** (Foe Archetypes section 1: Magic's "every foe" moved to the Area abilities). The class keeps what the counter mods read (Thorns on Melee and Ranged, Mirrored on Magic and Spirit, Ethereal on Melee and Ranged), the place passive and Spirit's help rule.
- **The place passive** (D-0583, the designer): the front is the first living merc, the one the foes hit; every other living merc is behind. It is read at each use, so when the front merc falls the next one fights at the front from then on; a merc alone is at the front. One number a class (`P.fight.place`): the hit × (1 + it) at the front, × (1 − it) behind. The estimate counts it and the auto-player tries the order with Melee first and Ranged last. Shown as data: the class rule line on the merc card, a ⚔ ▲10 / ▼10 chip by each squad slot (text UI: `+10%` / `−10%` after the name). Claude's reading (build): Spirit has none, as Magic.
- **The founder's class** is Melee, Ranged or Magic, never Spirit (D-0556 item 12).
- **STR's fight-wide damage and DEX's cooldown bonus are cut;** the attribute works through its class skill; CON still gives HP (D-0556 item 5).

## Abilities

**One system for foes and mercs** (R102; the designer, D-1103 point 165: "abilities are only ONE SYSTEM, used for both enemies and mercs"). The abilities, their parts and prices are the Foe Archetypes page's (sections 4, 5), written from a merc's side and read mirrored by a foe; the engine plays both through one `use` (fight/sim.ts). Every ability is worth 100 on the one rule; a merc's damage × is 1, so the page's rows apply as they stand, and the two priced by their user read a merc's own: Rally 81 + 19, Inspire 73 + 27 (point 166). For a merc, 100 HPS is its own damage a second: a Block or a heal of X is X% of it × its cooldown.

- **The deal:** three abilities from the class's pool (`P.roster.moveDeal`); the fight call picks one and names it (D-0556 item 13a); the generic name (Foe Archetypes') is the fallback and the shown label beside the merc's own. The AI never names a foe's ability (point 165).
- **The cooldown** is `P.foes.cooldown` × 2 for Heavy Attack and the Slow ones, × ½ for Quick Attack, then the Quick and Heavy mods and the Tall trait.
- **Help rides on its use** (D-0556 item 11): no heal without a use; a merc's help to an ally (Heal, Ward, Rally, Inspire, Strengthening) never reaches a Spirit merc; its own (Self Heal, Guard, Shield Wall, Brace, Spikes, Guarded, Leeching) is its own.
- **A merc with no combat skill improvises** (D-0631, the designer: "the improvised skill should be from the same pool as original, just at half effectiveness"): it is dealt an attack the way a fighter is (a class from its best skill's attribute, three abilities of that class's pool, mods by its best skill's star, two elements for Magic; hashed from the seed and the merc, no rng draw; dealt once, again only when the reveal call's picks change its skills), and the AI picks and names it in the same fight call (no style, no weapon: its look stays its work skill's). It fights at its best skill's level, and everything it does is × `P.fight.improvised` (0.5): its damage a second (so its hits, heals, blocks and DoTs) and its effects' sizes (knock back, Weak, Mark, Brace, Rally, Strength). It is no combat skill: no battle state, no style trait; the art, the top skill, the fighter counts and the squad rules read it as none. Both UIs show it as any attack, with IMPROVISED and −50%.

## Mods

- **One pool for foes and mercs: Foe Archetypes 5b** (R102), at its numbers (`P.foes.abilityMods`): Potent, Keen, Quick, Heavy, Guarded, Leeching, Poisonous, Stunning, Weakening, Strengthening, Berserking, Executioner, Slow Start, Lumbering, Element. Potent, Heavy, Quick, Element and Keen are folded into the hit, cooldown and crit by the builders (a foe's by the generator, a merc's by `fightMerc`); the sim plays the rest on both sides. Each mod keeps its "Dealt to" (Quick and Heavy not on Quick Attack, Stunning on single-target abilities, Weakening not on the Weakens, Strengthening not on Empower or Inspire, Berserking not on Berserk, Executioner not on Execute); a merc's offer holds only mods that fit all three dealt abilities.
- **Element** is the 'to X' of old at +10%: Fire, Frost, Lightning or Dark, dealt to Melee and Ranged (a Magic merc's element is dealt, D-0562; a Spirit hit is Spirit, D-0633); at most one.
- **The passive mods, mercs only** (points 109, 120): Strong, Dexterous, Clever, Charming, Hardy, each +1 to its attribute wherever the merc's attributes are read; it takes a mod slot, at most one a merc, shown on the card. In the deal the five are one entry (a passive as likely as one ability mod).
- **Count by the combat skill's star** (odds table below), the engine deals an offer of about 2 × the count, the AI picks (D-0294, D-0308). An improvised attack's mods are dealt the same, by its best skill's star (D-0631). The foe generator deals its seven (Potent, Keen, Quick, Heavy, Guarded, Leeching, Poisonous; `P.foes.dealtMods`, as balanced on paper, E-0387).
- **Deleted:** Charging, Focused, Evasive, Accurate, Cleaving, Warded, Wounding, Slayer (Foe Archetypes 5b, point 108; D-1109).
- **A mod that changes a hit names itself** on the fight event (D-0561 item 4).

Mod count odds by star (sketch): 1★ 0/1 at 50/50; 1½★ 0/1/2 at 20/65/15; 2★ 1/2/3 at 60/35/5; 2½★ 25/55/20; 3★ 2/3/4 at 55/40/5; 3½★ 20/60/20; 4★ 3/4/5 at 60/39/1; 4½★ 20/77/3; 5★ 4/5 at 90/10 (D-0294, D-0308).

## Styles

- **The style is a trait, flavour, no rule** (D-0556 item 13c, version 4; lists D-0576; a trait since D-0584): the engine deals three from the class's list, the AI picks one and names the exact weapon or school in a few words, the trait's skin. Both UIs show it with the traits and on the class line. A second combat skill has its own style trait, the engine's pick, never a name the fighting style's deal holds, and no weapon (D-0585).
  - Melee: Two-handed heavy, Two-handed graceful, Polearm, Weapon and shield, Dual wield, Single weapon, Unarmed, Natural weapons, Beast form, Unorthodox. **Natural weapons is offered only to wolfkin, catfolk and dragonkin, Beast form (a mid-fight transformation) only to humans, elves and orcs; every other style to every race** (D-0580; one data row, `STYLE_RACES`). Beast form has no picture yet: it shows the Melee class's (single weapon).
  - Ranged: Bow, Crossbow, Throwing, Firearm, Unorthodox.
  - Magic: Fire, Frost, Lightning, Dark, Elemental, Blood, Unorthodox.
  - Spirit: Fae, Holy, Nature, Faith, Draconic, Animal companion, Unorthodox.
- **A Magic merc's style deal carries its element** (D-0562, replacing D-0561 item 5): the engine deals two of Fire, Frost, Lightning, Dark; the styles are those two elements' own plus one of Elemental, Blood, Unorthodox (D-0576). The fight call picks the style and the element: a style named for an element sets it, another style takes the AI's element; with the AI off (and until the call lands) the first element dealt stands.
- **A background's old battle skill** that is now a style (a Monk's Unarmed, a Knight's Weapon and shield) is put in the deal (D-0561 item 2).
- **Art:** a style keeps its old skill's sheets where they exist; the rest fall back to one picture per class ([mercs.md](mercs.md), D-0561 item 13).

## Damage types, dodge, crits

What each type is, and its colour: [damage-types.md](damage-types.md).

- **Five damage types: Physical, Fire, Frost, Lightning, Chaos;** Chaos is shown as **Dark** everywhere, the label only (D-0296, D-0561 item 5). Mercs have no resistances (D-0315).
- **Melee and Ranged hits are Physical** (a conversion mod changes it; an improvised attack's type is its class's, D-0631). **A Magic merc's type is picked by the AI** from two dealt when the merc is made (D-0562: the designer, "for most attacks just make it so you ASK the ai to pick the damage element or something."), the engine's first until the call lands, and kept for life. **A Spirit hit is Spirit** (D-0633, the designer: "no damage type should just be ... physical, spirit, frost, lightning, fire, and dark"; replaces D-0561 item 5's untyped Spirit). Six types, `DAMAGE_TYPES`: Physical, Spirit, Frost, Lightning, Fire, Dark (Chaos in the engine). Spirit is weak / resisted / immune like the others: an Unknown quest's dealt pair may name it; the five fixed families keep their pairs, so against them Spirit is neutral. Magic's elements stay four. The Element quality of Materials and relics uses the same six names (D-0635). Only a foe's hit is untyped (never shown).
- **Dodge, no accuracy:** a merc's dodge (Short, the Evasive mod; base 0) is rolled per foe hit it takes (D-0293). Foes have no dodge; Evasive is their version (D-0315).
- **Crits:** 5% base (Sharp-eyed +5%, Keen +10%), ×2, rolled once an attack (D-0294).
- **Type multipliers:** Weak x2 (D-1000), Resist x0.5 (D-1185, the designer: "just make resistance = halve damage"), both flat with no star (`P.fight.typeWeak`, `P.fight.typeResist`); no Immune.

## Battle mods (the quest's traits)

Battle mods are the quest's traits, not a foe's: the AI picks them from an even-threat deal of about 4, shown on the quest card (D-0295, D-0310). **No quest mod has a star now:** D-1000's stars left the counter mods with R99 and the enemy type's Resist with D-1185 (D-1103 point 746: "enemey reisstances having star is not good"). Each mod has a direct counter that switches it off (a Melee poison on the foe its carrier hits, or a Spirit blessing quest-wide) and indirect help from other items (quests.md "Battle items"). A few mods still scale their quest's foe HP and damage (`P.fight.modThreat`: Single target 0.86, Volatile 0.6, Venomous 0.75, E-0372). Readings: D-1008.

| Battle mod | The foes, 1★ / 2★ / 3★ / 4★ / 5★ | Counter (helps) |
|---|---|---|
| Regenerating | heal 5 / 10 / 20 / 40 / 80% of max HP a second | Withering rite (Arcana; Withering Blast and Wounding stop it a while) |
| Vampiric | heal 10 / 20 / 40 / 80 / 160% of the damage their hits deal | Venom |
| Evasive | the next hit on each foe cut 40 / 60 / 80 / 90 / 95%, back every 5 / 4 / 3 / 2 / 1 s | Paralytic Poison (Ranged and item shots are never cut) |
| Thorns | each Melee or Ranged hit hurts its attacker 50 / 100 / 200 / 400 / 800% of the foe's hit | Corrosive Poison (Magic, Spirit, item shots) |
| Mirrored | the same for Magic and Spirit hits | Null ward (Melee and Ranged) |
| Volatile | a slain foe bursts on the front merc for 10 / 20 / 40 / 80 / 160% of its max HP | Numbing Poison (Padded jack) |
| Ethereal | take 30 / 50 / 70 / 85 / 95% less Physical damage | Soulbane Poison (elemental damage) |
| Venomous | hits poison a merc for 2 / 4 / 8 / 16 / 32% of its max HP a second (3 s) | Purifying incense (Healing draught) |
| Ambush | the squad at half speed for the first 3 / 5 / 8 / 12 / 20 s | Vigil charm (Padded jack, Smelling salts) |
| Swarm | 5 foes, the first a Guardian with 2 / 3 / 5 / 8 / 12x a foe's HP, the damage dealers behind it | the Bombs and Explosion hit every foe |
| Single target | 1 foe holding the whole strength (no star) | Arcana, Whetstone, Healing draught |
| Boss | one bigger foe in the quest's last fight | none needed; Slayer helps |
| Weak to X | from the enemy type: x2, no star (D-1000) | deal X; the X Bomb |
| Resist X | from the enemy type: x0.5, no star (D-1185; was x0.7 / 0.5 / 0.3 / 0.1 / 0.01 by its star, D-1000) | avoid X; a bomb of another element |

- **Matchup chips** (D-0561 item 9): one pure engine function (`matchups`) reads the fields the fight reads (class rule, ability, mods, damage type) and says good or bad with a reason for a merc on a quest; both UIs show them in the squad picker, and the quest card says which classes each trait wants (`traitWants`). A chip exists only where a fight rule does; a hard quest gives the healing and warding abilities a "long quest" chip.
- **Most fights have 2–4 foes;** Swarm makes 5, Single target 1 (D-0295, D-0310).
- **The boss is oomph only:** bigger numbers, AI-named, no rule of its own (D-0295, D-0310, D-0315).

## Foes

- **A foe is a name and a look:** one attack on a timer (3 s, the boss 4 s), hitting the front merc; no roles, kits or AI (D-0310, D-0315, D-0556 item 6). Its hit has no type; dodge, Guarded Strike's Tough, the Guarded mod and a ward cut it; the clock grows it.
- **v6: the 36 enemy types of [enemy-types.md](enemy-types.md), with no Unknown** (D-1218; D-1103 points 2697, 2701). The families below are the first v5 design.
- **Families: Humanoid, Beast, Undead, Construct, Eldritch, Unknown.** A quest has one, shown on its card (D-0310). Each fixes a Weak and a Resist:

| Family | Weak | Resist |
|---|---|---|
| Undead | Fire | Frost |
| Eldritch | Physical | Chaos (Dark) |
| Construct | Lightning | Physical |
| Beast | Frost | Lightning |
| Humanoid | Chaos (Dark) | Fire |
| Unknown | the engine deals about 3 balanced pairs or none; the AI picks one | |

- **No Immune roll** (D-1000; was: some hard quests' Resist became Immune, D-0310): every Resist halves its element's damage (D-1185).
- **A solo squad's foes are the table's** (`P.quest.sizeThreat` 1 / 1.12 / 1 for squads of 1 / 2 / 3; E-0207: the squad-1 factor was 1.4 when the founder fought with two abilities, and made a solo fight 1.4× long with one attack).
- **Numbers come from the quest level's table:** HP, hit size and timer, the same for every foe in a fight (D-0297, D-0315), × the two foe scales of D-0561 item 7 (HP 0.367, hits 3.0: D-0575's two thirds of a fight; the hits went to 2.9 for the overkill the bigger hits waste, then back to 3.0 in D-0582's pass after Spirit's help, the Magic prices and D-0583's place passive made play easier; were 0.55 and 2.0 on E-0207). **Each fight's foes take its share of the quest's enemy budget** (D-0604; quests.md "Length"): HP and hits × budget ÷ (normal fights + 1.2), the boss fight × 1.2 of that (`bossShare`; was the boss fight's HP × 1.4 with its hits kept, the coordinator's ruling on E-0207 for D-0556 item 8, and a per-fight `difficultyThreat`). Fewer fights on harder quests, so each hard fight is stronger.
- **Looks:** one sprite sheet per enemy type, a boss wearing it bigger (E-0388); a type without its own sheet (today Spirits) wears its nearest old family's sheet, normal or boss (D-0310, D-1110); AI-named foes wear their type's sprite. Detail: [ui-ai.md](ui-ai.md).

## The ramp with quest level

- **Foes grow by a hand-tuned table per quest level, not a formula** (D-0297): about +20% HP and damage a level. Early rows keep foes level with a bare merc; later rows run ahead of skill level alone, so late quests need the right classes and decent mods (D-0297).
- **Skill level is the main Power lever;** relics, Morale and room effects close the late gap (D-0297).

## HP and injuries

- **Merc HP comes from merc level and CON** (D-0297, D-0298).
- **HP carries over between a quest's fights,** and heals fully when the squad comes home (D-0293, D-0305, D-0450), except in a Medicine shortage (D-0451; [mercs.md](mercs.md)). **After each won fight every merc in the squad heals 15% of max HP** (D-0324). *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
- **0 HP: out of the fight and a down** (the quest's star, D-1112). The merc returns with 1 HP in the next fight, plus the heal after the fight (D-0324). No Death's Door (D-0305).
- **No injury kills** (D-1112: a down past 3 injuries stacks on a held one; D-0305's 4th-injury death removed). Injuries and their treatment: [mercs.md](mercs.md), [quests.md](quests.md), [base.md](base.md).
- **A wipe ends the quest** (D-0305).
- **No Retreat** (D-0730, the designer: "remove retreat. its not working anyways."): a quest sent plays to its end; a wipe or the hard stop ends it early with what was banked (D-0305, D-0315 had a Retreat button).
- **Skill XP:** a fight trains the class skill (never a second combat skill, D-0585); a merc with no combat skill trains its best skill at the fight's rate (D-0561 item 11).

## Fight events and the result (D-0561 item 14)

The engine's events carry everything the stage draws, so no UI reads the engine again:
- `fightStart`: every unit in its place (side, name, HP, max HP, its cooldown and when its first attack comes; a merc's class, ability, type; a foe's boss flag) and the clock's start.
- `act`: one action: the unit, its ability's shown name, its class and type, every hit (target, amount, HP after, crit, down, the reason tags of the rules that fired: crit, block, brace, ward, weak/resists, marked, cleave, thorns, spikes, DoT, clock, a mod's name), its help (heals and wards with their size, attack bars pushed or rallied with the target's new ready time) and its own next ready time. Its `text` is the one log line.
- `heal` (a Regenerating foe once a second, a Vampiric foe's drink; D-0324's patch-up after a won fight), `hurt` (D-1001: a poison's tick on a foe, a Venomous poison on a merc, a Volatile burst; its `cause`), `down`, `clock`, and `fightEnd` with the outcome and the result card: damage dealt, taken and healed (heals and ward soaked) per merc. The text UI prints the result as a table.

## Not in v5

- Weapon traits (a second rule a fighter: D-0556 item 4, later if two fighters of a class feel alike).
- Generic threat battle mods, more battle mods (D-0295).
- AI-generated foe families (D-0310); foe attack patterns or telegraphed boss hits (D-0315).
- Picking the player's own class at a new game (after v5, D-0556 version 2).

## Open details

- **Power:** the attack at its plain-fight worth (200%/s; an improvised one at half, D-0631) × base damage, each mod at +10%, × max HP relative to a bare merc of its level: about 20 for a bare Lv 1 fighter, 10 with no combat skill (D-0561 item 10). Claude's reading.
- **Cooldown and hit** (D-1109, as a foe's): the hit uses the ability's own cooldown, × Potent, Heavy (× 1.68) and Element; Quick, Heavy (× 1.5) and Tall change the actual cooldown. In the sim every factor multiplies (Strength, Weak, Berserk and Execute, the dynamic mods, the place passive, a crit, then the target's type, cuts, Mark, Brace and Block); help is a share of the user's HPS (its damage a second), never of its hit. Claude's reading (build).
- **Tough and Guarded** multiply into the damage a merc takes, from a foe's hit and from Thorns. A ward soaks a foe's hit after them, never Thorns. Claude's reading (build).
- **Counter Strike** answers each foe hit it takes and does not dodge (a dodged hit is no strike back); the counter has no crit and no help, and it touches (Thorns). Claude's reading (build).
- **Evasive in play:** every foe starts shielded, the shields renew on a fight-wide 2.5 s clock (D-0998); a sure hit leaves the shield up; the Cleaving mod's splash never meets it. Claude's reading (build).
- **Thorns:** each touching hit (a Melee swing, its cleave, a counter, a no-skill hit) deals its attacker 100% of the struck foe's hit (D-0998; was 40%), grown by the clock, cut by Tough and Guarded; Warded takes none (E-0207: 0.1 with one attack a merc made Thorns nothing). Claude's reading (build).
- **Regenerating:** foes heal 9% max HP a second (D-0998) unless under a no-heal (Withering Blast 6 s, Wounding 3 s). Claude's reading.
- **D-0575's pace (fights at two thirds):** both sides hit 1.5× as hard against the other side's HP (the foe scales); every number counted in seconds of a fight keeps its place (the opening, the clock's start and rate, Regenerating's rate, Charging's and Slow Start's opening) and Spirit's help × 1.5; the foes' hits then came back to 2.9 (from 3.0) on the quick bench (the foes' hits grew against merc HP); D-0582 set them to 3.0 again. Kept: cooldowns, timers, pushes, rallies and Evasive's 4 s renewal (they count against cooldowns, which stay), the no-heal times (they bridge the gap between a merc's hits: Withering Blast's 6 s at 4 s took Magic on Regenerating from 24% to 16% won, E-0207), Thorns (a share of a foe hit, so it grew with the hits) and the 240 s hard stop (a safety). Claude's reading (build), E-0207 "D-0575 pace".
- **Battle mods per fight:** every fight in a quest carries the quest's battle mods and family; the boss stands in for one foe in the quest's last fight, at a place in the line hashed from its quest. Claude's reading (build).
- **Death timing:** the merc dies when its 4th injury lands and leaves the fight at once. Claude's reading.
- **Simulation:** a fixed 0.1 s step and the save's seeded RNG, so a fight replays the same and runs headless in the bench (D-0323); a `quiet` run (the odds' sims) builds no events and plays the same.
- **Form:** each fight rolls the foes' form once, a factor on every foe hit, log-uniform with a spread of 0.3 (E-0043 round 8b). The shown odds play it out like the rest of the fight. Claude's reading (build).
- **Shown odds:** the board, the run screen and the auto-player show the real fight played out (E-0043 round 8a): each fight left in the quest run 64 times on local seeds with HP carried, the downed back at 1 HP with an injury (the 4th kills), D-0324's heal after each won fight; win = the share of runs that clear every fight. Claude's reading.
- **Estimate (analytic, the auto-player's quick squad search only):** `estimateFight` rebuilt from the class table (D-0561 item 10): each merc's damage a second against these foes (every foe, two foes, the cleave; Evasive's cut on hits that are not sure; types, crits, mods, Rallying), less Regenerating's heal; the foes' damage a second cut by the front merc's Tough and dodge and the pushes, less Spirit's heals and wards, grown by the clock, plus Thorns; one measured table (`P.fight.estimateCal`, E-0207's fit: sim ÷ estimate by squad size and battle mod). Claude's reading (build).

## Core gaps

None.

## Build checklist

1. A fight runs with no player input (D-0289, D-0305, D-0730).
2. A squad takes 1 to 3 mercs in the player's order; the quest sets the size (D-0293).
3. Each unit has one attack on one timer; a merc's first comes after two thirds of its cooldown, a foe's within two thirds of its timer (D-0575); no queue, no tokens (D-0556 item 2).
4. Every single-target attack hits the first living foe; Magic hits every foe; Double Shot the front two; Finishing Shot the weakest; foes hit the first living merc (D-0556, D-0315).
5. A hit is R94's damage a second × the ability's cooldown, its parts their shares of it (R102, D-1109).
6. Melee has no class Tough (D-1103 point 22; Guarded Strike takes 40% less); Ranged is never dodged and never touches; Magic hits every foe with its element, the AI's pick of two dealt (D-0562); Spirit's hit is Spirit (D-0633) and its help rides on it, never reaching a Spirit merc (D-0556).
7. The abilities are the Foe Archetypes page's, one set for foes and mercs, played through one `use` (R102, D-1109).
8. Mods: at most 5, at most one conversion, never to the attack's own type; no Leech; D-0561 item 4's exclusions hold (D-0294, D-0556).
9. A merc has 0, 1 or 2 combat skills; only a combat main skill fights; a merc whose main skill is a work one improvises with it: an ability from its class pool at half effectiveness (D-0556 item 1, D-0585, D-0631, D-1103 point 1019).
10. The clock starts at 30 s (40 s with a boss) with an event, and grows every foe hit 9% a second past it (D-0575); a fight at 240 s is lost (D-0561 item 6).
11. A sure hit is never cut by Evasive; Evasive cuts the next hit on a foe by 75% and renews every 4 s (D-0295).
12. Foes never dodge; a merc's dodge is rolled per hit it takes (D-0293, D-0315).
13. A fight has 2–4 foes, the elite or boss among them (R100 step 1, D-1103 points 136, 232); Swarm (5 foes) and Single target left with their mods in E-0387 Build 3.
14. Weak, Resistant and Immune come from the quest's family table; Unknown takes a pair from a deal (D-0310).
15. Thorns hurts a touching attacker on every touching hit, except a Warded one (D-0294, D-0556).
16. Regenerating foes heal over time, and none heals under a no-heal effect (D-0294, D-0315).
17. Every normal foe in a fight shares HP, hit and timer from the quest level's table × the foe scales × the fight's share of the quest's enemy budget (the boss fight the larger share); the boss has bigger ones (D-0297, D-0561 item 7, E-0207, D-0604).
18. Each foe's first attack comes at a random offset, then on its timer (D-0315).
19. A merc at 0 HP leaves the fight, gains 1 injury, and starts the next fight at 1 HP plus the heal after the fight (D-0305, D-0324).
20. HP carries between a quest's fights, plus 15% of max HP after each won fight, and is full again at the base (D-0293, D-0305, D-0324).
21. A merc's 4th injury kills it; when every merc is out, the quest ends as a wipe (D-0305, D-0308).
22. With the AI off, fights, foe names, abilities, styles and names resolve from the engine's deals (D-0294, D-0321, D-0561 item 8).
23. The events carry every unit's timer and HP, every action with its hits, help and reason tags, the clock, and the result's dealt, taken and healed per merc; the text UI logs one line an action (D-0561 item 14).
24. The matchup chips come from the fight's own rules (D-0561 item 9).
25. Each fight rolls one form factor for all its foes' hits, within the spread; the shown odds include it (E-0043 round 8b).
26. A Melee merc hits 10% harder at the front and 10% softer behind, a Ranged merc the opposite; the front is the first living merc at each attack, and a merc alone is at the front (D-0583).
