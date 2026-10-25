---
id: D-0264
title: "Level ups are mandatory and free; the Training Hall's share of spending moves onto every other price"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0133]      # partial: the Training Hall's price; every other price × 1.6
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A level up costs 0.10 P(new level) at the Training Hall (D-0133) and is optional. The board's quest levels follow the roster's levels (D-0131 → D-0173), so a player can hold a merc back to keep quests easy. The designer, 2026-10-26: "patching an exploit: level up should be mandatory. so it no longer costs gold. the gold should be distributed everywhere -- mandatory means you cannto end the week without level upping. the exploit is i can keep a merc low level to keep quests easy."

## Decision

Everything in D-0133 stands except:

- **A level up is free and mandatory: the week can't end while a living merc has a level up banked.** It still happens at the Training Hall in the shop phase, with its stat and skill picks (D-0252, D-0253).
- **The gold moves onto every other price.** Measured (Claude, 6 auto campaigns × 30 weeks): level ups were 39% of all gold spent. Working: every other gold price (Infirmary, Tavern, hires, Forge, hones, the Merchant, building levels, the Legendary tiers) × 1.6 ≈ 1 ÷ (1 − 0.39).

## Consequences

- No more holding a merc back; recruits with banked XP (D-0263) level at once.
- The Training Hall becomes a free stop; End week waits until it is done (text UI: no End week choice while one is owed; GUI: the to-do line says so).
- After the change, the same auto campaigns spend 60% on the Infirmary and Tavern; the ×1.6 is a first cut for play to tune.
