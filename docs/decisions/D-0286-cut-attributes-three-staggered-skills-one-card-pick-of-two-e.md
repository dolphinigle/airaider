---
id: D-0286
title: Cut attributes: three staggered skills, one card pick of two each level, traits replace stats
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-27
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing (2026-10-27): "attributes that can increase as you level up doesnt really work. Just adds to balancing complexity." "two abilities at level up is too much." "leveling is exhausting, because you have to decide between two attrs, and its unclear how they relate to the skills. it also becomes HARD to balance / have unique skill combinations." Today a card flips attribute + skill level (D-0069), so a merc's power depends on whether its stats match its skills; the balance sims draw random squads and miss that (v4-scope owed item 2). Level ups give a stat pick (D-0252 → D-0253) and 2 cards on even levels (D-0244).

## Decision

The designer's proposal, verbatim: "a unit starts with THREE skills (so we no longer have the \"pick a skill at level 3\"). At level 1, the skills are leveled: one level 0, one level 1, one level 2. You get an ability at start for all three, so you start with three abilities. Then, whenever a skill becomes multiple of three, you learn one ability out of TWO choices. This way each skill gives ability at: level 0, level 3, level 6, level 9, 4 times. so AI picks 8 abilities per skill, then engine or ai pair them 2-2-2-2, offers ONE skill at each level up. the non battle skill remains, with one free selection at level 5. Instead of STATS, we use traits instead to reflect them. for example, instead of LUK stat, we have Lucky trait that gives more head chance and Unlucky trait that is the opposite."

Read as rules:
- **No attributes.** Stats, talents, the level-up stat coins and their pick, two-attribute skills and race's +1/−1 go.
- **Three battle skills from the start**, at skill levels 0, 1 and 2 at merc Lv 1; skill levels still follow the merc's level (D-0244). No Lv 3 skill pick.
- **Cards:** each battle skill gives a card at skill levels 0, 3, 6 and 9. The AI picks 8 cards per skill; the engine or the AI pairs them; each card step offers a pair, and the player keeps one. The stagger makes exactly one pick a level from Lv 2 to Lv 10 (Lv 2 the third skill, Lv 3 the second, Lv 4 the first, and so on).
- **Check skills stay**, with the one free pick at Lv 5.
- **Traits carry what stats did:** Lucky / Unlucky (heads), and in the same way HP, speed and quest gold.

## Consequences

