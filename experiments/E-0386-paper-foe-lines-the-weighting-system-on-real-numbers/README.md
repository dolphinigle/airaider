---
id: E-0386
title: Paper foe lines on the weighting system, real HP and damage
date: 2026-11-23
status: done
type: sim
question: On the weighting system (D-1103 points 135-140), what HP and damage do real foe lines get, and how big are elites and bosses with mods only against a version bonus?
verdict: R97 breaks for 2-3 mercs (a plain line lasts 1.33-1.83 x its length at the wipe edge), fixed by solving each fight's HP for its length and damage for its share (R100); the method runs end to end on paper; mods alone make an elite 1.1-1.7x and a boss 1.4-2.4x a normal foe's share (too small on easy and medium), a bonus of 0.5 a rarity step gives 1.7-2.5x and 2.7-4.7x, 1 gives 2.3-3.4x and 4.1-7.1x; boss fights run 31-41 s against their 20 s budget, normal fights 7-8 s.
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103, after point 140), verbatim: "i think u should experiment on pen and paper with actual numbers to see how it looks like and the end result (eg how much hp/dps the things have etc)." The method under test: version, then mods, then weight, then a small roll, then the fight's budget spread by weight and split by each archetype's HP : damage share; HP at 2 per HP point (a plain line lasts the fight's length); one damage rate a fight solved by stepping the fight so it deals its share (a normal fight 15% of the squad's max HP, the last fight the wipe edge).

## Setup

`paper.py` in this folder, pure arithmetic (no engine): `python3 paper.py <bonus> <seed>`. Inputs from the accepted pages: merc HP 50 x base WP, damage base WP x 5 x (1 + Quest Play 5e's squad Effectiveness); budget N x fight length x merc damage (10 s, easy's elite fight 12 s, boss fight 20 s); the sixteen archetypes' splits and rank wants (Foe Archetypes); the count random 2-4; ability mods by combat.md's count odds at the difficulty's star (elite +1 star, boss +2: Claude's reading of "one / two rarity steps up"), x 1.1 damage each; starred mods on elites (one) and bosses (Tough + one) at the difficulty's star range on the relic curve; weight x U(0.9, 1.1); survivors heal 15% between fights. Claude's proposals in it: one elite in each normal fight on hard and nightmare, medium's elite in its first fight, one boss. Quests: easy Lv 1 (1 merc), easy Lv 6 (2), medium Lv 11, hard Lv 16 (3 fights), nightmare Lv 21. Bonus 0, 0.5, 1 a rarity step, 20 seeds each.

## Result

A lead's share over the mean normal foe's in its fight (20 seeds):

| | bonus 0 (mods only) | 0.5 | 1 |
|---|---|---|---|
| easy elite | 1.14 | 1.70 | 2.29 |
| medium elite / boss | 1.20 / 1.36 | 1.81 / 2.73 | 2.41 / 4.09 |
| hard elite / boss | 1.42 / 1.77 | 2.13 / 3.54 | 2.84 / 5.31 |
| nightmare elite / boss | 1.69 / 2.36 | 2.53 / 4.73 | 3.37 / 7.09 |

- Normal foes carry 2-4 ability mods on hard and nightmare, so mods alone barely separate an elite from its line.
- Fight lengths (mean): normal 7-8 s (10 s budget), easy 13.5 s (12), boss fight 31-41 s (20). The boss fight is long because mercs fall during it and the squad's damage drops; the HP budget assumes the whole squad all fight. Normal fights are short because the back ranks draw glassy archetypes (HP share under 0.5).
- Hits (per 2 s, share of a merc's HP): normal fights' foes at most 6-12% (15% share), boss-fight leads 17-32%.
- Sample, nightmare Lv 21, bonus 0, seed 1: mercs 550 HP, 153 a second; boss Animal Master (Tough 4★, Strong 4★, 4 ability mods) 3,785 HP, 37 a second (74 a hit, 13% of a merc); its two normal foes 1,454 / 1,903 HP, 19 / 18.5 a second.

**Rerun, ability mods by version** (`paper_byversion.py`, after the designer's point 141: a normal foe on the 1★ odds, an elite on the 2★, a boss on the 3★): the leads' share over a normal foe, bonus 0: easy elite 1.14, medium 1.19 / 1.35, hard 1.41 / 1.83, nightmare 1.70 / 2.66; bonus 0.5: 1.70, 1.79 / 2.69, 2.12 / 3.67, 2.56 / 5.32. Normal fights 8.3-8.7 s (were 7-8 s), boss fights 32-43 s.

**Where the math broke** (the designer: "how come the numbers are way off? didnt we mathed this?"): stepping R97's own plain lines at the wipe edge, one merc lasts exactly T, but 2 mercs last 13.3-15.3 s and 3 mercs 15.0-18.3 s for T = 10: R97 sets the foes' HP to T × the whole squad's damage while mercs fall during the fight. **The fix** (`paper_fixed.py <bonus> <seed> fix`): each fight solves its HP so it lasts T and its damage so it deals its share. Bonus 0.5, 20 seeds: every fight 10.0 / 12.0 / 20.0 s exactly; hits (mean, max, share of a merc's HP): boss-fight leads 19-22% (up to 40%), easy's elite 16% (31%), normal fights' foes 4-6% (the 15% share). Sample, nightmare Lv 21: the boss Animal Master 3,317 HP, 69 a second (139 a hit, 25% of a merc).

## Verdict

The method works on paper with real numbers. The open choice is the version bonus (0 makes easy and medium leads near-normal; 1 makes nightmare bosses about 70% of their fight); the fights' lengths and the normal fights' share are tunables to set when the designer asks for tuning.
