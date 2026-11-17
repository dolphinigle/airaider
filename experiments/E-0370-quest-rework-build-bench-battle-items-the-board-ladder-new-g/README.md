---
id: E-0370
title: Quest rework build bench: battle items, the board ladder, new goods, consumable drops
date: 2026-11-18
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the quest rework build (battle items, the Arsenal, the War Room's board ladder, the new goods, consumable drops) keep the game playable, and how far are quest odds by difficulty, empty and packed, from the Quest Rework artifact's balance targets?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0997]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The builder's one quick bench for an economy change (AGENTS.md "Briefing builders"), plus a calibration of the pack's power. The artifact's
targets (section 8, D-0987): easy ~95% empty; medium ~10% empty, ~50% wrong items, ~85% right items, ~92% matched; hard ~10 / 30 / 70 / 85%;
nightmare ~0 / 15 / 45 / 75%. A result that shows a stall, a broken wall or quests the auto-player never packs for changes the build;
a gap to the targets goes to the balancer with its lever.

## Setup

- Branch `code/quests` (from main b55fa5bb2). Bench: `npm run -s cli -- bench --seeds 2 --weeks 120 --jobs 2` and the same with
  `--baseline b55fa5bb2`, under the shared heavy lock.
- Calibration: `v5/scripts/item-calib.ts` on six auto-played states (seeds 1 and 2 at weeks 30, 60, 100, played on this branch), every
  Arsenal upgrade unlocked and every item good stocked, the War Room's ladder open; 10 boards a state; for each medium, hard and
  nightmare card the auto-player's squad (`bestSquad`) read empty, with a wrong pack (each merc a T1 item that answers nothing on
  the card) and with the auto-player's right pack (`packFor`, its price gate off), the shown odds (64 sims).

## Result

(pending)

## Verdict

(pending)
