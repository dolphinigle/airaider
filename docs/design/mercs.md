# Mercs, captives and relics
The merc card (level, XP, Morale, stars, attributes, skills, traits, injuries, gear), recruiting and dismissing, captives with Terror, and the one relic shape for all seven Types.

Every number on this page is a starting sketch that testing may change (D-0321). Tickets, Unknowns and the reveal: [quests.md](quests.md). Needs, Terror goods, housing and Jobs: [base.md](base.md). Abilities, mods and HP in a fight: [combat.md](combat.md). Prestige from relics: [prestige.md](prestige.md). Images and AI calls: [ui-ai.md](ui-ai.md).

## Accepted next progression direction (D-0389)

Read the consolidated [D-0389](../decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md) and [training.md](training.md). Mercs/Thralls retain real EXP levels; effective level/HP is support-limited, wages use real level. **D-0390 corrects the cap rule:** real level (and each skill level) never exceeds what Morale/Terror supports when levelling; the XP bar holds at most one level of overflow, then stops; if support later falls, earned level stays, effective level/HP/usable skill follow support, wages use real level. Skills use BASE XP-earned levels independently of unit level. Prisoners have skill progression only, no Terror ceiling, and need earned Docile before skill lessons. Docile preparation requires Intimidation; other lessons do not require it but benefit. No rolled Docile, general trait courses or skill/effective-level wages. **Rules below are the current shipped baseline until implementation**, not proof the new caps/HP/preparation already exist.

## The merc card

A merc has a name, a star, a level with XP, Morale, five attributes, skills (each with a star and a level), traits, injuries and gear (D-0298, D-0304). The card shows all of it, with v4's emoji icons (D-0320). Persona adds a distinctive character hook beyond the listed traits (D-0343); Bio summarizes their life up to now, rooted in their former trade. Traits ground the Persona; the writing adds a particular way of acting, relating or a surprising side; Bio/history uses an A/An noun-phrase introduction (D-0343, superseding D-0342's descriptor-list interpretation); current captive/company status stays in the UI (D-0340). Both are short; the card and reveal show Bio first, then Persona, without labels, in GUI and CLI (D-0344). They come from the same recruit AI call and each keeps its own fallback if validation fails. Older saves may have only Bio, stored under the original backstory field. D-0358 also accepts optional speech-pattern guidance and two distinct short example remarks (D-0361) in the same recruit artifact; ordinary speech needs no distinctive quirk. Those fields guide quest bubbles without replacing Persona or Bio (D-0359); full merc details and CLI show the guidance/examples when present, while older saves keep ordinary speech without forced regeneration.

### Star
- **The merc's star (1★–5★, half steps) nudges probabilities; it is not a budget.** It tilts the skill-star roll upward and skews the ability mod count upward; a low-star merc can still roll a great skill (D-0298, D-0308).
- The star comes from the ticket: the ticket's star is the floor, with v4's pull ladder climbing from it (D-0304). Detail: [quests.md](quests.md).

### Level, XP and the level-up click
- **Levels run 1 to 20,** for mercs and skills alike; reaching 20 should be monumental (D-0291).
- **Merc XP and skill XP are separate** (D-0298). Merc XP comes from quests and from home work; skill XP comes from use: a worker's Job skill, both battle skills in a fight, a check's tested skill (D-0291, D-0298, D-0308).
- **Levelling up is a click, gated by Morale:** when a merc's XP is full, the player levels it up only if its Morale meets the next level's need. XP keeps filling while Morale is short, and none is lost; nothing decays (D-0298, D-0308).
- **The merc's level** caps every skill's trained level, sets HP (about +20% a level, sketch) and raises the Morale need and the wage (D-0291, D-0297, D-0298). Morale per level: [base.md](base.md); wages are paid weekly, even into debt: [loop.md](loop.md).
- **The Training Ground's Trainee Job** gives a merc XP only while it sits in that Job (D-0300). Detail: [base.md](base.md).

