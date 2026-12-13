---
id: D-1263
title: Broker's Hall requests: random asked levels up to the Prestige tier's top, pay as a Trainer's quest weeks less the quest's risk, deadlines 8 12 16 20 weeks by difficulty
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Today a Broker's Hall request asks at the player's slider level (P.broker.minLevel up to the highest merc), pays its ask's XP × a difficulty multiplier × D-1173's route factor (P.broker.scale 1.71 / 0.6 / 0.38) × rowPay, and stands its training weeks × P.broker.leeway (1.75) ±1, about 5 weeks. The designer, verbatim, in order: "broker hall should work like contract office: its reward anddifficulty scales automatically" / "and broker offie should have longer deadline, instead of 5 weeks make it like 8" / "and it should work similarly like quests" / "wait wait no / hmm ok but what im saying is the "asked level" thing for broker office doesnt work well. / i think the asked levels should be random with maximum according to your prestige tier. the rewards should be roughly balanced towards the core balancing table (as if the trainer is on quest but with a penalty since this is "safe" where quests are risky)" / "deadline should differ per difficulty. easy is 8, medium 12, hard 16, nightmare 20."

## Decision

1. **Asked level:** each request draws its level L at random, from P.broker.minLevel (2) up to the top level of the company's Prestige tier. The slider goes. The second and third asked skills stay at about 2/3 L (D-1094 point 28).
2. **Pay:** roughly balanced on the Core Balancing Table, as if the Trainer were on a quest for those weeks, less a penalty because training is safe and quests are risky.
   - Claude's spec: budget = the ask's Trainer-weeks (askWeeks: one Trainer below T3, two from T3) × one merc's quest pay a week at L (the weekly quest's pay ÷ its squad) × (1 − the risk).
   - The risk is the share of quests a squad loses at that tier, R42 / R88's winnable share: 5 / 20 / 30 / 30% at T1-T4.
   - The captive's worth over the ask is still paid on top.
   - P.broker.mult and P.broker.scale (D-1173's route factor) go.
   - The difficulty still sets the ask's shape (skills, trait), so a harder ask pays more through its weeks.
3. **Deadline by difficulty:** easy 8, medium 12, hard 16, nightmare 20 weeks, each ±1 by hash (D-1103 point 1172). P.broker.leeway goes.

## Consequences

- engine contracts/broker.ts (dealRequest, requestBudget, askedLevel and the slider's command and UI), params (P.broker), the Broker screen and the text UI.
- design/captives.md section 4; balance.md: D-1173's captive-route rows (ROUTE_SHARE, the scale) are rewritten on the new pay, paper only.
