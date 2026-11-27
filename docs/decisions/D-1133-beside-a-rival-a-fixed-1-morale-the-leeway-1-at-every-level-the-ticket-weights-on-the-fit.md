---
id: D-1133
title: "Beside a rival costs a fixed 1 Morale at every level, so the leeway re-derives to 1 at every level (Lv 16-21 ask 1 more) and one rival holds no level-up; R63's ticket weights written to the paper's fit; lost raids keep the full take"
status: accepted
date: 2026-11-27
decided-by: designer      # the fixed 1, the ticket weight's adjustment and the raids' take are the designer's (D-1103 point 516); the numbers are derivations on the paper (balance.md principles 1-3); the reader's form is Claude's
supersedes: []
amends: [D-1123, D-1132]  # D-1123's rival moodlet (−2 points); D-1132's leeway table (1 to Lv 14, 2 from Lv 15)
superseded-by:
evidence: []
sources: []
---

## Context

D-1132 gave the Morale thresholds one everyday moodlet's leeway (Beside a rival, −2 points, a point 1% of the level's Morale, rounded, at least 1; at most `LEEWAY_MAX` 2). Claude's report said at Lv 19-21 a rival is 3 Morale, more than the 2 of leeway, so it still held those level-ups. The designer, verbatim (D-1103 point 516): "lost raids is fine since theyre easier now. rival should cost fixed moral at 1 i think. balance number for material ticket just adjust? but yea can adjust later i dont mind." Pen and paper only (balance.md principle 4); own keys only (the parked `apply` drift stays).

## Decision

### 1. Beside a rival: a fixed 1 Morale

`P.moodlets.kinds.rival` gains `morale: -1`; its `points: -2` stay (they fade it, and the Morale list shows the kind). The one reader is `moodletMoraleOf(md, pts, level)` (`engine/relations/moodlets.ts`): a kind with a fixed `morale` gives that, faded by the same share as its points (rounded, at least 1, sign kept); every other kind is `pointsMorale` as before. `moodletRows` calls it, so every reader shows the same number: `setMorale` (through `moodletMorale`), the text UI's Morale list and the web Merc card and Needs panel (all through `moraleParts` / `moraleSources`), and the paper (`derive.mjs`'s `moodletAt` reads the kind's fixed Morale the same way). The Morale list's tip for it reads "a fixed −1 Morale at every level" in place of "−2 points (1% of the level's Morale each)". The Relations rows (both UIs) show no Morale, so nothing there moves.

**"With a friend" stays as it is** (+2 points, so +1 Morale to Lv 13, +2 from Lv 14, +3 from Lv 18, +4 at Lv 21): point 516 names the rival only. Every other moodlet is unchanged.

Before → after, the rival's Morale: 1 at Lv 1-14, 2 at Lv 15-18, 3 at Lv 19-21 → 1 at every level.

### 2. The leeway re-derived (R34, the same formula)

R34's leeway is one everyday moodlet's Morale at the row below, at most `LEEWAY_MAX` 2, read on the hull without it. With the rival a fixed 1, it is 1 at every level-up (Lv 2-21); the cap no longer binds. The walkthrough's merc clears its next level by:

| Level-up to | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Leeway, D-1132 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| Leeway, now | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Threshold, D-1132 | 0 | 4 | 8 | 12 | 16 | 21 | 29 | 37 | 45 | 54 | 63 | 72 | 83 | 94 | 105 | 117 | 134 | 152 | 170 | 189 |
| Threshold, now | 0 | 4 | 8 | 12 | 16 | 21 | 29 | 37 | 45 | 54 | 63 | 72 | 83 | 94 | 106 | 118 | 135 | 153 | 171 | 190 |
| Margin, no moodlet | 1.90 | 1.69 | 1.48 | 1.27 | 2.96 | 1.75 | 10.4 | 4.93 | 4.40 | 2.73 | 1.29 | 1.65 | 2.44 | 2.50 | 1.99 | 1.94 | 1.86 | 1.32 | 1.31 | 1.42 |
| One rival (Morale), D-1132 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| Margin with it, D-1132 | 0.90 | 0.69 | 0.48 | 0.27 | 1.96 | 0.75 | 9.38 | 3.93 | 3.40 | 1.73 | 0.29 | 0.65 | 1.44 | 0.50 | 0.99 | 0.94 | 0.86 | −0.68 | −0.69 | −0.58 |
| Margin with one rival, now (1) | 0.90 | 0.69 | 0.48 | 0.27 | 1.96 | 0.75 | 9.38 | 3.93 | 3.40 | 1.73 | 0.29 | 0.65 | 1.44 | 1.50 | 0.99 | 0.94 | 0.86 | 0.32 | 0.31 | 0.42 |

