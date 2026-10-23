---
id: D-0117
title: A boss is a frame plus one rule; a rule earns its slot with an answer that beats default play
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer asked whether a boss is "a super version of regulars, or something else". E-0012 tested three rounds of bosses (`exp/x5`, `r3-verify`, `q3-bosses-synergy`, `q3-verify`):
- A 5★ elite used as a boss fails: it is just a long fight.
- Most boss mechanics asked for nothing beyond default play.
- After the round-3 fixes (cap before mitigation, support riders, longer bosses), players do react to telegraphs. Only **crew** (foes loading the boss's big gun) has an answer worth real points: kill the crew, +6 to +8 boss win and −10 to −12 HP points.
- Hostage, countdown, phase, summoner, mirror, breaker and core stayed under the bar.
- In every answer that paid, the answer was **a target** ("hit this other foe"). Tool answers (stun, guard, brace) were worth 0-1 HP, partly because squads rarely carry them.
- Escorts are what make a boss hard: without them, bosses win 95-97%.

## Decision

**The boss frame:**
- A size-2 body with 1.5 packs of HP (D-0115).
- Two actions a round at regular hit size. **Both are shown** ahead, and so is any countdown number.
- No last stand. A landed stun cancels the shown big move.
- Escorts on one budget, the same for every mechanic; a mechanic's own adds are paid from it, by damage, not HP.
- A held or removed merc can't be targeted by anything, area attacks included. Removing a merc is never also a punishment.

**One rule on top of the frame:**
- A rule earns its slot only if playing its answer beats default play by at least 5 boss-win points.
- **The model rule is a killable source in reach:** something the player can hit to switch the threat off. Examples: crew loading a gun, a channeler, an anchor; in DD, the Shambler's tentacles and the Collector's heads.
- **Crew passes and is in.** Hostage, countdown, phase, summoner, mirror, breaker and core count as **flavor on the frame** until a redesign shows an answer.
- Each rule is priced in the boss's own damage (crew ×0.51, phase and mirror ×0.81, summoner ×0.95, countdown ×1.01, breaker ×1.04, hostage ×1.08). The price is measured at Lv 5 and transfers to Lv 3-10.
- A rule never adds enough length to drag a boss past 15 rounds.

## Consequences

- Boss variety comes from the frame's flavor and the escorts. Mechanical depth comes from few, well-proven rules. Each new rule is tested against the 5-point bar before it ships.
- Owed:
  - redesign countdown so its shown hit aims at a merc the player can save;
  - shorten hostage (its 50% shield drags fights);
  - design more killable-source rules.
- Tool answers (stun, guard) may matter more once stuns are strong (findings, Open). That is re-tested when statuses are ruled.
- DD itself also answers some bosses with tools: guard against the Siren, moving against the Prophet, a turn-1 stun on the Shambler and the Collector.
