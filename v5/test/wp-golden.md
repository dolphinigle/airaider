# WP golden: where a building's numbers come from today (E-0161)

Line numbers are at commit 52efdf5d (before the WP refactor; the refactor landed as D-0499 to D-0502, so the functions named below that it replaced are `runHomeWork`'s formula, `projectedPrestigeOutput` (now `projectedPrestigeWp`) and `jobOutput`'s). Since step B (E-0162) `wp-golden.json` holds the numbers WITH the Prestige standing base (`standingBase` 0.1); the step-A file is at git e6ceaeba and `WP_GOLDEN_STANDING=0` replays it (up to each seed's Contracts Office week: since D-0509 the file also holds D-0508's board dealt without a Broker). Golden check: `v5/test/wp-golden.test.ts`, file `wp-golden.json`, generator `wp-golden-gen.ts`.

## A building's output (the work points, today the "key number")

| What | Function | File:line |
|---|---|---|
| Worker's raw power W and worker mods | `workerW`, `workerMods` | `engine/base/rules.ts:216`, `:220` |
| Building mods (gold branch, tier steps, toggles, relic) | `buildingMods` | `engine/base/rules.ts:204` (per-node efficiency: `nodeEffs` `:65`; `eff` written by `applyEff` `:51`) |
| Last week's output, set each week: `raw * E * eff`, or `E * eff` for a no-Job building | `runHomeWork` (writes `s.base.output[name]` at `:83`) | `engine/base/week.ts:48` |
| Goods made from the output (production only) | `produce` | `engine/base/week.ts:120` |
| Reading last week's output for the Inn, War Room, Market, Contracts, Training | `buildingOutput` (`base.output`, or `E * eff` before week 1 resolves) | `engine/base/index.ts:75` |
| A unit's preview of its work in a Job (Job board, Building card) | `jobOutput` | `engine/base/actions.ts:351` |
| Prestige buildings' next-week output (projection, no side effects; a copy of the `runHomeWork` formula) | `projectedPrestigeOutput` | `engine/base/week.ts:234` |
| The whole next-week projection (steps a clone; `projected.base.output`) | `projectWeek`, `projectHome` | `engine/week/views.ts:36`, `engine/week/index.ts:42` |

## Prestige share

| What | Function | File:line |
|---|---|---|
| Per-building share: `buildingPerTier * tierWeight * eff + buildingPerW * out / max`, plus the soft-capped bonus; zero when `out <= 0` ("unstaffed, it holds nothing", `:270`) | `prestigeContributions` | `engine/base/week.ts:250` |
| Sources only | `prestigeSources` | `engine/base/week.ts:287` |
| Held = floor of the sources, written to `prestige.sources`, `prestige.held`; rungs; entry eff | `recountPrestige` | `engine/base/week.ts:295` |
| Lifting dims before the work from this week's staffing | `liftDims` | `engine/base/week.ts:314` |
| Projected held for the UIs (assign preview, ghost) | callers at `engine/base/actions.ts:164`, `:204` | `prestigeSources(s, projectedPrestigeOutput(...))` |
| Constants | `P.prestige.buildingPerTier`, `buildingPerW`, `bonusShare`, `bonusK` | `engine/params.ts:229-233` |

## Morale service points

| What | Function | File:line |
|---|---|---|
| Is a need's building lit (D-0495: built and `eff > 0`; the Terror dreads keep the staffed gate, D-0498) | `needServing` | `engine/base/week.ts:331` |
| A merc's score in one need: item points x cover x eff x building eff, plus service points = `base.output[name] * P.morale.servicePerWp` (a Job building) or the output itself (no Job: the Captives' Yard) | `needScore` | `engine/base/week.ts:517` (service at `:523`) |
| Morale = sum of need scores + room relic + traits; level | `setMorale`, `moraleLevelFor` | `engine/base/week.ts:553`, `:530` |
| Morale in the projection (the Needs dials, ghost) | `projectWeek` calls `setMorale` on the projected clone | `engine/week/views.ts:39` |

## The key number the UIs show

| What | Function | File:line |
|---|---|---|
| Tile and card number: goods building = top good's units; Prestige building = `projected.prestige.sources[name]`; need building = serves yes/no; housing = rooms filled; otherwise `projected.base.output[name]` as `value`/`wp`, last week's `buildingOutput` as `last`/`lastWp` | `buildingKey` | `engine/week/views.ts:197` (Prestige value `:218`) |
| The CLI's and GUI's use of it | grep `buildingKey(` in `src/cli` and `src/web` | |

The refactor target: one `buildingWp(s, building) -> { base, eff, wp, parts }` read by `runHomeWork`, `projectedPrestigeOutput`, `prestigeContributions`, `needScore` and `buildingKey`.

## What the golden holds

