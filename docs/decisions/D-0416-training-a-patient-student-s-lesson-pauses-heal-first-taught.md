---
id: D-0416
title: Training: a Patient student's lesson pauses (heal first); taught students count as absent in NOT SERVED and Send cost (D-0405 implementation)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0405 says a taught student's home job is saved but idle. Review found two gaps: an injured student who is a Patient would heal and learn in one week, and a need building staffed only by a taught student gave no output with no NOT SERVED warning.

## Decision

A Patient (Infirmary patient Job) student's program pauses with "resting in the Infirmary", so the Patient Job keeps healing and the lesson charges nothing. Taught students count as absent in unstaffedNeeds (End week NOT SERVED) and awayCost (Send note), as the squad does. The picker, the program line and the End week note name the idled home Job ("idles Mess Hall").

## Consequences

An injured merc cannot be taught until healed. Humans are warned when a lesson idles a need server. Output toggles are still not counted in the XP preview (documented).
