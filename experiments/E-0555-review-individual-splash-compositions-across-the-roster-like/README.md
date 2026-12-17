---
id: E-0555
title: Review individual splash compositions across the roster like the original merc pass
date: 2026-12-17
status: done
type: lab
question: Can the E-0213 table and cross-table review replace the fixed posture and camera tests for new illustrations?
verdict: Rewrote 139 of 181 unstarted actions. The two independent variety passes identified 24 compositions to revise after drafting.
decisions: [D-1273]
commit: 7f2173c91
---

## Question

The designer said “just do what the opus did for generating merc variety thing”. E-0554 added a list of twelve silhouettes and eight views as constraints. The original merc authors planned the individual pictures, reviewed the same job across races and genders, then rewrote similar-looking compositions.

## Setup

After draining E-0548, retain nine already started requests and review the other 181. Revisit the original E-0208, E-0213 and E-0354 material. Write a short freeform plan and the drawable action by race and gender. Read across jobs independently for picture repeats. Preserve full settings, outfits, restraint and expression suffixes, portraits and every sheet prompt.

## What the writers changed

Three Sol writers worked by race and gender on seven tables. The initial proposals are in `south.json`, `west.json` and `wolf.json`. The thumbnail is a short freeform reminder of the picture. Only the written action and optional low framing affect the illustrated pose. Each writer read the old merc examples and the actual identity, equipment, restraints and setting for their rows.

Two separate Sol readers compared the written pictures. One grouped the 21 jobs across tables and proposed 18 revisions in `jobs-review.json`. The other considered repeated images across different skills and proposed eight in `roster-review.json`. There were two overlaps. For the Western woman in Intimidation, planting the tablet under her heel solved both the outstretched notice and blocked entrance repeats. For the Western woman in Roguery, catching candle wax in her pouch while seated solved both repeats involving wall marks. The roster version wins in these two cases.

The final 181 contain 139 changed actions and 42 retained ones. A bandit queen claims the prison cell as her audience chamber, her mace upright beneath a scratched crown. The prince whose pestle first repeated that picture now grinds a fragment of crown-shaped tile. A former mapmaker sights down the pier using her blunt sword as a plumb line. Another fighter cuts a fan from the hanging reeds with his practice axe before the severed stems hit the water.

## Checks and limits

From the repository root, run `node experiments/E-0555-*/review.mjs` to export the table and job comparisons in the ignored raw directory. The two review lists apply to the drafts in order. Add `--write` to reproduce the merged direction file for this cohort. Run `node v6/tools/thrall-looks/build-table.mjs --check` and `node v6/tools/merc-looks/build-splashes.mjs --check`.

Run `v5/node_modules/.bin/tsx experiments/E-0555-*/check.mts --save --frozen` on the art machine, or omit `--frozen` without its runtime. Every live and frozen prompt pair matched. All 181 sheet prompts are byte-identical to their E-0554 versions. The other splash lines including faces, clothing, setting, layout and background match too. The median splash dropped from 707 to 704 words, with ranges of 641–775 before and 641–774 after. Sheet prompts range from 1,076 to 1,693. A separate text-only Luna read understood the two gladiators, smith fixture, panel and portraits. The fixture also checks that two seated siblings can have different actions. These are checks of the directions, with no new vision or redraw pass.

## Continuation

The original four-slot E-0548 service now uses `thrall-splashes-v4.py` and the frozen `thrall-splashes-v4.env` in E-0548's raw/recovery-v2 directory. The policy digest is `6a4948f9edf4151c6782bde624f778dba1f6b0d7f56545aba836e34242259e07`. Preserve the four snapshots, historical launchers, shared preparation bridge and both direction helpers. Never repeat the snapshot. The first nine previously issued jobs retain their exact inputs. All other existing requests, including sheet-only repairs, are outside this revision. The E-0548 timer checks progress.