- One shape of power for every merc: no stat-skill mismatch, so squads are comparable and the balance bench can stop drawing random teams for the wrong reason.
- One small, clear decision per level instead of a stat pick plus two cards.
- Supersedes, when accepted: D-0018 (talents), D-0069 in part (coins = attribute + skill), D-0113 (rolled stats), D-0244 in part (card skill levels), D-0252 → D-0253 (the stat pick), D-0277 (two-attribute skills), D-0104 / D-0114 / D-0279 in part (the Lv 3 offer, 6 of 12 becomes 8).
- Touches mercs.md (stats, talents, skills, abilities, level up), equipment.md (kit mods that add stats), statuses.md and quests.md (checks), ability-budget.md (none of its prices change), the GUI's stat and attribute tags, the AI recruit and abilities calls.
- Engine (Claude's): a card's coins become a base plus its skill level, scaled so a merc's damage still grows by level as now; the level-0 skill stays the weakest of the three, a main skill and two side skills.

## Build identity (tank or not): two options (designer, 2026-10-27)

"I think the way to do this is to assign some stat bonuses to the skills. for example, sword and shield skill naturally gives you some extra HP."
- **A. Static attributes.** "we keep attributes, but they no longer increase via level ups. They remain STATIC since recruitment. Damage no longer SCALES from attributes. the attributes only effect is their passives, for example, LUK increasing coin head chance, STR increasing PHYSICAL and CHAOS damage, etc. SKILLS give bonus to the attributes, for example, two handed gives +4 STR, sword and board gives +1 str and +3 con, etc."
- **B. Skill passives.** "make skills give PASSIVE bonuses. for example, sword and shield gives passive +30% HP."
- Claude's lean: **B**. One step from skill to effect, read on the skill itself ("Weapon and Shield: +30% max HP"), priced on the budget so skills stay even; per-merc variety comes from traits (Strong, Lucky, Tough) and skill stars. A keeps rolled stats and race's +1 / −1 at the cost of a second layer (skill → stat → effect) and a stat-to-damage link, small and static but still a link to balance.

**Designer's pick (2026-10-27): A, static attributes, for now.** "Let's keep attributes for now. If it doesnt work ill switch to turning it off." So the "No attributes" rule above becomes: attributes stay, rolled at recruitment (5–15, race +1 / −1), **never grow**, and **no longer scale card coins**; each has a passive, and battle skills add to them. Talents and the level-up stat pick still go. The fallback is B.

## Rework plan (recorded 2026-10-27, not started)

1. **Attribute effects** (first; Claude's proposal below, the designer rules).
2. **Skill attribute bonuses:** a table, every battle skill giving a set bonus from its theme (designer: "two handed gives +4 STR, sword and board gives +1 str and +3 con"); Claude drafts from the skill themes, the budget checks no skill gains more than another.
3. **Skills and cards:** three staggered skills, the pairs of 8 per skill (the open questions below).
4. **Engine (Claude's):** card coins from the skill level alone (sized so damage still grows by level); attribute passives; talents, the stat pick and two-attribute coins cut; HP and speed from the new rules; checks.
5. **AI calls:** the recruit call deals 3 battle skills (no Lv 3 offer); the abilities call picks 8 and pairs them.
6. **GUI and text UI:** the level-up pick of two cards; the merc sheet shows each attribute with its sources (roll, race, skills) and its effect.
7. **Balance bench** on player-built squads (v4-scope owed item 2), then play. If attributes still don't work, switch to B.

## Attribute effects: Claude's proposal (to rule)

Attributes run about 5–19 (roll, race, skill bonuses) and never grow, so every passive counts from 10 and is sized so the usual range moves its number by about ±15–30%. Each attribute has **one fight effect**, and **checks flip attribute + skill level** (the attribute alone untrained), which is where the roleplay shows.

| attr | fight effect (per point from 10, reduced below) | outside fights |
|---|---|---|
| STR | +3% Physical and Chaos damage (designer's example) | Athletics-type checks |
| INT | +3% Fire, Frost and Lightning damage | +3% merc XP (kept) |
| DEX | speed: +1 speed coin per 2 points | Thievery-type checks |
| CON | +4% max HP (today 10%, sized for growth to 20) | Survival-type checks |
| CHA | +3% healing, shields and stress relief given | quest gold, summed over the squad (kept) |
| LUK | +1 heads point on every coin (50% at 10) | none |

- STR and INT split damage by type, so a fire mage wants INT and an axe wants STR, without coins tied to stats.
- CHA becomes the support stat (healers and Leadership); CON the tank stat with Weapon and Shield's bonus.
- What a check skill's attribute is stays as today's table (each check skill names one).

**Designer's starting suggestions (2026-10-27):** "STR: +10% chaos/physical damage. INT: +10% elemental damage. CHA: +10% heal/shield. CON: +10% HP. LUK: +x% coin flip chance. DEX: speed tiers". Same mapping as Claude's table. Open: whether +10% is per point from 10 (STR 5–19 then spans −50% to +90%, a roll alone nearly triples damage between two mercs) or a smaller step; DEX as speed tiers (bands of DEX, each a set speed, read at a glance); LUK's step (Claude: +1 heads point a point, 45–59%).

**Designer (2026-10-27): "ok how about 5%? attributes generally run from 7 to 19. we want tanks to be tankier than non tanks though."** Working: **5% a point from 10** (7 → −15%, 19 → +45%). Tanks: Darkest Dungeon's base HP runs about 31–35 for its front tanks (Crusader, Man-at-Arms, Leper) against about 17–24 for back-rank and support heroes (Antiquarian, Occultist, Jester, Plague Doctor, Vestal), so a tank has about **1.5× a typical non-tank's HP** (2× at the extremes), and tanks lean on Guard, Block and Taunt cards on top. At 5%, a tank skill's CON bonus has to be big (+4 to +5) to reach that: CON 17 (+35%) against a damage dealer's CON 8 (−10%) is 1.5×.

**Designer: "i think we can also remove some skills that doesnt work."** A step before the skill bonus table: the designer cuts skills from the list. **Two or three battle skills** is open (the goal is 12 battle cards either way: three skills × 4 cards at skill levels 0, 3, 6, 9; or two skills × 6 cards, at levels 0, 2, 4, 6, 8, 10, staggered 0 and 1 so each level still gives one pick).

**Skills cut (designer, 2026-10-27): "doesnt work: Executioner, retaliation, precision, concentration".** 31 battle skills become 27: 8 weapon styles, 5 magic, 3 fighting styles (Berserk, Stealth, Dirty Fighting), 2 defense (Defender, Survivor), 7 support, 2 exclusive. Their mechanics stay where other skills use them (Riposte on Single Weapon, low-HP payoffs, heads tokens); their cards leave the deals; the budget's Executioner reach rule goes with it.

**Designer (2026-10-27): "we can let str/int be 5%. but CON should be higher, maybe 8%. CHA also 5% i think."** Working: STR, INT, CHA 5% a point from 10; CON 8% (7 → −24%, 19 → +72%). The tank target then needs a smaller CON bonus: CON 16 (+48%) against CON 9 (−8%) is 1.6×.

**Designer leans two battle skills:** "benefit of TWO is: (1) need less skills overall, and (2) allow team synergy more instead of self synergy." So: two battle skills, 6 cards each; the AI picks 12 cards per skill and pairs them (every kit has 15+ bases); one of the two is a weapon or magic skill (the front-attack rule). **The count (Claude):** Lv 2 to Lv 10 is 9 level ups, so one pick a level gives 9 cards; 12 needs 3 at the start, with three skills one each, with two the main skill starts with 2 and the side skill with 1. **Designer's progression (2026-10-27):** "start with one skill at level 1 and one at level 0. You learn new skill at: start (one each), then at every even level. so: (two skills at level 1), then one each at 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, for a total of 12." So the main skill sits at the merc's level and the side skill one behind; each gives a card at the start and at its even skill levels (2, 4, 6, 8, 10): the main skill's picks land on merc Lv 2, 4, 6, 8, 10, the side skill's on Lv 3, 5, 7, 9, 11. Two start cards plus one pick at each level up from Lv 2 to Lv 11 is 12, six a skill. (Claude: Lv 10 → 11 takes 160 on-level quests on today's curve, D-0267, so the 12th card is an endgame chase.)

**Designer (2026-10-27): 10 cards, and "lets keep simple and just have two battle skills and two non battle skills. no extra non battle skill at level 5."** So a merc has **2 battle skills and 2 check skills**, all from recruitment, with no Lv 3 or Lv 5 pick. **10 cards**, 5 a skill: one at the start, then at skill levels 2, 4, 6, 8; the main skill's picks on merc Lv 2, 4, 6, 8, the side skill's on Lv 3, 5, 7, 9; each pick one of two. The AI picks 9 per skill (the start card plus 4 pairs). Lv 10 and up give no card (past the soft cap; star-ups and gear carry the endgame). Replaces the 12-card layout above. Also supersedes, when accepted, D-0083 (3 check skills) and the Lv 5 check pick.

## Designer rulings, 2026-10-27 (eleven points)

1. **Each battle skill gives 4 attribute points**, split differently per skill.
2. **Balance testing** stays on player-built squads, not completely random ones ("player has agency"); with no stat-skill mismatch it should be easier.
3. **Checks:** attribute + skill level, the attribute alone untrained ("wasnt an issue before").
4. **The AI picks the starting cards**; fewer AI calls with these cuts. **The AI also names each merc's class**, text only (two-handed + holy: "Paladin"), flavor.
5. **Every attribute point is worth the same.** The per-point sizes (5%, CON 8%) are tuned on the bench until a point of each is worth the same; so a skill's 4 points are worth the same whatever the split.
6. **Heals and shields scale like damage**, a bit by merc level, mimicking Darkest Dungeon. Claude checked DD (wiki.gg): over its five upgrade levels the Crusader's HP goes 33 → 61 (×1.85), his damage 6–12 → 10–19 (×1.6), the Vestal's Divine Grace heal 4–5 → 8–9 (×1.9). So a DD heal stays about the same share of a hero's HP all career (about 14% of the Crusader's). Working: heals and shields a set share of the level's standard merc HP (30 + 3 a level, ×1.9 from Lv 1 to Lv 10, as DD), not of the target's max HP; damage grows about ×1.6 over the same span.
7. **Ailment cards get stronger:** a card that only inflicts an ailment can put 90–100% of a hit's worth into it, not "10% of the damage as bleed"; the ailment mods instead **convert** part of the hit (working 50%) into the ailment.
8. **Chill needs a rework** with these changes.
9. **The card redesign after this encourages synergy:** most kits lack something, so teammates fill it.
10. **Traits get mathed out:** about **10% as the default size** of most trait effects; **more traits now that attributes are static**, such as Smart / Dumb (INT up / down) and the like for each attribute.
11. **Less starting randomness** now that attributes are static.

Claude's working answers for 10 and 11: an attribute trait is ±2 points (10% for STR, INT, CHA); the roll narrows from 5–15 to about **8–12**, so roll, race ±1, a trait ±2 and the skills' 4 points land in the designer's 7–19.

**Designer (2026-10-27) on 11:** the roll "should still follow normal distribution. just the variance should be lowered significantly so +1 -1 are common, +2 -2 rare, +3 -3 are extremely rare, +4 -4 is like 1 / 1000000." Working (Claude): each attribute 10 + a normal roll with σ ≈ 0.7, rounded: 10 about 52%, ±1 about 44%, ±2 about 3%, ±3 about 1 in 2,800, ±4 about 1 in 1.7 million. These changes are general balance changes from the designer's playtesting.

**STR and INT reopened** (designer: "i still dont like STR/INT thing ... it feels wrong to make them buff damage only for damage types").
Claude offered a split by how a merc wins (STR how hard you hit, INT how well your effects work). **Designer's ruling (2026-10-27): "STR: +5% direct damage. INT: +5% ailment damage, +2% ailment/debuff land chance. 5% debuff land chance is too OP."** So, per point from 10: STR +5% direct damage (every hit, any type); INT +5% ailment damage (bleed, burn, poison ticks; Shocked's cash-in counts as ailment damage, working) and +2 percentage points of land chance (INT 7 → −6, INT 19 → +18). Ailments with potency always land (D-0255), so the land chance works on statuses without potency: Weak, Vulnerable, Stun, Marked and the rest. Replaces the damage-type split in the table above.
**Designer (2026-10-27):** "int shouldnt affect stun, stun is not debuff its its own thing." So INT's land chance covers debuffs only, never Stun. **DEX:** "make DEX more granular. probably just 1 coin per stat is good enough now that it never increase outside of stat? or one every 2 dex." Working: **1 speed coin per DEX point** (attributes now sit mostly at 9–14, so one every 2 would leave most mercs on the same speed); one every 2 is the fallback if speed spreads too far on the bench. LUK stays on Claude's working +1 heads point per point for the bench.

**Core identities (designer, 2026-10-27):** "Direct damage is strong against low hp enemies in general, while ailments is stronger against either high hp enemies, or low hp enemies with blocks and other damage mitigations." "ailments is weak vs enemies with wards and stuffs -- some enemy mods should give wards / blocks at start, some enemy TYPES start with block/wards." So STR (direct) finishes low-HP foes and loses to Block, Dodge and shields; INT (ailments) grinds high-HP foes and gets past Block, and loses to Ward. Foes force the mix (enemies.md). Claude's draft of every skill's points, identity, gap and synergies: the page "Battle Skill Identities" (https://claude.ai/artifact/JzcML5WDJJKdi7LcsnwM9K), under review.

**Skill rulings (designer, 2026-10-27), one skill at a time on the page:**
- **Two-handed: STR 4.** "Heavy hits, cleaves, attacks with drawbacks, armor break, stun", plus knock-backs ("two handed should ALSO knock back enemies"), and "MINOR bleed like a small number of skills do bleed" on bladed cards. Every skill states its ranks (Two-handed is used from 1–2 and hits 1–2). Knock-backs roll against Move resistance, which mercs and foes already have (D-0207).
  Its squad synergies: buffers (Strength on it), cards that pull foes forward, cards that remove debuffs (its drawback attacks debuff itself), and defenders who protect it while it is Vulnerable.
  Its key cards (designer): Cleave (from 1–2, hits foes 1 and 2), Uppercut Swing (from 1, hits 1, big damage, knocks the foe back 2, 2 Vulnerable on self), Wide Cleave (from 1, hits 1–3, steps self back 1), Sunder (from 1–2, hits 1–2, Physical vulnerability), Stun (from 1–2, hits 1–2, Stun).
- **Single Weapon (designer):** high DEX (STR 1, DEX 3), "so it can start fight by buffing self with dodge". Used from 1–3 and hits 1–3, rank 3 minor (weaker) both ways. Theme: Dodge, self-movement mostly forward, Riposte, accurate attacks that ignore Block and Dodge. It takes over Polearm's forward-moving identity; Polearm gets a rework later. Key cards: Lunge (from 2–4, advances up to 3, more damage the further it moved), En Garde (from 1–3, hits 1–2: small damage, Dodge and Riposte on self), Precise Strike (from 1–2, hits 1–2, ignores Block and Dodge). Also a minor Bleed: Blood Slash (from 1–2, hits 1–2, medium Bleed). The AI's card list marks thrusting or slashing. Its synergies: movement cards or a forward-moving ally to "dance" with, allies' healing and Block for better Ripostes, and cards that give it Taunt to draw hits for its Ripostes. Then (designer, 2026-10-28) a card from 1–2, hits 1–2: minor damage, steps back 1, Dodge on self (Strike and Step Back).
- **Two-handed adds Bleeding Cleave** (from 1–2, hits both foes 1–2, minor Bleed).
- **Dual Wield (designer): STR 1, DEX 2, INT 1.** Theme: Bleed, some debuffs, some area, exploit cards, big multipliers on conditions; "multihit doesnt work so remove that niche". Used from 1–2, hits 1–2, rank 3 minor. Key cards: Bleeding Cut (medium Bleed), Hamstring (Bleed and Slow), Open the Wounds (deals the target's Bleed at once), Bleed Exploit (more damage on a bleeding foe), Whirling Blades (hits both foes). Synergies: defenders (it is frail), Festering, bleed stackers.
- **Weapon and Shield (designer):** used from 1–2 with rank 3 minor, hits 1–2. Theme: Block, Taunt, shields, Riposte, Stun. "the niche of turning block into offense is fun but should be polearm" (for the Polearm rework). Key cards: Taunt (from 1–3: Taunt 2, 2 Block on self), Shield Crush (from 1–3, hits 1–2: damage, Stun, knock-back), Shield Charge (from 3–4, hits 1–2: damage, advances 2, Block; out of position, so more budget), Shield Counter (hit, Riposte, Block). Taunt Strike (from 1–2, hits 1–2: damage, Taunt, Block). Attributes stay STR 1, CON 3. Synergies: frail damage dealers, healers.
- **Shields cut from the kits (designer, 2026-10-28):** "remove \"shield\" from weapon and shield. shields in general doesnt work from earlier, made things too easy and healer kinda useless." Weapon and Shield's theme is Block, Taunt, Riposte, Stun. The card redesign drops shield (HP absorb) cards and mods; CHA scales heals only. Claude moved the CHA points that only fed shields: Frost INT 2, DEX 1, CON 1; Defender CON 3, DEX 1 (its Guard lands before foes act).
- **Polearm (designer, reworked):** Block, build-up, some Bleed, selective reach, pulling and pushing foes. Key cards: Brace (from 2–3: 3 Block on self), Impale (from 2–3, hits 1–3: spends all Block, damage per Block spent), Hook (from 2–3, hits 2–4: pull), a plain attack (from 2–3, hits 1–3), one that hits rank 4 only (from 2–3), a Bleed attack (from 2–3, hits 1–3), and a charge (from 3–4, hits 1–3 together: Bleed, advances 2). The AI's list marks bladed or not (the quarterstaff is a polearm). Attributes STR 3, CON 1 (Claude's, unchallenged). Synergies: Block givers, and squads whose other skills can't hit foe ranks 3–4.
- **Weapon kinds on the AI's card list (designer):** "rather than each card says bladed or not, should indicate which ones require bladed weapons". A card that needs a bladed weapon is marked; the rest suit any weapon of the skill (a maul, a quarterstaff). Replaces the blunt-or-bladed label above. Then (designer): "tag the skills: Bladed, Blunt, Thrusting", every card, so a card carries the weapon kinds it fits (Cleave and Wide Cleave fit Bladed and Blunt; Claude writes Any for a card that fits all three). Then (designer, 2026-10-28) only the cards that need a weapon kind keep a tag; an untagged card fits every weapon of the skill, and the AI words it to the weapon. Polearm: only Sweeping Charge (Bladed); Thrust and Long Thrust "can be made bladed or thrusting depends on ai". Two-handed: Cleave, Uppercut Swing and Wide Cleave untagged. Dual Wield untagged: "dual wield theme is bleed no matter waht".
- **Unarmed (designer, 2026-10-28): STR 1, DEX 2, CON 1.** Theme: close combat, Stuns, knock-back, movement prevention, some exploiting attacks, minor Dodge. Used from 1 (Step In from 2–3), hits 1. Key cards: Punch (the plain hit, the strongest base), Grapple (Root on the foe and on self: neither can move or be moved), Suplex (big damage; Stun on a Rooted foe), Kick Away (knocks the foe back 2), Uppercut (damage and Stun), a rank-1-only card giving self 3 Dodge (Bob and Weave), and a card from 2–3 that advances 1 and gives self Block, no damage (Step In; first drafted with average damage, designer: "change it to not do damage and give self block instead"). Root is a new state (statuses.md), priced by Claude before cards use it (D-0221): 15 a turn with no delay; Root on yourself is free, neither a cost nor a gain, since it holds the line for advancing allies (ability-budget.md). Claude's Ground and Pound (more damage against a Stunned or Rooted foe) was cut (designer: "bad, remove"); the exploiting attacks are still open. Synergies: pullers, buffers, healers, allies who handle foe ranks 3–4. Also allies who advance (designer: "unarmed having root is actually BENEFICIAL to allies who want to move forward. it just leave the back again meaning they can spam powerful lunges"): they can't pass the rooted brawler, so they end at the back again and lunge again. "its balanced because unarmed can only root in rank 1" (Grapple is used from rank 1 only).
- **Shooting (designer, 2026-10-28):** the marksman: inflexible rank, far reach, Mark synergies, area that can't reach rank 1; "inability to hit 1 is its biggest issue". Key cards: Aimed Shot (from 3–4, hits 2–4 only), Marking Shot (hits 2–4), Volley, Shoot the Marked (from 1–2, hits 2–4, as the designer wrote it), Blind Fire (a random foe: its way to hit foe rank 1). Claude's Pinning Shot, Point-Blank Shot and Finishing Shot cut. Synergies: markers, buffers ("to deal even more damage"), a team that handles foe rank 1; no defenders ("they already sit in 3-4 so protected by default"). Attributes STR 2, DEX 2 (Claude's, unchallenged).
- **Mark payoffs on Dual Wield and Polearm (designer):** Dual Wield's exploiting includes Mark: Target Strike (from 1–2, hits 1–3, more damage against a Marked foe), and markers join its synergies. Polearm gets a Target Strike too (from 2–3, hits 1–3).
- **Throwing has weapon tags (designer, 2026-10-28):** "eg bola thrower vs kunai thrower, one inflict bleed one stuns / knocks back instead". Theme (designer): minor self-movement backwards, Poison, minor Bleed, Stun, knock-back, some Mark synergies. Used from 2–3 (rank 1 minor), hits 1–3 (rank 4 minor). Key cards: Throw (from 2–3, hits 1–3, a little more damage against a Marked foe), Bleeding Throw (medium Bleed, Bladed), Poison Throw (from 2–3, hits 1–3, medium Poison), Bola (from 2–3, hits 1–3, knock-back, Blunt), Stunning Throw (from 2–3, hits 1–3, Stun, limited uses a fight, Blunt), Throw and Fall Back (average damage, steps back 1). Claude's Fan of Knives, Heavy Stone and Throw at the Marked cut; Bola knocks back instead of Root. Synergies: movers, exploiters in general (its Poison and Bleed), markers. Attributes STR 1, DEX 2, INT 1 (Claude's, unchallenged). Then (designer): Throw and Fall Back usable from 1–3; Bleeding Throw and Poison Throw deal high Bleed and Poison.
- **Holy Magic: CHA 4 (designer, 2026-10-28).** Theme: team-wide heals, debuff cures, some single-target heals, Blessed, Ward, corpse removal; flexible (from 1–4, hits 1–4) with small-damage attacks. Key cards: Heal (average heal, any ally), Heal All, Purify (cures every ailment on one ally, Shocked and Chilled included, and heals a little), Cleanse (removes every bad token, 1 Blessed+ for each removed), Bless (3 Blessed), Ward (1 Ward on every ally), Smite (from 1–4, hits 1–4: small damage, clears every corpse). Claude's Deathward and Last Rites cut; Death's Door prevention dropped from the theme (designer: "ignore it"). Synergies: tanks or ripostes, coin flippers, short-reach squads.
- **The page shows ranks as Darkest Dungeon's circles**, and each skill lists its key cards.
- **The AI's card list marks each card blunt or bladed** (designer: "Stun and Armor break are more for blunt weapons, cleaves are more for bladed weapons"), so the AI's picks fit the weapon it names; Claude extends it to other skills' weapon kinds (spear vs halberd).

**Next, after the compact:** redo every battle skill's 4 attribute points, the skills' identities and the attribute choices against these new rules.

## Open for the designer

1. ~~Who picks the start cards~~: the AI (ruling 4).
2. ~~Checks~~: attribute + skill level (ruling 3).
3. ~~Trait pairs for the stats' jobs~~: attributes stay; traits get mathed out and grow (ruling 10).
4. ~~What race does once its +1 / −1 is gone~~: **race keeps its +1 / −1** (designer, 2026-10-27: "race can keep the +1/-1 with this").
