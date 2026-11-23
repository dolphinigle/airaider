---
id: D-1109
title: "The abilities build: engine choices for the one ability and mod system for foes and mercs"
status: accepted
date: 2026-11-23
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0390]
sources: []
---

## Context

The designer ruled one ability and mod system for foes and mercs (D-1103 point 165, verbatim: "abilities are only ONE SYSTEM, used for
both enemies and mercs."; "IN GENERAL UNIFY THE ABILITY/MODS SYSTEM. its ONE system now."; "names should be the same. AI will name merc
ability as before."; "AI SHOULDNT NAME FOE AIBLITYES") and cut the merc pools (point 166: "remove empower, area dot, guard from ranged.
remove mark, thats enemy only. remove guard and brace from magic." and "ok pls do fimplement and fix the abilities."). balance.md R102
holds the rule; the Foe Archetypes page (sections 2, 4, 5, 5b, the passive table) is the spec. This record is the build's engine
choices (branch `code/abilities`), all Claude's.

## Decision

**Data, one source.**
- The merc pools sit on the Foe Archetypes page as `MERC` (section 2's note, section 5's "Used by"), ported by `npm run port-data` to
  `foes.json` `mercPools`, read as `CLASS_ABILITIES`. Melee 13, Ranged 9, Magic 11, Spirit 14 as point 166.
- A merc's per-user worths are written in the form port-data already reads: Rally's rule gains "a Merc 81 + 19", Inspire's "a Paladin
  55 damage + 45, a Merc 73 + 27", so both carry `byArch.Merc`. One `partsOf(ability, user)` reads both sides: a foe by its archetype,
  a merc by the user key `Merc`.
- The 18 MOVES, `classMoves`, `P.fight.classes`, `P.fight.moves`, `MoveRules`, `fight/classes.ts` (`rulesOf`, `rulesFor`), `moveShare`,
  `P.fight.mods` and `P.fight.noHealSeconds` are deleted. `ABILITY_WORDS` (content.ts) holds each ability's rule in plain words with no
  number, for both UIs and the fight call.

**One sim code.** `fight/abilities.ts` holds the ability rules (`FOE_RULES`), `partsOf`, `abilityCd`, `modFits`; `fight/sim.ts` plays every
unit through one `use`, read from the user's side (a merc's foes are the foes, a foe's the mercs), on one shared runtime (`Unit`). Hurt,
heal, Thorns and Spikes are side-aware helpers; the clock grows a foe's hits only, the place passive a merc's only.

**A merc's numbers (R94).**
- `FightMerc.dps` is its damage a second (today's: wpDps × workW(level) × Tall/Short × relic; × the Whetstone where carried, an
  Effectiveness as the relic is; × 0.5 improvised). It is the merc's HPS (100 HPS = its own damage a second, page section 4).
- `FightMerc.hit` is the ability's **100% hit**, whole: dps × the ability's cooldown × Potent × Heavy's 1.68 × Element, exactly as
  `dealLine` builds a foe's hit; the sim takes each part's share of it (the front's p0, the next foe's p1, the DoT's p1), as it does a
  foe's. The brief's "the hit = dps × cooldown × the damage part's share" gives the same number on every hit landed; keeping the share in
  the sim keeps one code for both sides. The card shows the front hit (100% × p0).
- The cooldown is `P.foes.cooldown` × slowCd or quickCd, × Quick (0.917), Heavy (1.5) and Tall. Keen is in the crit.
- `FightMerc.move`, `dodge`, `damageTaken` are gone (`ability` replaces `move`; nothing cuts damage taken now: Guarded is a Block).

**Effects, mirrored.** A Block, heal or Ward is p1 × the user's HPS × its cooldown, one a use; Weak, Mark and Strength last the user's
cooldown; a knock back and a Rally move a bar p1 × the **user's** cooldown (page section 4; the old Rallying Strike used the ally's own).
A merc's DoT on a foe ticks once a second through the foe's cuts (type, Ethereal, skin, Resistant, Mark; no Brace or Block), credited to
the merc; Mark now applies at the tick on both sides. Brace and Block come off a hit (and a bomb on a foe), never a tick or a strike
back. A unit's own Guard or Wall replaces its Block, Guarded adds to it, a Ward replaces the front ally's. Spikes work on both sides.

**The mods (5b), one table.** `P.foes.abilityMods` holds all fifteen at 5b's numbers for both sides. Potent, Heavy, Quick and Element
fold into the hit and cooldown, Keen into the crit, in the builders (`dealLine` for a foe, `fightMerc` for a merc; dealLine folds
Element too, never dealt to a foe yet). The sim plays the rest on both sides: Guarded (a Block of 11% of its HPS × its cooldown), Leeching (heals itself 10.5% of it once a use),
Poisonous (a DoT of 11% of each hit), Stunning (the front foe hit, knocked 10% of its cooldown), Weakening (the front foe hit, Weak 15%
for ¾ of a cooldown), Strengthening (the front-most other ally, +15% for ¾ of one), Berserking and Executioner (× 1 + 0.22 × the HP
lost, multiplying Berserk and Execute), Slow Start (use n: +2n%, up to +20%), Lumbering (use n: +15% − 2(n − 1)%, down to +5%).
"Single-target abilities" for Stunning reads as the front-only reach (not Cleave or Double).

**The deal.** Three abilities from the class pool (`P.roster.moveDeal`). The mod pool is 5b's, each mod only where it fits **all three**
dealt abilities (its "Dealt to"), so any ability the fight call picks keeps its mods legal. **Element** is today's 'to X' at +10%
(was +8%): Fire, Frost, Lightning or Dark (the page's four; 'to Spirit' is gone), dealt to Melee and Ranged only; a Magic merc keeps
its dealt element (D-0562) and is not dealt Element (it would only be a second Potent), nor Spirit (D-0633). At most one Element. The
five **passives** are one entry in the pool (one picked at random), so a passive is as likely as one ability mod and a merc has at most
one; +1 (10 tenths) to its attribute in `attrTenths`, read from the fighting attack's mods, so everything that reads an attribute sees
it; shown on the card as "Strong (+1 STR)". The count follows the skill's star as before.

**The class rules kept:** what the counter mods read by class (Thorns on Melee and Ranged, Mirrored on Magic and Spirit, Ethereal on
Melee and Ranged); D-0583's place passive, now `P.fight.place`; D-0556 item 11b for mercs: a merc's help to an ally (Heal, Ward, Rally,
Inspire, Empower, Strengthening) never reaches a Spirit merc, its own (Self Heal, Guard, Wall, Brace, Spikes, Guarded, Leeching) is its
own. `CLASS_RULE` is rewritten (no "Magic hits every foe"; the hit's reach is the ability's); the fight call reads its first clause.

**The AI.** The fight call lists each dealt ability's generic name and `ABILITY_WORDS` rule; the generic name is the fallback and the
shown generic label. Foes' abilities are never AI-named. A reply with two passives is refused as two Elements are.

**Improvised (D-0631).** Everything × 0.5 through its damage a second (hits, heals, Blocks, DoTs, Spikes) and, in the sim, its effects'
sizes (knock back, Weak, Mark, Brace, Rally, Strength, and the Stunning, Weakening, Strengthening mods).

**The rest.** `power` = R94's damage a second × 2 × (1 + 0.1 a mod), the same for every ability (each is worth 100); a passive counts as
a mod. `estimateFight` reads the abilities and mods roughly (reach and parts, DoT, Spikes, Rally, Strength, knock backs, Weak, heals and
blocks); `estimateCal` kept (its tests hold). The matchup chips: Regenerating reads an area ability as spreading its damage (Wounding
and Withering Blast are gone); healing and warding abilities keep the "keeps the squad standing" chips. No save migration.

**Left, flagged.**
- **The foe generator still deals its seven** (`P.foes.dealtMods`: Potent, Keen, Quick, Heavy, Guarded, Leeching, Poisonous), as
  balanced on paper (E-0387). The sim now plays all fifteen on both sides, so foes **could** take the full pool; not done until the paper
  prices it.
- **The page's Spirit-foe note** ("its help ... never reaches another Spirit foe") was never in the sim and is not added (it would move
  the foes' paper).
- **R93's +10% a mod against a passive's ~+5%** (the page's note): Power counts a passive as a mod; left as R93 is.

## Consequences

- One ability and mod table for both sides: a balance pass moves an ability's or a mod's number once, for foes and mercs alike.
- design/combat.md's classes, moves and mods sections rewritten to the abilities; the Foe Archetypes page carries the merc pools and the
  merc worths; ARCHITECTURE.md's fight row.
- The WP golden and the prompt renders move (the roster's deal draws differently; every merc now fights with an ability).
- E-0390 is the report-only confirming run of the real sim after the build.
