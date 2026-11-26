---
id: D-1123
title: Relationships and the Morale moodlets built: chemistry, opinion and status per pair, romance with its guards, one family tree, one blurb, notices through one door
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-26
decided-by: designer      # the design is the designer's (D-1103 points 431-450, 491-492; design/relationships.artifact.html); how the engine does it, and the details listed as Claude's, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is Relationships with the Morale moodlets, as `docs/design/relationships.artifact.html` settles it (D-1103 points 431-450) and the Events page's Relationships, Merc moments and The company rows (points 491-492). The designer, verbatim: "(1) RELATIONSHIP -- starting point is rimworld system i think." (point 337); "So i thinkt he chain is: chemistry -> opinion -> status. Family status is orthogonal." (point 435); "it should be mostly a flavor thing, in-game effect should be minimal" (point 432); "i think we are at the point where we need to add MOODLETS ... need a PROPER system for this" (point 434); "Say at level 10 the morale is expected at 50. each "point" of morale penalty/bonus is a PERCENTAGE of this." (point 444); "i think what you want is, a FIXED chance of kin to appear. but which tree it picks is random" (point 449). The events system comes later, so every status change goes through one function it will route.

## Decision

Built as the page says. Code: `v5/src/engine/relations/` (`index.ts` the chain, the week, romance, effects, the blurb, the card's view; `moodlets.ts` the Morale moodlets; `kin.ts` the family tree), `v5/src/engine/types/relations.ts`, `P.moodlets` and `P.relations` in `params.ts`, the text block `v5/src/cli/screens/relations.ts`, the web panel `v5/src/web/screens/Relations.tsx`, tests `v5/test/relations.test.ts`.

**Moodlets (a general Morale system).** `Merc.moodlets`: { kind, points, week, weeks }. A moodlet fades evenly (a 6-week one counts 6/6, 5/6 ... 1/6); weeks 0 is "while", held at full until its writer drops it. Morale = points × 1% × `P.morale.forLevel[level]`, rounded, at least 1 (sign kept). A kind is counted once: a new one replaces the old. `setMorale` adds `moodletMorale` as one more term (mercs). The Morale list (both UIs) shows each moodlet as a row; the base's Morale breakdown has a Moodlets row. Any system gives one with `giveMoodlet(m, kind, week)`. The table is the page's (points 443, 445, 447).

**The chain.** Chemistry is read, never stored: +3 a shared personality trait, −3 an opposite pair, +1 same background, +1 same race, kin +1, a couple +1, exes −2, plus the pair's spark (2d6 − 7), held to ±10. P(good) = 60% + 3% × chemistry. Opinion = a fixed part (family by the tree, Lovers +35, Engaged and Married +30, Ex −15, looks ±10/±20 where the other is attracted, Kind +5 / Cruel −5) + the pair's opinion moodlets (±6 each, fading to 0 over 24 weeks), held to ±100. Status follows opinion: Friend 20, Good friend 40, Best friend 70, Rival −20, Nemesis −60, each lost 10 under its threshold.

**The week** (`relationsWeek`, in `resolveWeek` before `setMorale`): the old moodlets and opinion moodlets drop; the interactions roll (every pair on the quest; each pair sharing a building at 1 in 3; each merc's random pairing, started by its ties 100/75/50/25/10%, its partner weighted 2^(|chem| ÷ 2) × (1 + |opinion| ÷ 20), ×¼ for an untied pair when either holds 3+ ties); statuses update; the couples' week runs; then the week's moodlets: With a friend and Beside a rival (on the quest or a building together), My love (opinion ÷ 10, while the partner stays), Kin in chains (while kin are held in the pens or the cells). Each interaction is recorded in `s.relations.week` (pair, good or bad, where, the quest's title or the building) for the events system's moment of the week, and as the pair's `last` (the card's chip).

**Romance** (point 448): from Good friend, both single, never kin, a good interaction becomes Lovers at 10% × each side's factor (a mismatch ×0.1, Asexual ×0.1, Lustful ×2, Chaste ×¼). Lovers above +60 for 8 weeks in a row: 10% a week to be Engaged; the wedding 4 weeks later (Got married for the pair, At the wedding for the company, a Legendary memory). Under the line (Lovers and Engaged +20, Married 0): "A couple in trouble" once a fall, then 10% a week × the traits (×1.5 Fickle, Wrathful, Lustful, Deceitful; ×⅔ Patient, Calm, Honest, Chaste), married ×½ (a divorce); none in the couple's first 12 weeks; a 24-week no-romance guard for both after; exes make up at most once.

**Kin** (points 448, 449): one family tree (`s.relations.kin`), people joined by parent and child; every tie is read off the nearest shared ancestor (parent, child, sibling, grandparent, grandchild, uncle/aunt, nephew/niece, cousin, else kin), never stored, with the page's opinion offsets. A hire or a captive kept rolls 8%; a merc of its race is the anchor (evenly); the spot by the page's weights; the off-screen kin the spot needs are made (a name and a gender); the newcomer joins by one branch. A gone unit stays on the tree, its card's fate shown ("father of C Holt, sold").

**Effects** (point 442): on a quest, a friend or partner along +1% damage, a rival +3% (`fightLine`, so the odds read it too); in a building, a friend at work there +1% Effectiveness, a rival +3% (`workerMods`), for those two only.

**Leaving:** a unit gone (dismissed, left, sold) gives its partner Heartbroken, friends A friend is gone, kin Family is gone, rivals Good riddance; its pairs go.

**Notices** go through one function, `postRelationshipNotice(s, kind, who, about, with)`: a memory (D-1121's `remember`, kind `tie`, its rarity the notice's star, the row's `how` words by the notice kind) and a line for the next report's "In the company" (`WeekReport.company`). Status steps up only (a step down within a tie is silent), each naming the interaction that tipped it; Drifted apart, Buried the hatchet, Fell in love, Engaged (with the wedding's week), Wedding (the headline), A couple in trouble, Broke up, Divorced, Made up, Kin found, Kin in chains; stars and classes per the Events page.

**The blurb** (`blurb(s, a, b)`, point 448): one phrase made in one place: "sister of Bera Holt, rival", "rival of Tomas Vale", "just met", "distant colleague of", "on good terms with", "on bad terms with". The card's chips, the run call (each merc's ties to the squad) and the report call (each speaker's ties to the other speakers) read it. Only pairs with family or a status reach the AI.

**Screens.** The text game: the merc and captive card's Relations block (orientation, one line a tie or felt opinion: blurb, opinion, chemistry with its reason, last interaction; family elsewhere; the distant colleagues counted); the report's "In the company" lines. The web: the card's Relations section and the report's In the company block (plain).

### Claude's details (implementation and readings)
1. **Own dice streams, nothing else moves.** The week's interactions roll on a stream seeded by the seed and the week; the spark, orientation and the kin roll on streams seeded by the seed and the pair or unit (a seed replays). So the fights, the board and every other system draw exactly as before: with the moodlets' points and the effects set to 0, the WP golden matched the old one on every seed and snapshot.
2. **Orientation is a field** (`Merc.orientation`) rolled with the unit, not a `traits` row: traits each have a painted icon (E-0384's test) and no image may be made tonight. The cards show it beside Relations.
3. **A first impression is silent.** A newcomer's (and the founders') first standing from its fixed opinion (a sister +20, a beautiful merc +20 to an attracted one) is set with no notice; only changes after it post.
4. **The tipping interaction** named in a notice is the pair's last one that week ("a good time at the base", "on the quest "X"", "at the Tavern"); a status that moved by fading alone names none.
5. **A couple's friendship steps** (they climb with the romance's +35) post nothing; its romance posts instead. A pair's notices in its romance week are folded into that one.
6. **The leaver** in a break-up is the more restless side (its trait factor), a tie by a coin; the one left gets Dumped or Divorced, the leaver Broke it off.
7. **"A couple in trouble" re-arms** after the couple climbs back 10 over its line (P.relations.breakup.rearm: Claude's placeholder, no formula), so a later fall warns again and a break-up never comes from nowhere.
8. **Each effect counted once** like the moodlets: two friends along are +1%, not +2%.
9. **Kin's family name:** the newcomer takes the anchor's last name unless a unit already holds that full name; the off-screen kin carry it too. The parent-or-child 2 and uncle-or-nephew 2 weights split evenly; a parent or grandparent spot that is full (two parents, or one of the newcomer's gender) falls back to a child.
10. **Leaving moodlets** given while the week resolves (a leave over Food or Drink) start the next week, so they are felt in full once.
11. **The recruit's Bio** is not given the blurb: point 449 says the Bio is written before the hire and never names the tie.
12. **Pairs are mercs only** (point 449's left-out list: no friendships with captives and thralls); kin reach thralls and captives.

### Numbers
Every number is the page's or a D-1103 point's (P.moodlets, P.relations, each commented). One placeholder: `P.relations.breakup.rearm` 10 (Claude's, no formula: display timing only).

## Consequences

- The save gains `s.relations` and `Merc.moodlets`, `Merc.orientation` (no migration, D-0449).
- Morale moves with ties (With a friend +2 points, everyday ±1 Morale at low levels): the WP golden was regenerated (first change on every seed the first week a friend shared the quest or a building; test/wp-golden.test.ts). The chronicle test's hand-made tie entry now names its kind (`about.ref`).
- The events rework routes `postRelationshipNotice` into events, picks the moment of the week from `s.relations.week` and writes its AI line; the moodlet system is ready for its solo moments (Letter from Home etc.).
- Prompt change (D-0278: word counts): the run call's merc line gains "<name> to the squad: <blurbs>." (about 9 words a merc) and the report's speaker line "To the others: <blurbs>." (about 7), only when a pair has family or a status; zero words otherwise. A zero-context Opus read flagged a dangling "rival" in the first draft; the ties now stand in their own sentence.
- Observed in play (for the designer, no number changed): in a company of 3 to 8 mercs every merc starts a pairing most weeks, so a pair near a threshold can flick (seed 7: Wren and Fenn friends week 23, drifted apart week 25, friends again week 29). By week 80 on seed 3 (8 mercs): five friendships, one good friendship, no couple, about one notice every 2.6 weeks.

## Sample for the designer

Text game, seed 7: `new --seed 7`, `auto --weeks 28`, then week 29 by hand (`do q1 fill ok end yes goall`, `do next`), then `do next m1` (Ines Ashford's card).

```
Week 29 report · quest: Secure the beast idol (win)
  ...
  In the company:
    ★★ Ines Ashford and Sela Thorne became rivals (a bad time at the base).
    ★★ Wren Greaves and Fenn Marsh became friends (a good time at the base).

(Ines Ashford's card)
  Relations (Straight):
    friend of Wren Greaves · opinion +28 · chemistry +3 (same race) · last: bad at the base (week 29)
    rival of Sela Thorne · opinion -18 · chemistry -1 · last: bad at the base (week 29)
    on bad terms with Xiu Li · opinion -10 · chemistry -2 · last: bad at the base (week 27)
    1 distant colleague (no tie, opinion near 0)
  Memories (24; the Common ones folded by season):
    ...
    Y3 Spr  Ines Ashford and Sela Thorne buried the hatchet. (Uncommon)
    Y3 Sum  Ines Ashford and Sela Thorne became rivals (a bad time at the base). (Uncommon)
```

From the golden tests (`relations.test.ts`): kin on seed 7 (5 of 60 test hires hit, 8%): "Quin Ashford turned out to be kin of Ines Ashford (sister)." and, for a captive kept, "Malia Ashford was taken captive, kin of Quin Ashford (cousin)." (news, ★★★), with Kin in chains (−5, while held) on the merc. The moodlet table by level (points 2 / 5 / 10 / 15 → Morale): Lv 7: 1 1 2 3 · Lv 10: 1 2 5 7 · Lv 14: 2 4 8 13 · Lv 18: 3 7 14 20 · Lv 21: 4 10 19 29 (the page's table). The run call, with a rival brother and sister in the squad: "m1 Ines Ashford: Hot-blooded; Brave, Proud. Ines Ashford to the squad: brother of Xiu Li, rival."
