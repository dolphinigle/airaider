---
id: D-0508
title: The Contracts Office board is dealt unstaffed; a Broker only raises the pay
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

D-0507 followed the designer's "not a job", written right after the requests question. Claude read it as: the Contracts Office board should need no Broker (today `dealBoard` deals nothing without the Broker's last week of work, and the Market's Trader competes for the same Negotiation holders, so the office often stood dark). Claude asked whether that reading was right; the designer replied "go". The same spirit as D-0490, D-0492 and D-0495: a building keeps its base value unstaffed and a worker adds to it.

## Decision

- The board of three offers (plus the Fourth and Fifth offer upgrades, unchanged) is dealt every week while the Contracts Office stands lit, and at once when it is built.
- A Broker no longer opens the board, he or she **raises the pay**: the pay factor x (1 + payPerWp * (output - 1)), capped at payCap, applies to the Broker's last week of output. With no Broker at work the factor is 1.
- Unchanged: terms stamped when dealt, the Market-price caps (maxMult below the Market's markup), loans, Relic and Captive buyers, standing Captive buyers.
- The only reasons the office offers nothing are that it is unbuilt or dark (Prestige short). The "No Broker" and "Broker did no work" messages, the empty-board lines and the Week plan's `broker` warning are gone. Both screens show "a Broker adds pay" once, in the pay line, when no Broker is at work.
- The auto-player still staffs the Broker (slot value 58), now for the pay only.

## Consequences

- Pages updated: design/requests.md, base.md, loop.md. Code: `contracts/index.ts` (`closedReason`, `payFactor`, `dealBoard`), `engine/index.ts` (deals on Build), `week/plan.ts` (warning kind dropped), the GUI Contracts and Week plan screens, the text `contracts` screen.
- An office with no Broker now pays the base rates (x1) every week, so the avenue earns a little more on average than before for a base with no Negotiation holder; the Broker is a bonus of up to x1.5. The open balance question "give the Broker another skill?" matters less. No save migration (D-0498).
