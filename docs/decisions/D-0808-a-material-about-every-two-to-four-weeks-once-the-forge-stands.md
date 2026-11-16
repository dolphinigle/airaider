---
id: D-0808
title: A Material about every two to four weeks, once the Forge stands
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Materials were made a rare find on 2026-11-07 (D-0426: "RELICS and MATERIALS should be RARE drops and hence exciting") and came out at 2 to 3 per 100 weeks (`P.quest.unknownKinds.material` 2 against recruit 30 and captive 20). This morning the designer kept that ("Materials rare is correct.", D-0797). In the afternoon, with the Forge its own building (D-0802) and after asking whether the late game is about optimizing units ("so in mid game that should start coming into plays, e.g., relic finds become valuable"), the designer was shown the count: about 4 relics forged in a 120-week game against more than 50 relic slots. The designer, 2026-11-16, verbatim:

> material should be like, one every 2-4 weeks, not that rare. but should only start showing up once you build the Forge.

## Decision

1. **A Material turns up about once every two to four weeks** (designer). This replaces the rarity of D-0426 item 4 for Materials and D-0797's "Materials stay rare"; D-0797's guaranteed first Material stands.
2. **Only once the Forge is built** (designer): unchanged, `forgeOpen` already gates every Material drop.
3. **How (Claude's fitting, the balancer's number):** the existing kind weight is the lever: `P.quest.unknownKinds.material` 2 to 15 as the starting value (about a third of a Material a week from quests at today's drop counts), tuned until the bench reads **25 to 50 Materials per 100 weeks after the Forge stands**. No new drop rule. If the weight crowds recruits and captives out of the Unknown drops more than the bench's roster lines bear, the balancer says so before adding anything.

## Consequences

- Relics become a steady mid-game stream: the Forge can run most weeks, and the many relic slots (rooms, equipped, cells, buildings) fill over a game. The Forge's gold cost and a Forger's week become a real sink.
- A Material stops being a "rare find" moment: the reveal banner for it is dropped or toned to an ordinary find by whoever touches it next; high-star Materials stay the exciting ones.
- The dice order changes: the reference run is re-based.
- For the bench: Materials found per 100 weeks after the Forge, relics forged and placed, slots filled by week 60 / 120 / 240, recruits and captives per 100 weeks against before.