### Morale below the level's need
- **A merc whose Morale supports only a lower level works and fights with every skill's trained level capped at that level.** HP and the merc's level stay; it lifts as soon as Morale recovers (D-0298).
- **Nobody leaves** over unmet needs or unpaid wages; gold just goes negative (D-0291, D-0298).

### Attributes
- **Five: STR, DEX, INT, CHA, CON,** fixed at recruitment, never raised by levels (D-0293, D-0298).
- **Rolled each on its own, 5–15 on v4's bell curve:** 5 and 15 0.1%, 6 and 14 1%, 7 and 13 5%, 8 and 12 14%, 9 and 11 19%, 10 21.8% (D-0298). Traits then shift them (below).
- **Minor effects, 1% a point from 10** (sketch) (D-0298, D-0320):
  - STR +damage; DEX +attack speed (shorter cooldowns); CON +HP%; CHA +quest gold, summed over the squad (D-0298).
  - INT +1% a point to every non-battle skill's working level, on top of the skill's own attribute factor below, at home and in checks; merc XP no longer reads INT (D-0334, replacing D-0298's +merc XP). A weak ability fights at its base skill's level without it (Claude's reading).
- **Every skill has an attribute, and it changes the skill's level everywhere the skill is used:** at home (work points and Job output), in checks, and in the fight as its ability's level (D-0346, D-0325, D-0324, D-0332). The level it works at = effective skill level × (1 + 5% × (attribute − 10)): Athletics 5 with CON 12 works at 5.5; a 15 is +25%; points below 10 lower it the same way (Claude's reading). This replaces D-0298's "+1% worker output a point". Battle skills follow the same rule, three per attribute (table below); STR, DEX and CON keep their small fight-wide effects above as well (D-0332). The card shows both: "Cooking 5 (5.5 with CON 12)", and INT's 1% when it moves a non-battle skill: "Cooking 5 (5.7 with CON 12, INT 14)" (D-0334).

### Skills
- **Three kinds** (D-0296, D-0298); the list can grow with buildings.
  - **Battle (15), each with an attribute, three per attribute** (D-0332, D-0333):

    | Attribute | Battle skills |
    |---|---|
    | STR | Two-handed, Polearm, Throwing |
    | DEX | Dual Wield, Single Weapon, Shooting |
    | CON | Weapon and Shield, Unarmed, Berserk (D-0333) |
    | INT | Fire Magic, Frost Magic, Lightning Magic |
    | CHA | Holy Magic, Dark Magic, Animal Companion |

  - **Common (3), every merc has them:** Nature (INT), Athletics (CON), Mining (STR).
  - **Specific (14), only with a star:** Cooking (CON), Crafting (DEX), Tailoring (DEX), Survival (DEX), Performance (CHA), Negotiation (CHA), Leadership (CHA), Intimidation (STR), Lore (INT), Smithing (STR), Roguery (DEX), Animal Handling (CHA), Doctor (INT), Alchemy (INT).
- **Minimum stars** (D-0298): a skill can only be held at or above them.

  | Min | Specific | Battle |
  |---|---|---|
  | none | Cooking, Crafting, Tailoring, Survival, Negotiation, Intimidation | Two-handed, Polearm, Weapon and Shield, Dual Wield, Single Weapon, Unarmed, Shooting, Throwing, Berserk (D-0333) |
  | 2★ | Performance, Leadership, Lore, Smithing, Roguery, Animal Handling, Doctor | Fire, Frost and Lightning Magic, Animal Companion |
  | 3★ | Alchemy | Holy Magic, Dark Magic |

- **Skill stars run 1★–5★ in half steps.** An unstarred common skill sits at 1★; a starred skill is 1½★ or more (D-0291, D-0298).
- **Star caps on the trained level (soft):** 4 levels a star plus 1, floor 5: 1★ 5, 1½★ 7, 2★ 9, 2½★ 11, 3★ 13, 3½★ 15, 4★ 17, 4½★ 19, 5★ none. A skill's trained level is at most the merc's level and grows past its star cap only slowly (D-0291, D-0298).
- **Past the star cap, skill XP falls steeply:** −80% for the first level past it, −98% for the next, and so on (sketch), so a skill gets one, rarely two, levels past its star (D-0298).
- **A skill at the merc's level keeps its XP** and levels when the merc does (D-0298).
- **Effective skill level = trained level (whole, from XP) + gear mods (decimal).** Every formula that reads a skill level (ability damage, work output, check odds) takes the decimal unrounded, × the attribute's factor above (D-0325, D-0332). The merc-level, star and Morale caps apply to the trained part only (D-0298, D-0304).
- **Battle skills:** 0, 1 or 2 per merc, one locked ability each; an ability's level is its skill's, attribute factor in (D-0293, D-0298, D-0308, D-0332). The card lists them in the skills table beside the work skills, with their attribute, marked as battle skills; the abilities section stays (D-0332). Abilities and mods: [combat.md](combat.md).
- **Every merc has exactly 2 abilities** (D-0331). Each one its battle skills leave missing is a **weak ability**: a one-skill fighter gets 1, a merc with no battle skill gets 2. A weak ability:
  - is one of five generic abilities at half budget (50%/s), Physical, with no mods ([combat.md](combat.md));
  - is based on a non-battle skill: the first on the merc's highest-star non-battle skill, the second on the next; ties go to the higher trained level, then to the skill list's order;
  - fights at that skill's effective level (trained + gear decimals) × its attribute factor (D-0332, replacing D-0331's "without the factor"), so a 5★ Miner hits harder than a 1★ one;
  - trains its base skill in fights at the fight's rate, as a battle skill does; work and checks train it as before.

### Rolling a merc's skills
One reveal call builds the merc (D-0298, D-0304):
1. **Battle count:** 0 / 1 / 2 at 50 / 10 / 40% (sketch). Of the 3 starter mercs, the player's character is rolled at 4★, stands first in the roster and is the one sure to fight, with two real battle skills; the other two are 1★ and roll their battle count like any recruit (D-0331, replacing D-0298's 2 starters who can fight).
2. **Starred-skill slots:** 2: 5%, 3: 55%, 4: 37%, 5: 2.7%, 6: 0.29%, 7: 0.01% (D-0345, replacing D-0298's count sketch). Mean 3.3831 slots; 92% roll 3–4. It ignores the merc's star. Battle skills, one or two, take one slot together (D-0298). Two battle skills therefore make the actual rolled-skill total one higher: 2–8 overall, averaging 3.7831 under the normal battle-count roll. Default 1★ common skills and weak abilities are outside this budget. Existing mercs retain their skills; this affects new rolls.
3. **Each slot's star** is rolled from a distribution over 1½★–5★ tilted by the merc's star; working weight q^steps with q = 0.4 × 4^((merc★ − 1)/4), sketch (D-0298).
4. **One wild skill, completely random,** sits outside the deal (D-0298, D-0304).
5. **The deal:** about 2 × the remaining count, plain random, slightly skewed by the background; it holds no more minimum-star skills than there are rolled stars that meet them. Battle skills are dealt in the same call when the merc has the combat slot (about 4 for 2) (D-0298).
6. **The AI picks** count − 1 from the deal, in no order, and names the merc. The engine hands the rolled stars to the picks at random (stars are rolled per skill, as in v4; no AI ordering, D-0308), swapping only where a minimum isn't met; a pick still below its minimum is raised to it. Without the AI, the engine picks from the deal at random (D-0298, D-0304, D-0308).
7. **Weak abilities** (D-0331): the engine picks a different one of the five weak abilities for each weak slot and deals that slot three: its pick and two the merc's other slot doesn't hold. The AI picks one and names it from the base skill (a miner's Quick Strike might read "Pick Jab"); if the other slot's reply took that move first, the move stays and the AI's name still lands. Without the AI, the engine picks at random and the generic name stands.

### Traits
Everything about a merc that isn't a skill or an attribute is a trait. Traits are binary, show no star, and roll with a hidden rarity weight; the AI picks them from a deal (D-0298, D-0304). Effects stay mild.
- **Race (one):** human (none), wolfkin DEX +1 / INT −1, catfolk CHA +1 / CON −1, elf INT +1 / STR −1, dragonkin CON +1 / DEX −1, orc STR +1 / CHA −1 (D-0298).
- **Gender (one):** flavor only (D-0298).
- **Background (one):** no gameplay effect; it slightly skews the skill deal, and the AI reskins it (Laborer → Quarryman). The 25 backgrounds and their skews are in D-0298 (D-0298).
- **Body (0–2 at 70 / 27 / 3%, sketch), one per axis** (D-0298):

  | Axis | One end | Other end |
  |---|---|---|
  | Strength | Strong: STR +1 | Weak: STR −1 |
  | Health | Tough: CON +1 | Frail: CON −1 |
  | Agility | Nimble: DEX +1 | Clumsy: DEX −1 |
  | Wits | Clever: INT +1 | Dim: INT −1 |
  | Height | Tall: +5% damage, +5% cooldowns | Short: +5% dodge, −5% damage |
  | Build | Fat: CON +1, eats +25% food | Skinny: CON −1, eats −25% food |
  | Looks | Handsome / Very Handsome: CHA +1 / +2 (Beautiful by gender) | Ugly / Very Ugly: CHA −1 / −2 |

  Marks (40%, at most one): Sharp-eyed +5% crit chance; Scarred, looks only (D-0298).
- **Personality (1–3 at 25 / 50 / 25%, sketch), never both ends of a pair** (D-0298):

  | Pair | One end | Other end |
  |---|---|---|
  | Brave / Craven | STR +1, DEX −1 | DEX +1, STR −1 |
  | Calm / Wrathful | CON +1, STR −1 | STR +1, CON −1 |
  | Humble / Proud | CON +1, CHA −1 | CHA +1, CON −1 |
  | Patient / Reckless | CON +1, DEX −1 | DEX +1, CON −1 |
  | Gregarious / Quiet | CHA +1, INT −1 | INT +1, CHA −1 |
  | Kind / Cruel | CHA +1, STR −1 | STR +1, CHA −1 |
  | Stubborn / Fickle | STR +1, INT −1 | INT +1, STR −1 |
  | Zealous / Cynical | CON +1, INT −1 | INT +1, CON −1 |
  | Chaste / Lustful | INT +1, DEX −1 | DEX +1, INT −1 |
  | Honest / Deceitful | CHA +1, DEX −1 | DEX +1, CHA −1 |
  | Temperate / Greedy | wage −20%, squad quest gold −5% | wage +20%, squad quest gold +5% |
  | Diligent / Lazy | +10% home output, −1 Morale | +1 Morale, −10% home output |

  Mood spectrum (at most one, on 30% of mercs, sketch): Depressive −2 Morale, Pessimist −1, Optimist +1, Sanguine +2 (D-0298).
- **Injury:** earned on quests (below).

### Injuries and death
- **A merc at 0 HP is out of the fight and takes 1 injury;** it returns in the next fight from 1 HP plus the fixed heal after each fight (D-0305, D-0324). Detail: [combat.md](combat.md), [quests.md](quests.md).
- **Each injury is an injury trait at −4 to one attribute,** kept until treated (D-0298, D-0305): Broken Arm, Torn Muscle, Bad Back STR; Twisted Ankle, Sprained Wrist DEX; Concussion, Ringing Ears INT; Black Eye, Shaken CHA; Cracked Ribs, Deep Gash, Fever CON.
- **At most 3 injuries; the 4th kills** (D-0305). Death and dismissing are the only losses (D-0291).
- **The Infirmary's Patient Job heals injuries:** each injury needs work points from the Doctor's output, more for a higher-level merc; one injury at a time, the worst (oldest) first; with no Doctor a Patient heals slowly on its own (D-0305; Claude's reading, E-0039). Detail: [base.md](base.md), [quests.md](quests.md).

### Gear on the merc
- **One kit worn, no slots; a locker of 4 (1 worn, 3 spare),** swapped freely between quests (D-0304).
- **A kit is the whole outfit** ("Worn Mercenary Outfit"): a star, an item level and skill mods, no subtype, no Craftsmanship (D-0304).
- **A mod adds a decimal skill level** to any skill, battle or not ("+0.9 Doctor"), growing with its stars to about +3 at 5★ (sketch) (D-0304).
- **The item level caps the mods' stars** (the relic cap table below); the kit's star tilts them. Mod count starts from v4's odds, with a 1★ piece always 1 mod (v4's 0-mod chance dropped: a 0-mod piece does nothing); the table is in [quests.md](quests.md) (D-0304, sketch).
- **Forging:** an identified material is sold, or forged for gold at the Smithy (built, no worker) onto one merc. The forge rolls one outcome: as is (most); +1 random mod; one mod +½★, even past the level cap (rare); one mod −½★ (rare). It never destroys the piece; 5★ stays the hard cap (D-0300, D-0304).
- **Forged gear is bound to its merc and never sells** (D-0304). **Gear quality** is its highest mod star (D-0304).
- **Captives wear kits too** (D-0300, D-0304).

## Recruiting and dismissing
- **Recruits arrive as Strangers** (recruit tickets) from the Inn, quests and the Market; Meet reveals them instantly, several at once (D-0300, D-0304, D-0320). Detail: [quests.md](quests.md).
- **After the reveal the player hires or passes.** Hiring needs a free Dormitory room (one room per merc) (D-0300).
- **The roster grows by finding better recruits;** some are junk and the player dismisses them (D-0291, D-0321).
- **Dismissing removes a merc for good** and frees its room. Mercs never sell (D-0291, D-0301).

## Captives

**Accepted request extension, not implemented:** D-0389 keeps Prisoners for sale only and Thralls for work/loans; Docile is earned by Intimidation-led WP preparation and gates prisoner skill lessons. Prisoners have no Terror skill cap. D-0389 consolidates role/progression/trainer rules, earned Docile and remaining induction/capacity tuning; merc/thrall character EXP is retained. Pool/training rules are not implemented; remaining numerical defaults are identified separately in D-0389. Current shipped captive rules follow below; existing captives are not automatically reclassified.
- **A captive is a merc that can't go on quests:** the same generator, battle skills included (D-0299).
- **Captives come as captive tickets** (Strangers you Meet) from quests and the Market; after the reveal the player keeps or passes. Keeping needs a free cell (D-0300, D-0304).
- **Captives work Jobs and level from their work XP;** the Training Pit's Trainee Job adds XP (D-0299, D-0300).
- **Terror replaces Morale:** it gates the captive's level-up click the same way, and a captive has no needs of its own (D-0299, D-0308). Terror's dreads and goods: [base.md](base.md).
- **Worker slots are merc-only, captive-only or either;** a captive fills only the last two (D-0299).
- **Captives sell for gold** (D-0291, D-0301). Market: [quests.md](quests.md).
- **Captives never become mercs, escape or revolt in v5** (D-0308).
- **Captives come into play around base tier 2;** the balancer sets when (D-0300).

## Relics

### The one shape
Every Type has the same shape (D-0299):

| Part | Rule |
|---|---|
| **Type** | Required: Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment ("Decorative Equipment" in game) |
| **Subtype** | Optional, from the Type's list; Tool has none |
| **Star** | Rolled at the drop; tilts the quality stars, as a merc's star tilts skill stars |
| **Level** | The quest level it dropped from; static; it only caps quality stars |
| **Craftsmanship** | Always there, always star-rolled |
| **Rolled qualities, 1–3** | At most one from each group, written "Group: Value": **Skill** (19: the 17 non-battle skills, Combat, Magic), **Element** (6: Enchanted: Fire, Ice, Thunder, Holy, Dark, Physical), **Style** (11) |

- **Subtypes** (D-0299): Furniture: Bed, Seat, Table, Storage, Workbench, Light. Decor: Painting, Statue, Tapestry, Trophy, Tabletop, Greenery. Literature: Book, Scroll, Map, Tablet. Baubles: Toy, Charm, Curio, Tableware, Treasure, Accessory. Restraint: Cage, Chains, Punishment, Bindings. Equipment: Weapon, Armor, Clothes.
- **Styles, each linked to races** (D-0299): Elven (elf), Tribal (wolfkin), Arabesque (catfolk), Ancient (dragonkin), Martial (orc), Rustic (northern human), Medieval (western human), Japanese (eastern human), Tropical (southern human), Classical, Gothic. A Style's stars are its beauty.
- **Combat and Magic are relic-only umbrellas** over the battle skills; no relic rolls a battle skill itself; skill minimum stars don't apply (D-0299).
- **Each quality has a display name and an AI name;** a Style's name is both (D-0299).
- **Level cap on quality stars** (one table for relics and gear): level ≤5 1★, ≤7 1½★, ≤9 2★, ≤11 2½★, ≤13 3★, ≤15 3½★, ≤17 4★, ≤19 4½★, 20+ 5★ (D-0299, D-0304).
- **Relics have no effects of their own and no mods;** only a slot gives them a use (D-0299).

### Rolling a relic
- **The same picker as mercs** (D-0299, D-0304): the engine rolls the count of rolled qualities (1–3) and each one's star (tilted by the relic's star, capped by its level); one quality is completely random; the AI picks the rest and the subtype (or none) from an engine deal and names the relic from its Type, subtype and the ticket's text. Without the AI, the engine's deal stands.
- Relics arrive as Unidentified relics (tickets) and are identified instantly (D-0304). Detail: [quests.md](quests.md).

### Relic slots and the rating
- **Where:** one relic slot per building, one per merc room, one per captive cell (D-0300, D-0303). When each opens: [base.md](base.md).
- **Any relic fits any slot.** Type, subtype and qualities are wants; each match raises the slot's score (D-0300).
- **Score = Craftsmanship stars + the stars of every wanted quality the relic has,** plus the Type and subtype matches; more is better, nothing caps at a grade (D-0299, D-0300).
- **What a slot wants** (D-0299, D-0303):
  - A building's slot: its Job's skill, the Style its theme sets, and one random want from the engine.
  - A merc's room: follows the merc; the AI picks one Style and one quality from a deal (the merc's race's Style dealt about half the time), and the engine adds one random want.
- **What the score does:** in a building, a small building mod (a trinket); in a room, that merc's Morale; in a cell, that captive's Terror (D-0299, D-0300, D-0303). Each placed relic also adds a little Prestige: [prestige.md](prestige.md) (D-0292).
- **Relics move freely between slots;** nothing rewards rotating them (D-0292).
- **Relics sell for gold,** the emergency gold (D-0291, D-0301).

## Images
- **Unit art is a fixed set shipped with the game:** a merc shows the sheet of its race, gender and highest-star skill, and a captive shows the sheet of its own race, gender and top skill (D-0327, which supersedes D-0316). A game never generates unit images.
- **Berserk's art row ships** (D-0333; E-0041's table redo, 12 sheets): a unit whose top skill is Berserk shows its Berserk sheet. A skill with no art row falls back to the unit's next-highest skill (`ART_PENDING`, empty now). Claude's reading (build).
- **Berserk's look** (designer, 2026-11-03, for the 12 sheets' prompts): "for berserker they should either wield two handed or bare-handed. in particular for dragonkin and wolfkin males can just use claw or bites. wolfkin berserker in particular should be as skimpy as possible -- its a berserker after all." So: a two-handed weapon or bare hands; dragonkin and wolfkin men may fight with claws or bites; the wolfkin Berserk sheets are as skimpy as possible (within the SFW art rules).
- **The reveal shows the sheet at once,** the splash plus six poses (D-0319), in every AI mode (D-0327). Detail: [ui-ai.md](ui-ai.md).

