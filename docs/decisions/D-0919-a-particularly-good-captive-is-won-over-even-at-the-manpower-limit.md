---
id: D-0919
title: A particularly good captive is won over even at the manpower limit, the weakest merc let go for it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0362: winning a captive over (D-0857) fired once in 6 games. A captive cleared the auto-player's bar for 33 weeks on seed 1 but never with a room free under the manpower limit. Claude asked whether to leave it rare or allow it when the captive beats the weakest merc. The designer, 2026-11-17, verbatim:

> (5) yea its just for the case when a particularly good captive you want as merc

## Decision

Winning over stays the rare path, for a captive notably better than the company's weakest merc. At the manpower limit the auto-player still wins such a captive over and lets the weakest merc go when the conversion lands, as a sensible player would. This is a habit (`v5/src/cli/policy.ts`), not a new engine rule: the limit is soft (D-0839) and dismissing a merc already exists.

## Consequences

- E-0363 reports win-overs per game.
