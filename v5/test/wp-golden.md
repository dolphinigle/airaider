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

The list of regenerations and their reasons is the header of `wp-golden.test.ts`. The latest: D-0631 (2026-11-15), improvised attacks from the class pools at half effectiveness, with an auto-player fix: the first change is a fight of a squad holding a merc with no combat skill (seed 2 week 6 done, 4 week 7 done, 5 week 7 end after week 6's, 1 week 14 end after week 13's) or a squad pick that changed with that merc's odds (seed 6 week 27: main sent the unskilled m21); seed 3's first change (week 21 end) is the auto-player fix alone: with an entry Disabled, a Prestige research the free Prestige covers is read from every candidate, not the scored list (seed 1 looped Disable / Enable at week 48 for 600 picks once fights moved). Before it: D-0632 (2026-11-15), Skill Star-up switched off. With `P.starUp.on` true the replay matched the old golden on every snapshot of seeds 1-6, so the flag is the only change. The first difference on every seed is the End week snapshot of the auto-player's first star-up week (seed 1 week 54, 2 week 33, 3 week 44, 4 week 49, 5 week 50, 6 week 38): the star-up's gold and wood stay in stock, and on seed 2 a Captive Quarters step and Prestige entries are not bought in that same plan.
