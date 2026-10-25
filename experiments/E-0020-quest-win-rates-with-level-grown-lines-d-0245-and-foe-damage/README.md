---
id: E-0020
title: Quest win rates with level-grown lines (D-0245) and foe damage against HP (D-0246)
date: 2026-10-25
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can a squad still win quests once lines grow with level (D-0245), and what does foe damage against HP (D-0246) do to that?
verdict: No. With no HP back between fights, Medium from Lv 5 and every Long are near 0% for the auto-player. D-0246 priced linearly made every length harder (Short 61% → 46%); priced by √damage it is about neutral (Short 58%, Medium 23%), now the build.
decisions: [D-0245, D-0246]
commit: e53c92f
---

## Question

D-0245 lengthens every line with quest level and D-0246 moves foe damage against HP (threat re-priced by damage). Before the designer reaches Prestige II, where Medium and Long appear: are the new lines winnable, and is D-0246 neutral in difficulty as its threat re-pricing intends? A Medium near E-0019's 48% would mean the lines can stand as they are; near 0% means quest structure needs recovery or smaller fights.

## Setup

`v4/test/balance/quests.ts` (now reads `questLine`), 40 quests per row. Each quest uses a fresh skirmish squad at the quest's level at full HP, the decent-player policy in fights and between them (`fightPick`, `shouldRetreat`), and no HP back between fights. Checks are left out, and a `???` node is a hallway half the time. Plan: Short at Lv 1 and 3 with 3 mercs, at Lv 5 and 8 with 4; Medium and Long at Lv 3, 5, 8 with 4. Two runs on commit e53c92f: as built (D-0246 damage), and `--olddmg` (role damage back to pre-D-0246, same lines). Output: `out/new.md`, `out/olddmg.md`.

## Result

| quest (Lv) | win, D-0246 damage | win, old damage |
|---|---|---|
| Short 1 / 3 (2 fights) | 70% / 80% | 85% / 88% |
| Short 5 (3 fights) | 33% | 70% |
| Short 8 (3 + boss) | 3% | 3% |
| Medium 3 (3 fights) | 45% | 63% |
| Medium 5 / 8 (4 + B / 5 + B) | 3% / 0% | 0% / 0% |
| Long 3 / 5 / 8 | 3% / 0% / 0% | 3% / 0% / 0% |
| all Short / Medium / Long | 46% / 16% / 1% | 61% / 21% / 1% |
| rounds: hallway / room / boss | 4.8 / 4.9 / 5.8 | 3.9 / 4.5 / 4.5 |

Third run (`out/sqrt.md`, D-0246 damage, threat × √(damage ÷ old damage)): Short 88 / 88 / 58 / 0% at Lv 1 / 3 / 5 / 8, Medium 60 / 3 / 5%, Long 5 / 0 / 0%; all Short / Medium / Long 58 / 23 / 2%; rounds 4.1 / 5.5 / 4.9. About neutral against the old damage, so it is now the build.

- Almost every loss is a **retreat** (the policy pulls out when HP runs low); wipes stay at 0–5%. The auto-player is cautious, so these numbers are a floor, but the shape is clear: **every line with a boss after 3+ fights is near 0%**, whichever damage model.
- Medium Lv 3, which is the old Medium line, sits at 63% with the old damage. That matches E-0019's 48–63%, so the bench agrees with earlier runs.
- **D-0246 as priced is not neutral.** The Brute's threat fell to about a third (damage 1.4 → 0.5), so packs buy more HP. Fodder hits twice as hard. Fights run about a round longer and hurt more.

## Verdict

D-0245's lines cannot stand without recovery inside the quest or smaller fights per node. This is the designer's open question (NOW 16, Grand Plan cluster 10: camping, provisions, a rest node, or smaller fights). D-0246's threat pricing needs a re-tune: threat linear in damage under-prices high-HP walls. Re-priced by √damage it is about neutral, and that is now the build. Prestige II boards stay much harder than before until the recovery rule lands.

## Next

- Designer: pick the recovery rule (NOW 16).
- Claude (done, third run): threat × √(damage ratio). Next: size fights per node to the designer's win-rate targets once recovery is ruled.