**One rival now holds no level-up at any level** (point 504's purpose; D-1132 left Lv 19-21 held). R34's check (on the written table the walkthrough's merc with one everyday moodlet against it still reaches each level) passes. The cost of the smaller leeway at Lv 16-21: a second Morale against the merc (a rival and a −1 moment) now holds Lv 16-18 too, where D-1132's 2 had covered it; it still holds Lv 2-5, 7, 12, 13 as before.

### 3. R63's ticket weights (point 516)

`loot.ticketWeights` written to the paper's fit, alone. The key is one object, so all three fitted rows move: recruit / captive / material 0.0707 / 0.106 / 0.969 → 0.0663 / 0.1 / 0.939 (box 0.323 kept). On the paper they deal 29.2 recruits, 14.7 captives and 140.0 Materials a game (targets 29 / 14.6 / 138.8). Only the material weight was past R63's 0.03 check; the recruit and captive weights were inside it but are the fit's too.

### 4. Lost raids (point 516)

The full 2-3× take, into debt, stays: "lost raids is fine since theyre easier now". balance.md section 6 point 15 is settled; R114's status says so. No number moves.

### Keys written (a filtered apply: these three only)

- `morale.forLevel` [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, 72, 83, 94, 105, 117, 134, 152, 170, 189] → [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, 72, 83, 94, 106, 118, 135, 153, 171, 190]
- `morale.roomRelicPerPoint` 1.56 → 1.58 (5% of Lv 16's Morale, 105 → 106: the threshold's own consequence)
- `loot.ticketWeights` { recruit 0.0707, captive 0.106, material 0.969, box 0.323 } → { recruit 0.0663, captive 0.1, material 0.939, box 0.323 }

Plus the data change `P.moodlets.kinds.rival.morale` −1 (the designer's number). No tunable moved; `LEEWAY_MAX` stays 2 (it no longer binds).

`--check` after the pass: only the parked `apply` line, now 19 keys (was 20: `loot.ticketWeights` was one of them). The parked keys' derived values move by a rounding only (`quest.unknownKinds` captive 8 → 7.99, `roster.levelWeeks` Lv 18 102.11 → 102.12); they stay parked.

### Code and pages

`v5/src/engine/params.ts` (the rival's `morale`, its type, the three keys), `v5/src/engine/relations/moodlets.ts` (`moodletMoraleOf`), `v5/src/engine/week/views.ts` (the Morale list's tip), `tools/balance/derive.mjs` (`moodletAt` reads the fixed Morale), `tools/balance/tunables.mjs` (the `LEEWAY_MAX` comment); `docs/design/balance.md`: R34, R63's status, R109, R114's status, R115 (Lv 19's margin 2.31 → 1.31: Raided now holds its next level all 8 weeks there, was 7), R116 (unchanged numbers, cited), section 6 points 10 and 15, the tunables list, the morale and events generated blocks re-rendered alone, and the misc block's room relic line by hand (the rest of misc, the opening, thralls, prestige and loot blocks wait on the parked apply as before; the opening's threshold column is in that stale block); `docs/design/relationships.artifact.html` (the repo copy: the rival's row and two lines; the published page waits on a republish).

## Consequences

- `v5/test/relations.test.ts`: the moodlet table by level reads the new thresholds (Lv 18 135: 10 points 13 → 14; Lv 21 190: 5 points 9 → 10, 15 points 28 → 29), because `morale.forLevel` moved; a new test: Beside a rival is −1 at Lv 1 / 7 / 14 / 19 / 21 while With a friend reads its points (2 at Lv 14, 4 at Lv 21).
- The WP golden regenerated. Checked alone, the rival and the thresholds moved no snapshot (the rival differs only from Lv 15 and the thresholds from Lv 16). The ticket weights move seed 1 only, first at week 30 end (a Prestige entry's id pe494 → pe493: one id fewer drawn before it); seeds 2-6 unchanged; no seed stuck. Its header names it.
- Asymmetry, for the designer: at T3-T4 a friend along is +2 to +4 Morale and a rival −1, so the everyday ties lean further positive late (R109).

## Sample for the designer

The engine's moodlet rows (the reader behind both UIs' Morale lists), seed 7's Ines Ashford with a rival and a friend along, her level set by hand:

```
Lv  3 (asks   4 Morale): Beside a rival -1 · With a friend +1
Lv  9 (asks  37 Morale): Beside a rival -1 · With a friend +1
Lv 14 (asks  83 Morale): Beside a rival -1 · With a friend +2
Lv 15 (asks  94 Morale): Beside a rival -1 · With a friend +2
Lv 19 (asks 153 Morale): Beside a rival -1 · With a friend +3
Lv 21 (asks 190 Morale): Beside a rival -1 · With a friend +4

Ines Ashford's Morale list, week 1 (Lv 21):
    ☺ With a friend +4 (moodlet: +2 points (1% of the level's Morale each), 1 week left, fading)
    ☹ Beside a rival -1 (moodlet: a fixed -1 Morale at every level, 1 week left, fading)
```

Before this, the Lv 19 and Lv 21 rows read "Beside a rival -3".

## For the designer

- **A rival along is now always −1 Morale**, at every level. With a friend stays +2 points, so late in the game a friend is worth more than a rival costs (+2 to +4 against −1). Say if you meant the friend fixed too.
- **One rival no longer stops a level-up anywhere** (before, it still did at Lv 19-21). The levels from 16 to 21 now ask 1 Morale more (106 to 190), because the leeway there was sized for the old 2-3 Morale rival.
- **The material ticket weight is adjusted** to the paper (0.969 → 0.939; recruits 0.0707 → 0.0663 and captives 0.106 → 0.1 come with it, being the same fit): about 140 Materials, 29 recruits and 15 captives from loot a game.
- **Lost raids stay as they are**, the full take into debt.