Per seed 1-6, week 1-60, snapshots `start` (first plan state), `end` (End week pick) and `done` (week resolved): gold; stock of every good; per building `base.output`, `eff`, tier; Prestige held / in use / sources / entries; per merc Morale, Morale level, needs. Full values at weeks 1, 2, 5, 10, 20, 40, 60, hashes elsewhere. Not in it: `buildingKey` figures and goods made (stock and gold carry them).

## Regenerations

The list of regenerations and their reasons is the header of `wp-golden.test.ts`. The latest: E-0241 (2026-11-15), D-0661: the auto-player exempts a merc need building from the no-hands cut; first changes week 2 end on every seed (a Tavern or Bathhouse researched or built in place of the Inn, Market, Guild Hall or Garden; on seeds 3 and 4 a Morale research's ◆ one higher), no seed stuck. Before it: E-0240 (2026-11-15), D-0644 as built (D-0660): the Contracts Office by tier (`P.contracts.byTier`, built at the tier-1 price), no seed for a tier-1 good's yield (`P.base.seedFromTier` 2), quests 2 / 2 / 3 fights with the enemy budget 1.9 / 2.3 / 2.8, and the auto-player upgrading an unstaffed office; first changes week 1 done on every seed (the week-1 quest's gold under the new shape and budget; on seeds 2, 3, 5, 6 the opening's wood, the water yield bought without its seed), no seed stuck. Before it: E-0230 (2026-11-15), upgrades give a small Effectiveness and the toggles the bulk (D-0639, D-0643, D-0650): `tierStepMod` 0.15 -> 0.05, `toggleMod` 0.08 -> 0.25, the Morale research ramp 4 + 3 -> 5 + 1, the auto-player's toggles; first changes week 2 end on every seed (the Mess Hall's research at ◆5 instead of 4), no seed stuck. Before it: E-0220 (2026-11-15), the balance pass: `P.quest.enemyBudget.hard` 2.5 -> 2.4 (hard read won 85-86% and its shown odds 40% in bench weeks 41-80, under the 50-62% target). First changes: seed 1 week 5 end, 2 week 5 done, 3 week 5 done, 4 week 1 done, 5 week 14 done, 6 week 1 done; each is the seed's first hard quest played (4, 5, 6: the same hard quest won, its fight and rng draws differ) or the first week the auto-player picks differently because the hard card's odds rose (1: another medium quest and squad; 2, 3: the hard card instead of a medium); no seed stuck. Before it: D-0633, D-0634, D-0635 (2026-11-15) and the auto-player's Prestige fixed point: Spirit joins the damage types, so the Unknown pair shuffle and the Melee/Ranged conversion pool draw from six (the essence rename and the Element names moved nothing: with the five-type list the replay matched the old golden on every snapshot). First changes from the type list: seed 1 week 1 done (gold 105 -> 124, the week-1 quest), 3 week 1 done, 4 week 1 done, 5 week 1 done, 2 week 4 done; seed 6 then looped Disable / Enable at week 46 for 600 picks. The policy fix (prestigeAct: Prestige is freed only when the entries that may go cover the purchase, an entry is switched at most once a plan, `PrestigeEntry.week` now also set on disable, and while Prestige freed this plan is unspent the purchase is read from every candidate) alone, on the five-type list, changes seeds 1, 2, 4, 5, 6 (first: 1 week 12 end, 2 week 36 end, 4 week 44 end, 5 week 52 end, 6 week 30 end; seed 3 unchanged): no re-enable is saved for in the week a dip switched the entry off, and an old switched-off entry no longer carries a chain of further disables for every Prestige research (seed 6 week 30 had switched off 18 rooms, cells and buildings for four Prestige researches in one week). Before it: D-0631 (2026-11-15), improvised attacks from the class pools at half effectiveness, with an auto-player fix: the first change is a fight of a squad holding a merc with no combat skill (seed 2 week 6 done, 4 week 7 done, 5 week 7 end after week 6's, 1 week 14 end after week 13's) or a squad pick that changed with that merc's odds (seed 6 week 27: main sent the unskilled m21); seed 3's first change (week 21 end) is the auto-player fix alone: with an entry Disabled, a Prestige research the free Prestige covers is read from every candidate, not the scored list (seed 1 looped Disable / Enable at week 48 for 600 picks once fights moved). Before it: D-0632 (2026-11-15), Skill Star-up switched off. With `P.starUp.on` true the replay matched the old golden on every snapshot of seeds 1-6, so the flag is the only change. The first difference on every seed is the End week snapshot of the auto-player's first star-up week (seed 1 week 54, 2 week 33, 3 week 44, 4 week 49, 5 week 50, 6 week 38): the star-up's gold and wood stay in stock, and on seed 2 a Captive Quarters step and Prestige entries are not bought in that same plan.
