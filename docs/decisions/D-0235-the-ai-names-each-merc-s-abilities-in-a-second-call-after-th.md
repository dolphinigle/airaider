---
id: D-0235
title: The AI names each merc's abilities in a second call after the recruit call; two calls at most a recruit
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0279           # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The recruit call (D-0114, D-0149) names the merc, writes its card and image line, picks its skills and gives each skill the merc's own word; abilities kept their base names (D-0025 was proposed, D-0120 left for later). The designer, 2026-10-25: "yea name the skills too. btw all these ai calls should be ONE call not multiple calls … multipel call is just too slow · two calls is fine, anything more is not" · and: "for the merc backstory / naming / etc, pls add random words too to make them more varied".

## Decision

- **Every merc's abilities get the merc's own names**, 1 to 3 words over the plain base name, in its voice (weapon, school, old trade), still hinting at what the move does. The base name stays visible beside it (tooltip, details panel, text UI); numbers, ranks and mods stay the engine's.
- **Two AI calls at most for a recruit**: the recruit call, then one abilities call once the skills are final (the AI picks skills in the first call, so the abilities exist only after it). It names every ability the merc has or may learn (its starting skills and the Lv 3 offer).
- **More dealt words for recruits:** a habit word for the description's last fragment and a name length (1–3 syllables), beside the dealt initial, deed word and keepsake.

Working (Claude): a name that fails the engine's check (letters only, distinct, not the base name again) keeps the base name.

## Consequences

- design/ai.md lists the abilities call; design/mercs.md's ability line cites it.
