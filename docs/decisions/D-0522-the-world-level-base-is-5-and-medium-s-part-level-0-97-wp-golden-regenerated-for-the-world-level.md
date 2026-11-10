---
id: D-0522
title: The world level's base is 5 (not 4) and medium's part level 0.97 (was 0.94); the WP golden is regenerated for the world level
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0177]
sources: []
---

## Context

D-0521 built the world level with Fable's numbers (`quest.worldBase` 4, `worldPerRung` 0.2, clamp -2..+1, cards -1 / 0 / +1). E-0177 benched it in play (seeds 1-3 x 240, 4-8 x 120, against today's squad-set board at 3451ced0), three rounds of at most two numbers:

- **r1 (Fable's 4):** the competent squad outgrows 4 + rungs / 5 in weeks 31-120 (the board squad 0.3-0.4 levels over the world), so the cards sit a level easier than the old board's: the hard is sure (70% / 63% of takes in weeks 31-90), quest pay 123-127% of today's, the taken-odds spread over 8 points on 4 of 8 seeds. Fable's fallback (lower the base to 3 if the easy line fails) points the wrong way here: the easy line failed only in weeks 211-240 (7%), while pay and the hard share say the board is too easy.
- **r2 (5):** pay 106-113% in weeks 31-120, the hard share 28-60%, but the spread on 5 of 8 seeds and the easy card under 70% in 10% of weeks 91-120.
- **r3 (5, medium `difficultyThreat` 0.97):** the spread passes 8 of 8 seeds, pay 102-107% in weeks 31-120, the hard share 31-48% every band, the best card under 40% at most 2 weeks running, deaths 1.6 per 100 weeks. Fable named medium's threat as the lever: on the world level medium sits a whole level under the old board's medium (world + 0 against squad + 1).

## Decision

1. `quest.worldBase` 4 -> 5 and `quest.difficultyThreat.medium` 0.94 -> 0.97 (r3). `worldPerRung` 0.2, the clamp -2..+1 and the card offsets stay.
2. **WP golden regenerated** (`npx tsx test/wp-golden-gen.ts --write`): the world level changes the board from week 1 (the week-1 board's cards move: the world sits at the founder's level + 1, so the easy card is at Lv 1 and the hard at Lv 3 where the old board dealt 1 / 2 / 2), so every seed's first difference is its first board, the intended change (checked before regenerating; E-0177 Result).

## Consequences

- What r3 leaves open (E-0177 Verdict): pay in weeks 1-30 is 76% of today's (the opening world is held at the band + 1, so the opening board is a level harder); the easy card is under 70% in 8% of weeks 91-120 (seeds 4, 6, 7: weeks the top fighter is hurt and the safe squad is weaker than the band); late pay on seeds 1-3 is 105-130%; rungs at week 120 differ from today's by more than 10% on seeds 1, 3 and 5 (85%, 135%, 121%; seed 3 runs 23-35% over in every round, so the seeds diverge rather than the dial moving them).
- Late (weeks 121-240) the world sits at the band + 1 most weeks, so the board's threat line mostly reads "held to your band" then.
