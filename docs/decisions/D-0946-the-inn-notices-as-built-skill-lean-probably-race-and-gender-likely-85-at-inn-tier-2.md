---
id: D-0946
title: The Inn's notices as built - the skill lean Probably (75%), the Race and Gender notices at Inn tier 2 with a new Likely (85%) strength
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0367]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0939 makes the Wanted notice a free lean and adds later Inn upgrades for race and gender leans. The engine needs the strengths, names, tiers, commands and the auto-player's habit.

## Decision

1. **The skill lean:** `{ group: 'Skill', name, star: minStar(skill), strength: P.quest.innSeekStrength }`, start `probably` (75%). The star is a floor, so the skill rolls on the one curve from its minimum star up like any skill lean. `Lean.exact` and its code path in `newMerc` are removed. So are `P.quest.innSeekRows`, `innSeekBelow`, `innDealSteps` and `innSeekable`: any skill can be named, and the odds row is read at the Inn's full work.
2. **Two new Inn specials at tier 2**, at the usual tier-2 upgrade price (◆2, 60 gold, tier-2 goods). They are the ledger's `Race notice` and `Gender notice`, shown as "Race Notice" and "Gender Notice". Each names one race (data RACES) or gender (GENDERS). The names are stored on the Inn as `seekRace` and `seekGender`. Commands: `{ t: 'innRace', race | null }` and `{ t: 'innGender', gender | null }`. Choice ids: `rc<n>` / `rcx` and `gd<n>` / `gdx`, beside the skill's `sk<n>` / `skx`.
3. **Each named race or gender adds a Trait lean to the Inn ticket**, at `P.quest.innRaceStrength` / `innGenderStrength`, both `likely` (85%). The designer, 2026-11-17, verbatim: "race ande gender leaning should be bigger, eg 85%". 85% comes as a fourth strength, **Likely** (`P.tickets.strength.likely` 0.85). It has its word, its text glyph ◉ and its web badge (an 85% pie in a bold ring), and it sits in both UIs' "how sure a lean is" legend. Likely is given only: a ticket's budget still deals Guaranteed, Probably or Maybe (its `strength` weights keep their three places), so the dice of every dealt ticket stay the same. A new strength was leaner than a per-lean chance: every chip, tip and legend already reads the strength's word and chance. Each lean costs nothing. The ticket is `newTicket(quality at full work, given = the notices' leans)`, so a dealt lean of the same skill, race or gender gives way. It applies only while its upgrade is bought and running. The three notices work independently.
4. **Both UIs** say what each bought notice looks for. The text UI prints the work lines ("Race notice: looking for Wolfkin. A recruit is one 75% of the time (Probably), free.") plus a hint line with the ids. The web panel shows one row per notice (icon and name, or "any"), each with a picker and Stop.
5. **Auto-player:** it names a skill as before, now able to name any skill. It never names a race or gender. The two new notices score 15, below `minScore` 20, so it never buys them.

## Consequences

- The Inn's key number (Research) is read at the full work.
- The balancer may move the three strengths (the skill lean stays Probably for now, per the coordinator's brief).