## Not in v5
- Skill Star-up, the item that raises a skill's star (D-0308).
- Trait choice at level-ups; the incapable and renown trait classes (D-0298).
- Path of Exile-style currencies: relic star and quality rerolls, Hone, Kit Mod Reroll (D-0299, D-0304).
- Captive rerolls, captive-to-merc conversion, escapes and revolts (D-0299, D-0308).
- A Fear dread for captives (D-0299).
- Training Ground skill focus (D-0300).
- Race preferences in needs (D-0300).
- Relationships, faith, evolving stories and the AI game master (D-0291, D-0298).
- Tier 5, the step past level 20 (D-0300).

## Open details
- **Recruit level:** recruits and captives join at Lv 1 with every trained skill at 1; the ticket's level applies to relics and gear only. Claude's reading.
- **Two battle skills' stars:** the combat slot counts once, but each battle skill gets its own star from the distribution and must meet its minimum. Claude's reading.
- **The wild skill** is drawn from the non-battle skills; battle skills come only through the combat slot. Claude's reading.
- **Background skew:** a background's listed skills are weighted ×1.5 in the deal. Claude's reading.
- **Rolled-quality count for relics:** 1 / 2 / 3 at 40 / 40 / 20% (sketch). Claude's reading.
- **Type and subtype match:** each adds 1 to the slot score (sketch). Claude's reading.
- **Cell wants** follow the captive, as a room's follow its merc. Claude's reading.
- **Captives draw no wage.** Claude's reading of D-0299 and D-0308.
- **Sell prices** for captives and relics go by star and level, priced by the balancer. Claude's reading.
- **Passing a revealed recruit** leaves nothing; a revealed captive not kept can still be sold. Claude's reading of D-0301 and D-0304.
- **Faces** (mercs and captives) come from their sheet's splash; initials remain only as a fallback for a missing file (D-0327).
- **Terror below the level's need** caps a captive's skills as low Morale caps a merc's. Claude's reading of D-0299 ("works the same way").
- **Trainee XP** is merc XP, scaled by the training building's output; a merc Trainee also drills each battle skill (20 skill XP a week × the output, about two fights' worth), so a fighter who never quests can catch up (D-0291's catch-up building). Claude's reading of D-0300 (E-0043 round 8b; E-0042: battle skills grew only by fighting, so a new third fighter came to squad 3 at Lv 6 with Power 31).
- **XP edge cases:** a goer on a retreat or wipe gets quest XP by the share of nodes passed; a Patient gets no XP that week; each Trainee's XP is the Trainee XP × the training building's full output (Trainees don't split it); a skill at the merc's level banks at most one level's XP. Claude's reading (build).
- **Relic Craftsmanship** is rolled from the relic's star and is not capped by its level (the level caps quality stars only). Claude's reading (build).
- **Looks:** a Looks body trait is the Very step (±2 CHA) 25% of the time (sketch). Claude's reading (build).
- **Weak abilities' base skills** are set when the merc is built and set again once its skill picks change (a starter's opening skill, the AI's picks); after that they stay, so a renamed ability keeps its skill. A save from before D-0331 gets its weak abilities on load (the engine's pick, generic names). Claude's reading (build).

## Core gaps
None.

## Build checklist
1. A merc's level never exceeds 20, and no skill's trained level exceeds the merc's level (D-0291).
2. With full XP, a merc levels up only on the player's click and only if its Morale meets the next level's need; while blocked, XP keeps accruing and is never lost (D-0298, D-0308).
3. A merc whose Morale supports a lower level L has every skill's trained level capped at L; its merc level and HP are unchanged, and the cap lifts when Morale recovers (D-0298).
4. Merc XP comes from quests, home work and the Trainee Job; skill XP only from using that skill, the Trainee Job's drill counting as use of the battle skills (D-0298, D-0300, D-0308; E-0043 round 8b).
5. A skill's XP gain is cut to 20% for the first level past its star cap and to 2% for the next (D-0298).
6. Star caps follow the table: 1★ 5, 2★ 9, 3★ 13, 4★ 17, 5★ none (D-0298).
7. Effective skill level = trained level + gear mods, read unrounded by every formula; caps touch only the trained part (D-0298, D-0304).
8. Every merc has Nature, Athletics and Mining at 1★ or more; a specific skill appears only with a star of 1½★ or more (D-0298).
9. No merc holds a skill below that skill's minimum star (D-0298).
10. A merc has 0, 1 or 2 battle skills (D-0298); a new game's first starter is 4★ with two battle skills, the other two 1★ with a battle count rolled like any recruit's (D-0331).
10a. Every merc and captive has exactly 2 abilities: its battle skills' plus weak ones; its two weak abilities differ, and each sits on a non-battle skill in star order (D-0331).
10b. A weak ability's level is its base skill's effective level (trained + gear decimals) × its attribute factor (D-0331, D-0332); a fight gives its base skill the fight's skill XP (D-0331).
11. Attributes are 5–15 at roll, fixed for life except through traits and injuries; each attribute's effect is linear in its distance from 10 (D-0298, D-0320).
11a. Every skill works, at home, in checks and as its ability's level in the fight, at its effective level × (1 + 0.05 × (its attribute − 10)) (D-0346, D-0325, D-0332).
11b. Every battle skill has an attribute, and the card's skills table lists battle skills with it (D-0332).
12. A merc has exactly one race, one gender and one background, 1–3 personality traits and never both ends of a pair (D-0298).
13. A background has no gameplay effect beyond the skill deal (D-0298).
14. A merc at 0 HP takes 1 injury; each injury is −4 to one attribute until the Infirmary heals it; the 4th injury kills (D-0298, D-0305).
15. A merc wears one kit and holds at most 4; forged gear is bound to its merc and can't be sold (D-0304).
16. No gear mod exceeds 5★; a forge's +½★ may pass the item level cap (D-0304).
17. A recruit can be hired only into a free Dormitory room, and a captive kept only into a free cell (D-0300).
18. Dismissing removes the merc for good; no action sells a merc (D-0291, D-0301).
19. A captive can never be put on a quest squad or into a merc-only slot (D-0299).
20. A captive levels up only on the player's click, gated by its Terror (D-0299).
21. Captives and relics sell for gold at any time (D-0301, D-0320).
22. Every relic has a Type, a star, a static level and Craftsmanship, and at most one quality from each of Skill, Element and Style (D-0299).
23. No relic quality star exceeds the level cap (level 12 → at most 3★) (D-0299).
24. No relic rolls a battle skill as a Skill quality; Combat and Magic stand in (D-0299).
25. Any relic can be placed in any relic slot; matches only change its score (D-0300).
26. A slot's score counts Craftsmanship stars plus every wanted quality's stars (D-0299).
27. A merc or captive shows the fixed-set sheet for its race, gender and top skill, in every mode; a game never requests a unit image (D-0327).
28. With the AI off, the engine alone builds a valid merc, captive, relic and kit from its own deal (D-0298, D-0299, D-0304).
