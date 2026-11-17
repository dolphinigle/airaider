---
id: D-0953
title: Currency grows the mercs you choose from a limited supply; using it is a gamble that must not brick a merc; many kinds, from common to insanely rare
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0952 set the currency items' three goals. I proposed more: grow the mercs you love (D-0468); currency finishes a recruit rather than replacing one; using one is a gamble; every item is a choice of who gets it; one clear effect per item. I also asked whether "LOTS of them" meant many kinds. The designer, 2026-11-17, verbatim:

> (1) this is good but it should remain LIMITED choice. like in fire emblem herose you can do this with limited currency so you ahve to CHOOSE. you can't just grow EVERYONE. (2) finishes a recruit part remove, not key goal. (3) using one is a gamble is good, like in apth of exile. need to figure out properly how though, "bricking" a merc will feeel bad. either make it relic only, or make it usable on tickets only (will have to rework how tickets are rerolled, right now ticket results are pre-rolled, with this its not possible anymore). (4) probably path of exile style of some are rarer, some are common. for example, i can make the "upgrade a skill to 2*" relatively common but "upgrade to 4*" insanely rare. - lots of item is correct, for example, we can "multiply" currency types by having eg one currency per skill that does something (give exp, the upgrade thing is per skill, etc).

Then, verbatim:

> but yea principles first. its a late game chase, so variety is excellent.

## Decision

Added to D-0952's goals:

4. **Grow the mercs you choose, from a limited supply.** As in Fire Emblem Heroes, the currency is limited, so the player has to choose who grows. It never grows everyone.
5. **Using one is a gamble, as in Path of Exile, but it must never brick a merc.** How is open. The designer named two ways: the gamble lives on relics only, or currency is used on tickets only. Tickets only would mean reworking the ticket's result, which today is rolled ahead.
6. **Some kinds are common and some are rare, as in Path of Exile.** For example, "raise a skill to 2★" is fairly common and "raise a skill to 4★" is insanely rare.
7. **Many kinds of item; variety is excellent, because this is a late-game chase.** "Lots of them" means many kinds. Kinds can be multiplied, for example one currency per skill (one that gives that skill XP, one that raises that skill's star, and so on).

Dropped: "currency finishes a recruit rather than replacing one" is not a key goal.

## Consequences

- [docs/design/currency.md](../design/currency.md) carries the seven goals.
- The next step is to settle how the gamble works without bricking a merc.
