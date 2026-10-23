# E-0012 round 3: sim build (2026-10-23)

Part of E-0012, round 3. A build step, not an experiment: the designer-delegated rulings (R1-R12, decided by Claude; designer: "for all the decisions pls just decide yourself") become the sim defaults, and the options round 3's experiments need are added. Full spec: `sim/SCHEMA.md` section **Round 3**. Nothing committed.

## What changed (sim/)
- **Defaults = the decided rules.** R6 cap order (offense → cap vs the target's max HP → defense; `P.capOrder`), R4 heals ×0.8 with no cooldown (`healMeter 'size'`, `healSize 0.8`), R3 support rides on the merc's own best 0-cd weapon/magic attack (`support 'rider'`; round 2's rider is `'riderSkill'`), readability card rules as the card set (`setCards('readable')`; `ABILITIES_RAW` feeds the foe basis), merc DoT 25%, R12 role speeds (Skirmisher 6 / HP 0.6), R7 boss HP 1.5 packs with `K.bossDmg` 0.75, R9 payoffs on a Marked merc always shown (`P.payoffShown`), Regenerating in level units, the big-body mod rule, and the r5 dealer fixes (`K.dealer 'r3'`). Fodder never carries stars or mods.
- **E-0011 recruit bug fixed** in `mercs.mjs` (`fixRecruit`): 10.4% of weapon/magic skill rolls had a heal or shield card in slot 1. M′ moves < 1%.
- **DD-aligned math option** (`math=dd`: hpSlope 0.025, dmgPerLv 0, size-class HP weights, boss 2 packs, heal cap 20%/10%). Uncalibrated.
- **Encounter-builder options**: `bodies` (exactly N units, filled by role choice, size-2 units, then stars), `pacing`, `families` 2 (native + one guest), `roster: 'bestiary'` (a fixed roster of designs per family), `mash` (a fixed weighted hall/room table per family), `memory`, `corpses`. Every pack prints a builder line.
- **Skin-lab hooks** (`skin.mjs`): a kit shape per foe, a menu of 3 equal-price flavor options per slot, and `reprice`.
- **Builder fixes** for every roster: a Marker/Payoff pair counts as one pick; a unit is added only if the line can still be placed; a 'free' pack spends at least 80% of its budget.

## Calibration: K.bossDmg
Seeds 1-600, paired, heuristic, designed squads (`raw/r3b-cal-*.txt`). The reference is boss HP 1.15 packs with boss damage ×1 under the round-3 rules. Boss win when reached at Lv 1/5/10:

| boss HP | boss damage | Lv 1 | Lv 5 | Lv 10 | mean |
|---|---|---|---|---|---|
| 1.15 (reference) | ×1 | 74 | 76 | 81 | 77 |
| 1.5 | ×0.7 | 73 | 80 | 87 | 80 |
| 1.5 | ×0.8 | 66 | 73 | 80 | 73 |
| 1.5 | ×0.9 | 62 | 65 | 74 | 67 |

×0.75 interpolates to the reference mean. Boss fights grow from 5.5-6.1 rounds to 6.6-7.0. Win odds now rise more steeply with level, about 70 → 83 at ×0.75.

## Baseline at the defaults (fresh seeds 601-1200, n=600; `raw/r3b-base-*.txt`)
| | Lv 1 | Lv 5 | Lv 10 | target |
|---|---|---|---|---|
| quest | 69 ±4 | 79 ±3 | 79 ±3 | 60-80 |
| boss when reached | 72 | 81 | 80 | 70-85 |
| regular win | 98.7 | 99.0 | 99.5 | ~99 accepted (R10) |
| regular HP lost | 21 | 21 | 20 | 15-35 |
| rounds regular / boss | 3.5 / 6.6 | 3.6 / 6.7 | 3.7 / 7.0 | 3-5 / 6-10 |
| spike / lock / slog % | 0.9 / 0 / 0.8 | 1.5 / 0 / 0.6 | 1.4 / 0 / 0.7 | < 5 / < 1 / < 2 |
| T4 heuristic − naive | +21 ±5 | +53 ±5 | +59 ±5 | ≥ 30 |
| T5 designed − random | +31 ±5 | +24 ±5 | +17 ±5 | ≥ 15 |
| T6 2 under / 2 over | – / 99 | 23 / 97 | 47 / 90 | ≤ ½ / ≥ 90 |

- **Fails:** T4 at Lv 1 (+21, short of +30). T6 at Lv 10: 2 levels under still wins 47%, above the 39.5% target.
- **At the edge:** quest success at Lv 5 and Lv 10 is 79%, the top of the band. Round 2's baseline was 69 / 76 / 86. K.hp and K.dmg were not re-calibrated for the round-3 rules.
- The DD-math preset, uncalibrated (`raw/r3b-dd-*.txt`, n=300):
  - quest success is flat at 51 / 55 / 53%;
  - regular fights run 3.7 → 4.6 rounds, the DD-like slope;
  - boss fights run 8-10 rounds, and 8-21% of them slog.
  It needs its own calibration before Q1 can compare it.

## Estimates and limits
- Speed changes (R12) are not re-priced in role threat; only the Skirmisher's HP change is.
- The skin price model's rider values are judgement (SCHEMA Round 3).
- `function` menu slots (heal, guard, buff, setup) have no numeric flavor freedom.
- Bestiary rosters are small (5-6 designs). Their kits come from the round-2 skill pools, so some designs read oddly (an Iron Brawler whose main attack is Nibble). The bestiary is test data.
- Round-2 exp scripts that apply `exp/x8-overrides.mjs` must call `setCards('raw')` first.

Sample logs: `raw/r3b-log-{reg-L1,boss-L5,bestiary-L10,mash-L5}.txt`.
