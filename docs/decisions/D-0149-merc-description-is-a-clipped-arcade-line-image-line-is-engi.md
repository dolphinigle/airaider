---
id: D-0149
title: "Merc description is a clipped arcade line; image line is engine facts plus AI details"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0251            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

The designer, 2026-10-24, opening trait design: "you probably want a one liner ai generated "descriptioN' of the merc or history or something ... these will likely be the things that are fed into the ai image generator generating their images". Claude showed three mercs in three voices: A a story sentence, B clipped arcade, C a quote in their own voice. The designer: "clipped arcade best. A too hard to read."

## Decision

**Description: one clipped arcade line**, three short fragments: who they were, one thing that happened, where they stand now. It matches the quest voice (D-0123).

```
👤 Brann Holt    Human (northerner) · ⚓ Sailor ★★ · 🍖 Fat · 🦁 Brave · 💰 Greedy
   Ex-sailor. Survived a shipwreck. Now hates boats.
👤 Sefa          Catfolk · 🗝 Thief ★★ · 🐁 Short · 🦅 Sharp-eyed · 🤫 Quiet · 😈 Cruel
   Market thief. Robbed the wrong man. Laying low.
👤 Ysolde Varn   Elf · 🔮 Wizard ★★★★ · 🦒 Tall · 👑 Proud · 🧘 Calm
   Tower wizard. Denied the title. Out to prove them wrong.
```

**Image line** (Claude's working design, shown to the designer without objection; stored for later image generation, v4 shows emoji): the engine writes the facts from the traits (race, human people, gender, body, marks, background clothing, weapon from the weapon skill); the AI adds only distinctive details (hair, a keepsake, wear). A Fat merc always reads fat, whatever the AI writes.

**Who writes it** (Claude): the recruit call that already names the merc and picks skills (D-0114) writes the name, the description and the image details, in one call. It is fed the traits and the ticket line the recruit came from (D-0132), so the line fits how the squad found them.

## Consequences

- design/mercs.md §Traits gains the description and image lines.
- Voice changes go back to the designer (they own tone).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
