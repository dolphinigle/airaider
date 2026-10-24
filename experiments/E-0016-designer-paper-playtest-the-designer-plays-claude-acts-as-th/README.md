---
id: E-0016
title: "Designer paper playtest: the designer plays, Claude acts as the prototype"
date: 2026-10-24
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Is the v4 loop fun when the designer makes every choice (quest, squad, ranks, abilities, shop) and Claude resolves the rules from design/?
verdict: the loop plays and the designer judged it ready for v4 ("i think game works as a v4"); one quest yielded ten rulings (D-0167 to D-0176); next a buff/debuff pass, then the build
decisions: [D-0167, D-0168, D-0169, D-0170, D-0171, D-0172, D-0173, D-0174, D-0175, D-0176]
commit: a40ea71
---

## Question

The step after E-0015: the designer plays, Claude acts as the prototype (NOW.md). Fun first; every rule gap is logged as a GAP with the working call used.

## Setup

Rules: `docs/design/` at a40ea71 (through D-0166). Rolls made up, kept near expected values. Numbers: E-0012 `sim/params.mjs` and `enemies.mjs table`; abilities: E-0007 `baseline.mjs`. The designer picks quest, squad, ranks, merc actions, each merc's ability and target, and the shop. Claude resolves foes and flips. Log: `play-log.md`.

Designer's opening ask (2026-10-24): "start by having a roster of two male melee mercs and one female healer merc" (so the starters are set to that, not rolled freely).
Then: "guarantee that one of the starting merc is 4 star (in real non v4 game, this will be the player avatar)" → D-0167; Rurik rerolled at 4★.
Then: "youre skeweing the stats to their roles way too much... be more realistic. repeat the game" → take 1 void; starters rolled honestly by `dice.mjs` (seed 533389152).

## Result

One quest played (week 1, Toll Bridge Lv 1 ★ Short, won), then the shop phase up to the level-up and hire choices. Full log: `play-log.md`.

**Starters took 10 rolls.** The designer asked for honest rolls ("youre skeweing the stats to their roles way too much. the rng wont be that kind"), so Claude wrote `dice.mjs` (seeded: D-0113 stats, E-0007 bases with 3 dealt and an AI-pick stand-in, E-0004 mod odds, design/mercs.md traits). The designer rerolled for taste (a Two-handed 4★ wolfkin without Doctor, then Strong) and ruled the 4★ starter (D-0167) and rare body traits (D-0168). Honest rolls showed what made-up rolls hid: a 4★ can roll the worst stats in the squad (HP 18, STR 7); a Lv 1 "healer" may have no real heal (magic opens with an attack, D-0104; Doctor's deal can miss heals); a merc's two abilities can sit in disjoint ranks (W&S 1–2 with a song from 3–4).

**The fights played well.** Two hallway fights, 3 rounds and 4 rounds. Best moments: pulling the Crossbowman out of position, then the Cutthroat (the designer's own reads); Forward, Pack! with its ridden attack; Ulfar on Death's Door landing a 9% kill. All three foes rolled the same target in round 1 (Ulfar 33 → 13), and a Mark plus its payoff put him on Death's Door in fight 2.

**Rulings during play:** whole numbers rounded up (D-0169); statuses proc at the start of the unit's turn (D-0170); corpses (D-0171), then 25% HP and none on non-direct kills (D-0174); no HP between fights (D-0172) and squads of 3 Short only (D-0173); abilities at skill levels 1, 2, 4, 7, 10 so the first level up fills 4 slots (D-0175); a free generic recruit ticket after the first quest (D-0176). D-0121's support-rides-attack was endorsed. No mid-fight AI lines (D-0023, Claude's slip).

**Claude's slips the designer caught or that surfaced:** a mid-fight bark; a pull on a 2-HP corpse that the hit would destroy first; retreat gold shown as 1/3 when the check node made it 2/3; foe kits shown without their "from" ranks or the Marker's attack until first use (the engine must show full kits).

**Open, for the balance pass:** a status lands on skill-level coins, so at skill Lv 1 it's a coin flip (Bleed 0 of 5); the hire price follows the median level, so hiring before level ups is cheaper; rounding up lifts Lv 1 DoT ticks 25%; with no HP between fights, attrition, healing and boss sizes need a fresh look (D-0121's sims).

## Verdict

The v4 loop plays from design/ with the designer making every choice; the designer judged it ready ("ok ive seen enough. i think game works as a v4"). Next: a buff/debuff design pass (NOW step 8, before the build), then build v4.
