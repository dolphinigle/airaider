---
id: E-0106
title: "S7 acceptance: rare gated drops and the Prestige carrot ladder over 120 weeks, seeds 1 to 4"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0426 item 4 built (drops mostly gold and goods, Materials rare and gated by the Smithy, captives gated by the pens, the ladder's prizes), is a 120-week auto-run stable on seeds 1 to 4, and are Materials rare, captives found only after the pens and the prizes paid?
verdict: Yes, untuned. 4 of 4 seeds play 120 weeks with no STUCK and no error; Materials found 7 / 6 / 2 / 4 (0 to 4 a seed from quest drops, the rest Prestige prizes and one Market buy), none before the Smithy; captives met 48 / 42 / 27 / 27, all after the pens, none before; rungs 54 / 49 / 39 / 42 with 10 to 14 prizes; gold at week 120 1074 / 439 / 1553 / 1137.
decisions: [D-0442]
commit:                   # the S7 commit on code/night-2026-11-07
---

## Question

Stage S7's acceptance (D-0426 item 4, readings D-0442): a 120-week CLI auto-run on seeds 1 to 4, AI off, scratch saves, is stable, and reports the rungs reached, the Materials found (expected rare: a few per 100 weeks once the forge stands), the captives found after the pens (common then, none before) and the gold. No tuning beyond sanity. A Material before the Smithy, a captive before the pens, a crash or a stuck week, or Materials as common as before (about 1 in 3 Unknowns) would fail it.

## Setup

Night branch (code/night-2026-11-07), S7 working tree: `P.quest.goldDropShare` 0.3, `goodsDropShare` 0.25, `unknownKinds` recruit 30 / captive 20 / material 2, `P.finds` ticketStar 2 / revealStar 3, `P.prestige.ladder` cycle gold, goods, gold, prize with prizes relic, captive, material, recruit at 3★ (+½★ a round, max 4★). The auto-player (src/cli/policy.ts), AI off.

- `OUT=<scratch dir> sh run.sh`: for each seed `cli new --seed N --save $OUT/seedN.json`, then `cli auto --weeks 120 --quiet false` into `$OUT/seedN.log` (every choice and event printed).
- `node summary.mjs $OUT`: counts from the logs (the framed `find` lines, "Built", "Bought", "Met Stranger (captive)", "STUCK", "!" errors) and the saves (rungs, gold, roster).
- Before it, a smoke `cli bench --seeds 2 --weeks 120` at Material weight 1 found no Material from drops in 2 x about 100 weeks after the Smithy (seed 1: 3 Materials, all prizes; seed 2: 2, all prizes), so the weight went to 2.

## Result

```
seed 1: 120 weeks (180 s) · STUCK 0 · errors 0 · rungs 54 (Prestige 1958) · gold 1074 · mercs 20, thralls 16
  Materials found 7 (quest drops 3, prizes 3, bought 1; first week 19; Smithy week 15) · identified 7 · relic prizes 4 · relics owned 10
  captives met after the pens (Yard week 8) 48, before 0 · captive tickets bought 5 · prizes 14 (recruit 4, captive 3, Material 3, relic 4) · rare drops 7 · rare reveals 26
seed 2: 120 weeks (138 s) · STUCK 0 · errors 0 · rungs 49 (Prestige 1750) · gold 439 · mercs 20, thralls 11
  Materials found 6 (quest drops 4, prizes 2, bought 0; first week 27; Smithy week 23) · identified 6 · relic prizes 4 · relics owned 9
  captives met after the pens (Yard week 8) 42, before 0 · prizes 13 (recruit 4, captive 3, Material 2, relic 4) · rare drops 5 · rare reveals 21
seed 3: 120 weeks (73 s) · STUCK 0 · errors 0 · rungs 39 (Prestige 1209) · gold 1553 · mercs 20, thralls 9
  Materials found 2 (quest drops 0, prizes 2, bought 0; first week 25; Smithy week 21) · identified 3 · relic prizes 3 · relics owned 6
  captives met after the pens (Yard week 9) 27, before 0 · prizes 10 (recruit 3, captive 2, Material 2, relic 3) · rare drops 1 · rare reveals 15
seed 4: 120 weeks (97 s) · STUCK 0 · errors 0 · rungs 42 (Prestige 1375) · gold 1137 · mercs 20, thralls 10
  Materials found 4 (quest drops 2, prizes 2, bought 0; first week 32; Smithy week 29) · identified 4 · relic prizes 3 · relics owned 7
  captives met after the pens (Yard week 13) 27, before 0 · prizes 11 (recruit 3, captive 3, Material 2, relic 3) · rare drops 5 · rare reveals 17
```

- Seed 3 identified one Material more than it "found": a Found Cache event in week 50 gave a free material Unknown. The run was before that path got its own find moment (added after this run; it draws no rng, so the game is the same); the summary script does not count event gifts.
- The first Material on every seed came 3 to 4 weeks after the Smithy. Drops alone gave 0 to 4 Materials per seed in about 90 to 105 weeks after the Smithy: rare, as asked (was about 1 in 3 Unknowns before).
- Thralls ran to 9 to 16 (the pens are emptied by upgrades), the pens empty at week 120: BT-011's open point, not this stage's.

## Verdict

D-0426 item 4 holds untuned: no Material before the forge, no captive before the pens, Materials rare (a few per 100 weeks, half of them the ladder's prizes), 10 to 14 big prizes per 120 weeks at known rungs, stable runs. The shares, weights, thresholds and prize stars are the balancer's (D-0442, balancer-todo BT-011).

## Next

The balance pass (D-0426 item 6): whether drops at 45% Unknowns still feed the roster the hunt needs (recruits gained 139 to 266 over 120 weeks in the bench smoke), whether quest gold now feels better, and whether a Material per 30 to 50 weeks from drops is exciting or forgotten.
