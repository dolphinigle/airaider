---
id: D-0831
title: "Manpower limits as built: two decimals shown, the blocked line names the rung that fits, cells soft-capped like rooms, master places ranked 90"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The manpower build (D-0809, D-0810, D-0812 to D-0816; branch `code/manpower-limits`, merged 2026-11-16 at 984f05d8f, full suite 895/895) made choices the records did not settle. The shared rules are in `v5/src/engine/base/manpower.ts`.

## Decision

1. **Figures show up to two decimals** ("9.75 / 10"): a thrall counts 0.75, and one decimal would show 5.25 as 5.3, so a thrall that fits would look blocked.
2. **The blocked line names the first Prestige rung that lets the unit fit**, which can be two rungs away.
3. **Cells are soft-capped like rooms**: past the top tier's cap each one costs the rising price ×`P.base.extraRoomGrowth` (2) per room or cell past the cap.
4. **A Thrall master being taught that week does not count as at work**, as for any worker. With no Torture Chamber the line says so instead of "0 masters".
5. **The End week card reads "4/5 handled"**; the full sentence is its tooltip, as on the other End week cards. The fact is on the card.
6. **The auto-player** treats the company as full at the limit (buys no room for a recruit, no recruit tickets), wants one Thrall master place per four thralls at `HABITS.masterSlot` 90 (at 70, seed 1 kept its only Intimidation mercs elsewhere and ten thralls sat at Discipline 0), upgrades a captive only while a master can handle one more, and buys master places while thralls outnumber them.
7. **Event recruits** obey the limit, and the event odds treat a full limit like a full house.
8. **The bench** prints a Manpower table (used and limit at weeks 20, 60, 120, 240, weeks at the limit, the first hire blocked, masters against thralls, the handled share).

## Consequences

- Seen in the builder's one auto game (seed 1, 120 weeks): 9 / 10 at week 20, 18 / 20 at week 60, 24 / 25 at week 120; the limit first stops a hire in weeks 3 to 5 on every golden seed (6 of 6.5), and 80 of 120 weeks end at the limit. Whether the base of 6 and 0.5 a rung are right is the balancer's question at the next bench.
- The auto-player builds the Torture Chamber late (about week 80 on seed 1) and staffs one master for eight thralls: for the balancer.
- Found, not from this build and not fixed: when Prestige held drops below what is in use, every cost reads "short of Prestige", even one that costs no Prestige.
- Not looked at in the browser: the Research tree's limits panel, the Needs and Roster thrall lines (their text was read in the text UI), phone width.
