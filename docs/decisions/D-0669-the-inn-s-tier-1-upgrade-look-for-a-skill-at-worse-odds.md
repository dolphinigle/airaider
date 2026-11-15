---
id: D-0669
title: The Inn's tier-1 upgrade: look for a skill, at worse odds
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inn brings one recruit a staffed week of whatever skills the deal gives; the player cannot ask for a kind of recruit. The designer, 2026-11-15, verbatim: "inn should have an upgrade at tier1 for allowing you to find recruits with a specific skill, but making the table chance worse".

## Decision

The Inn gets an upgrade at tier 1 (as built, no tier step needed): the player names a skill, and while it is on the Inn's recruits come with that skill; the price is worse star odds (the Inn's table read some points of work lower, the size the balancer's, D-0645). The player can switch it off or change the skill.

How it is built is the builder's, reusing what exists (a ticket's skill lean, the War Room's targeting as the pattern), both UIs.

## Consequences

- A new node on the Inn's tree and one number for the penalty; the Inn's screen says both in the open (D-0637, D-0664).
- The auto-player uses it sensibly (a base short of a skill it needs) or leaves it off.
