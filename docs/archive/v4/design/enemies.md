# Enemies

> 🗄 **ARCHIVED (v4, frozen 2026-10-30, D-0290).** The v4 prototype's spec, not v5 design. Reuse an idea through a v5 decision with `sources:`.

How foes are built, scaled, starred, modded, made into bosses and put into fights, on the Darkest Dungeon model.

## Principles

- **Darkest Dungeon is the model.** When unsure, do what Darkest Dungeon (DD) does (designer, 2026-10-23; D-0115 → D-0178).
- **Hard but winnable.** A regular fight is almost always won. The danger is attrition across fights and the boss (D-0115 → D-0178).
- **Nothing bullshit: every spike has a counter** (D-0269). By default big hits are capped against the target's own max HP; telegraphed hits are shown and never crit (D-0115 → D-0178, D-0117). A foe may hit far past the cap when it carries a counter the player can read and play to (Darkest Dungeon's big two-space foes: a hit to Death's Door, but weak to stuns).
- **The engine owns every number.** The AI chooses only flavor and names (D-0120).
- **Foes have their own math and may cheat** (D-0268): they needn't follow the mercs' rules (ability budget, coins, caps, limits). The pack's threat budget and the principles above bound them.

## Foe numbers (D-0115 → D-0178)

- **Foe hit:** 0.22 × the merc HP of the foe's level at that level's expected CON (working: CON 10 + 0.45 × (level − 1); D-0213 → D-0217), so hits-to-down holds at every level (about 6 hits down an average merc). Every damage number rounds up to a whole number (D-0169): 6.56 deals 7.
- **Foe HP:** 2.6 × the merc's expected best hit, growing 1.5% a level on top of that. Fights at Lv 10 run about 14% longer.
- **Size classes** (HP weight): Fodder 0.5, Skirmisher 0.6, Striker, Caster, Horror, Marker and Healer 0.7, Summoner 0.8, Payoff 1.2, Bruiser 1.7, Guard 1.9, Brute 3.5. Small foes die to 1-2 merc attacks, a Brute to about 8-9.
- **Damage runs against HP** (D-0246, Darkest Dungeon): some foes die to one or two hits, some are tanks; tanks hit soft, fragile foes hit hard, so going first (speed) avoids damage. Working: a damage role's damage ≈ 0.85 ÷ √(HP weight), clamped 0.5–1.4; support roles (Caster, Horror, Marker, Healer, Summoner) keep low damage; fragile roles fast, tanks slow; threat follows HP and √ of the damage change (E-0020).
- **Damage order:** attacker multipliers → cap (40% of the target's max HP for a hidden hit, 50% for a shown one) → defense and guard reductions → shields.
- **Merc heals and shields:** at most 25% of the target's max HP (area heals half that; working, 15% → 25% after E-0021).
- **Damage types** (D-0066 → D-0187, D-0070 → D-0177): each family has one weakness (+25% damage taken) and one resist (−25%), an immunity rarely; shown in the quest preview. This is Defense: a % cut on direct hits and on that type's stacks, capped at 90%; DoT resistance adds to it against Bleed, Burn and Poison (D-0179 → D-0181). Keep family resists at one 25% step; a 50% resist or an immunity is rare, since that is where a kit goes dead (E-0017).
- **Status resistances** (D-0179 → D-0181): every foe starts at 10% Debuff and Stun and 0% DoT (DoT resistance is rare, designer); role and mods move them (bosses 50% Stun); consecutive stuns get harder.
- **Foe AI and speed** (D-0203 → D-0205): a foe uses its kit's best usable ability on its rule's target (E-0012 `policy.mjs`); regular moves are hidden, a boss's two actions are shown. A foe's speed is a flat number per role (mercs flip DEX coins).
- **Speed by role:** Skirmisher 6, Marker and Fodder 5, Striker, Caster, Horror, Healer and Bruiser 4, Guard 3, Brute 2. Speeds rise with level like merc DEX (D-0121 → D-0173).

## Stars and mods (D-0116 → D-0206)

| star | HP | damage | mods | threat |
|---|---|---|---|---|
| 1★ | ×1 | ×1 | 0 | 1 |
| 2★ | ×1.1 | ×1.15 | 0 | 1.27 |
| 3★ | ×1.15 | ×1.15 | 1 | 1.55 |
| 4★ | ×1.25 | ×1.15 | 2 | 2.0 |
| 5★ | ×1.3 | ×1.15 | 3 | 2.4 |

- Stars get stranger, not bigger, and are **paid from the pack's threat budget**. Stars on top of the budget would appear only in an opt-in elite room, which v4 leaves out.
- **What a mod is for** (D-0116 → D-0206, designer): it surprises the squad and changes its play a little; it never forces a whole new plan. **The list grows as we get inspired**, like the token list.
- **Tiers:** most mods have a base and a `+` tier (Brutal / Brutal+); the `+` tier costs more threat (working: about 1 dealt mod in 3 is `+`; prices from a sim re-run in the balance pass). Names are working.

| mod | base | + |
|---|---|---|
| **Damage** (at most 1) | | |
| Brutal | deals 25% more | 50% |
| Enraged | below half HP, deals 30% more | 60% |
| Deadly | 15% crit chance | 30% |
| **On hit** | | |
| Hexing | its hits give 1 🕯 Cursed | 1 Cursed+ |
| Piercing | its hits ignore 🛡 Block and 💨 Dodge | — |
| Knocking | its attacks push the target 1 rank back (lands at the foe card chance minus Move resistance) | — |
| **Coins** (at most 1) | | |
| Murky | mercs flip −10 points heads chance against it | −20 |
| **Toughness** (a big body gets at most 1) | | |
| Hulking | +25% HP | +50% |
| Armored | +25% Physical Defense | +50% |
| Spellproof | +25% Defense vs Fire, Frost, Lightning, Chaos | +50% |
| Stubborn | +25% Debuff and Stun resistance | +50% |
| Unshakable | can't be stunned (never with Stubborn) | — |
| Immovable | can't be moved (100% Move resistance) | — |
| Riposting | ↩ Riposte at 25% of its hit, once a round | 50% |
| **Starts the fight with** | | |
| Shielded | a shield of 25% of its HP | 50% |
| Elusive | 1 💨 Dodge | 1 Dodge+ |
| Bracing | 1 🛡 Block | 1 Block+ |
| Sealed | 1 🔰 Ward | 2 Ward |
| Primed | 1 💪 Strength | 1 Strength+ |
| **Speed and aura** (at most 1 each; an aura needs its carrier in ranks 1–3) | | |
| Hasted | +2 speed | +4 |
| Commander | other foes deal 15% more while it lives | 30% |
| Ominous | while it lives, mercs flip −5 points heads chance on everything | −10 |
| Dreadful | its hits add 6 stress | 12 |
| **Bosses only** | | |
| Relentless | two actions a round | — |
| Echoing | starts the fight with 1 🗣 Echo (its first action fires twice): a small Relentless | 2 Echo |

- **Cut** (designer): Charging, Bulwark, Regenerating, Vampiric, Mender, Volatile, Treasure, stack-on-hit mods (Venomous and kin), Thick-skinned (fewer merc coins); also Executioner, Splitting.
- **Mod rules:**
  - at most 1 mod of each kind marked above;
  - a big body gets at most 1 toughness mod;
  - effects are sized on the 1★ body and the level;
  - damage multipliers on one foe share a +60% cap;
  - mods are dealt blind;
  - a mod never cancels its family's weakness;
  - Fodder gets no stars or mods.
- Reward follows the measured threat.

## Direct damage vs ailments (designer, 2026-10-27, D-0286 proposed; not built)

Foes make a squad carry both kinds of damage: direct hits (STR) finish low-HP foes and lose to Block, Dodge and shields; ailments (INT) grind high-HP foes and low-HP foes behind Block, and lose to Ward. **Some foe mods give Ward or Block at the fight's start, and some foe types start with them** ("some enemy mods should give wards / blocks at start, some enemy TYPES start with block/wards"). For the bestiary rework.

## Kits (D-0118)

- 2-3 abilities, including **one main attack sized to the role**.
- Every ability is usable from the slot the foe stands in, plus a move for the ranks it can be shuffled into.
- Kits can come from merc battle skills (a two-handed foe uses two-handed abilities).
- At most one setup → payoff line per foe. Marked (a state, D-0186) is shown on the merc; the payoff is always shown.
- No heals on Bruisers; no self-healing Guard without a taunt.

## Synergy (D-0118)

- Synergy that decides a fight is **persistent and passive**. Example: a sustain carrier on a fragile back-rank body that heals its allies every round on top of its own action, in a pack small enough to reach. Then killing it first is a real choice.
- Damage auras are threat, priced as such.
- Active foe support cards (a heal, a stun with a cooldown) are for readability and story; each one replaces an attack.

## Bosses (D-0117)

- **Frame:**
  - a size-2 body with 1 pack of HP (working; was 1.5 packs, E-0021);
  - two regular-size actions a round, both shown, with any countdown number shown too;
  - no last stand; a landed stun cancels the shown big move;
  - escorts from one budget for every boss.
- **Plus one rule.** A rule earns its slot when playing its answer beats default play by at least 5 boss-win points.
  - The model rule is **a killable source in reach** (crew loading the boss's gun).
  - Other rules (hostage, countdown, phase, summoner, mirror, breaker, core) are flavor until redesigned.
- Each rule is priced in the boss's own damage. Adds are paid from the escort budget by damage.

## Encounters (D-0119 → D-0174)

- **Roster:**
  - each family has a **fixed core** of about 6 named designs, never regenerated;
  - a quest varies the core with premise flavor and never replaces it;
  - higher tiers add designs;
  - a roster is accepted only if it fills every pack shape.
- **The engine builds every pack** from the budget, the roster and the kit rules:
  - front-liners in ranks 1-2, threats in ranks 3-4;
  - at most one healer, stress dealer and stunner, and at most one Guard, Marker, Payoff and Summoner;
  - the native family plus at most one allowed guest unit; the boss is native;
  - never the same group as either of the last 2 fights.
- **Pack size by context:**
  - hallway fights: 3 bodies at 0.85 budget;
  - room fights: 4 ranks filled at the full budget;
  - 2 bodies only with a size-2 unit;
  - the body count is picked first, then the budget is matched to it;
- **A quest's fights** follow its line (quests.md, D-0131 → D-0245): hallway fights, a room before the end, and a boss as the D-0249 table sets (Marathon always; Medium from Lv 4; Short from Lv 7). v4's lines have no elite room. Each extra fight costs about 2-3 quest points through attrition.
- **Family:**
  - drawn or priced by the engine, with an intrinsic per-family difficulty factor;
  - shown in the quest preview so the squad can be picked for it.
- **Corpses** (D-0171 → D-0174): a fallen foe leaves a corpse in its rank with **25%** of its max HP; the units behind don't step forward. Corpses don't act, can be hit (area hits and multi-hits strike them), and are moved by push and pull; at 0 HP the corpse is gone and the line closes up. A kill by non-direct damage (a DoT tick and the like) leaves no corpse. **A corpse keeps its bad statuses** (bleed, burn, poison, chill, shock, debuff tokens, Marked); its buffs go; its bleed, burn and poison tick once a round, at the round's start, and can clear it (designer, 2026-10-27, as in Darkest Dungeon). Skills that use corpses come later.
- Every fight logs one line saying what the builder chose.

## Authoring (D-0120)

- **The engine owns:**
  - budget, fight type and family;
  - body count, roles, stars, mods and slots;
  - kits and numbers;
  - the menus.
- **The AI owns:**
  - one flavor per ability slot, from an equal-price menu (Fire with Burn, Poison, Bleed…);
  - names and looks.
- When the premise names an element, every damage slot's menu offers it.
- A name uses a damage-type, status or area word only when the ability has that effect.

## Between fights (D-0172 → D-0173)

- No HP comes back between fights; HP carries from node to node and only heals restore it. Quest design tunes fight count, foe damage and healing together.
