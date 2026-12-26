---
id: D-1218
title: "36 enemy types: 30 on the six-element Weak and Resist table, 6 neutral; nine are the factions' own forces"
status: accepted
date: 2026-12-02
decided-by: designer      # the count, the types and the acceptance are the designer's (D-1103 points 874-877); the pairs, the six neutral picks, the looks and the leanings of the new types are Claude's draft, the pairs accepted as a whole (point 877)
supersedes: []
amends: [D-1103]          # points 144 (Spirit never Weak or Resist), 150-152 (the twenty pairs), 245 (Slavers), 340 (FT-040's ten Spirit types), 641 (FT-051)
superseded-by:
evidence: [E-0403, E-0388]
sources: []
---

## Context

The 20 paired enemy types covered the ordered (Resist, Weak) pairs of Physical, Fire, Frost, Storm and Dark once each; Spirit was neither (point 144). With Bandits, Unknown and the designed but not dealt Slavers (point 245) there were 23. FT-040 wanted Spirit in the table; FT-051 wanted an enemy type for each race's faction.

## Decision

The designer, verbatim: "we DONT want 10 new types just for the spirit row. we just want 10 new types. then we shuffle them around. also its wrong, we want 36, so 30 fill table and 6 "neutral" ones. we want to get 36 first, then we put them in the table, instead of basing on table" / "the one per race should just be units from each of their corresponding FACTIONs. the design say these enemy types will be used in particular for faction confilct quests, dont forget thtat. for the new ones, zombies, devils, celestial. suggest 2 more" / "add golems. last one add slavers and their warrior thralls. contrast with ensorcelled thralls who are like themed around mind controlling mistress/masters, slaver faction is more cruel and restraint haevy." / "ok sounds good."

- **36 enemy types:** 30 on the ordered pairs of the six elements, each element the Resist of five and the Weakness of five; 6 neutral.
- **New:** the nine faction types (Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde), each that faction's own forces, all of its race; Zombies, Devils, Celestials, Golems; Slavers join the deal.
- **Faction types are used above all in faction conflict quests**, and in the faction's raids while favour is below 0 and the quests that lower its favour (FT-051).
- **Slavers:** cruel and heavy with restraints, their chained warrior thralls the main members. **Ensorcelled thralls:** men and women held by the mind control of their enchanter masters and mistresses (point 290).

| Resist \ Weak | Physical | Fire | Frost | Storm | Dark | Spirit |
|---|---|---|---|---|---|---|
| Physical | | Insects | Slimes | Western Kingdom | Orc Horde | Ghosts |
| Fire | Cultists | | Demons | Dragon Throne | Catfolk Bazaar | Devils |
| Frost | Wolfkin Tribes | Greenskins | | Mermen | Northern Jarldom | Zombies |
| Storm | Gargoyles | Plants | Dragons | | Southern Isles | Skeletons |
| Dark | Eldritch | Vampires | Inquisitors | Eastern Empire | | Ensorcelled thralls |
| Spirit | Elven Woods | Spirits | Golems | Constructs | Celestials | |

- **Changed for v6 (D-1103 points 2697, 2701): the Fae take Unknown's place and resist Spirit, weak to Physical; the Greenskins become neutral and a raider; the pairs that moved with them are in [enemy-types.md](../design/enemy-types.md).**
- **Neutral:** Bandits, Slavers, Soldiers, Tribesmen, Beasts, Unknown. Unknown's dealt pair may now include Spirit.
- Moved from their point-150 pairs: Ghosts, Skeletons, Ensorcelled thralls, Constructs, Spirits; Soldiers, Tribesmen and Beasts became neutral. Twelve kept their pairs.
- Claude's, flagged: the six neutral picks, every pair, the new types' looks and archetype leanings (the Foe Archetypes page, section 6).

## Consequences

- The Foe Archetypes page (docs/design/foe-archetypes.artifact.html) holds the 36 with the 6 × 6 grid; FT-040 and FT-051 are designed; quests.md follows.
- **The build, not done here:** v5/src/engine/data/foes.json still holds the 22 before this record. Spirit as Weak or Resist needs `typeWeak` / `typeResist` to read Spirit damage. Each new type needs its E-0403 table rows and poses, 16 normal sheets (208 in all), its 10 LOCATIONs and host lists (E-0398, E-0404), and a place in the deal. The faction types come through faction quests and raids (the factions' part 2). Open for the designer: whether they are also dealt on the ordinary board ("in particular" read as above all, not only).
