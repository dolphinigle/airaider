---
id: D-0436
title: Captive buyer drawn at its weight over its lifetime so it keeps an equal share of the board (S4 review fix)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0435 lets a Captive buyer stand `P.contracts.captiveWeeks` (5) weeks, and each standing buyer takes one of the board's places. Every free place still drew the four kinds at equal weight. A buyer dealt into a place therefore held it five weeks, while any other kind held it one. The S4 review worked out the steady state when the player neither fills nor declines buyers: about 1.67 of the 3 places hold Captive buyers, and Supply, Merc loan and Relic buyer offers fall from about 2.25 a week to about 1.33. requests.md says the Captive buyer comes "at equal odds with the other kinds", and D-0405 promises three offers a week of random kinds. This record is Claude's reading of how to keep that share now that one kind stands longer. It is not a design ruling.

## Decision

- **`P.contracts.kindWeights` is each kind's share of the board's places, counted week by week.** A free place draws a kind at `kindWeights[kind] / lifetime`, where a Captive buyer's lifetime is `captiveWeeks` and every other kind's is 1 week (`placeWeight` in `contracts/index.ts`).
- With equal weights, each place holds a Captive buyer a quarter of the weeks when no buyer is filled or declined (renewal over a place: (w/L)·L / ((w/L)·L + 3) = 1/4 for w = 1). The other three kinds keep about 2.25 offers a week between them, as before D-0435. A filled or declined buyer frees its place early, so the place draws again.
- Standing buyers still come first and take their places (D-0435), and the board stays at `boardSize`.

## Consequences

requests.md ("The board", "Captive buyer") now says "an equal share of the board's places". The balancer still owns how often the kind appears (BT-011): the weight is a share, and it holds whatever the lifetime is. Test `captives.test.ts` ("D-0436") measures the share over a long run.

## Options considered

- **Deal a full D-0405 board and list standing buyers beside it.** The board would grow past three. At equal odds, about 3.75 buyers would stand beside the three new offers.
- **At most one standing buyer.** The cap adds a second rule, and the share would then depend on the lifetime and the cap together.
