---
id: D-0183
title: "Token rules: spent on use or at turn start, cap 3, copies add uses, untouched tokens expire after 3 turns"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0182 spends tokens one copy per trigger. Claude checked Darkest Dungeon 2 (copies spent on use, unused ones expire after 3 turns, caps 1-3) and Slay the Spire (Weak and Vulnerable are turn durations) and proposed a combination (E-0017). The designer, 2026-10-24: "ok combination sounds perfect actually. yea spend on action better. but say i got a weak. if the weak isnt touched (meaning it doesnt get increased by the enemy fruthers) and never got removed for 3 turns then it expire. if after 2 turns the enemy give me another weak then it should stack and the expiration is postpoend. the tokens likely similar to dd2 has a count cap of 3 by default. yes copies add usse not strengths." · "fights can last longer esp. for boss fights".

## Decision

- **Two ways to spend a copy:**
  - **on use:** the attacker's tokens when it attacks (Strength, Weak, Blessed, Blinded, Keen), the defender's when it is attacked (Block, Vulnerable, Dodge, Riposte). Bad tokens too: a Weak always cuts a real attack;
  - **at the holder's turn start:** Stun, Haste, Slow, Guarded, Marked, Taunt ("Guarded 2" protects for 2 turns).
- **Copies add uses, never strength.**
- **Cap: 3 copies by default.** Stun caps at 1.
- **Expiry:** a token that is not added to for 3 of its holder's turns expires. A new copy restarts the 3 turns. Fights, boss fights most, can run long enough for this to matter.
- Working (Claude): spending a copy doesn't restart the 3 turns; the whole token expires at once; all tokens also clear at fight end.

## Consequences

- design/statuses.md holds the token list.
