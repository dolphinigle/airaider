---
id: D-0292
title: v5 Prestige: maintained research points unlock buildings, as in Song of Syx
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0026, E-0027, E-0028]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-30), on what unlocks new buildings: "i think we want a PRESTIGE. its basically \"research points\" like in songs of styx. its the secondary aim of the game. You can use prestige to unlock more \"resarch options\" such as unlocking buildings to buy. the system is like Songs of Syx, where prestige is accumulative instead of like \"points\" you earn. for example, say a research option costs 10, 20, and 30 prestige. then you have to MAINTAIN 60 prestige to buy all three. penalty if your prestige drops below the amount you \"spent\"." And on relics: "yes game should NOT reward micro mgm."

v4 also had a Prestige: a tier ladder bought with gold (archive/v4/design/base.md). This is a different system that keeps the name.

## Decision

- **Prestige is the key driver of the game** (designer, 2026-10-30, replacing "secondary aim"); **early on, it is unit levels.** The two feed each other: Prestige unlocks more things, more things are needed to level, higher levels take on harder quests, and those can raise Prestige further.
- **The research tree is where the player chooses how to grow**: the Kitchen first, or the Gardens.
- **Seeing Prestige grow is part of the itch**, as in Song of Syx's balancing. It works like Song of Syx's knowledge: **a level the base holds, not points spent.**
- **Research options unlock with Prestige**, such as new buildings to buy. Each option has a Prestige cost, and the costs add up: options of 10, 20 and 30 need 60 Prestige held to keep all three.
- **Prestige comes from certain building types**, their upgrades, and the relics placed in them (designer, 2026-10-30: "it should comes from certain building types and its upgrades/relics inside it i think"). **Many small sources** (Claude, from E-0027 and E-0028): every upgrade and every relic placed, rooms included, adds a little, so Prestige rises every few weeks instead of in rare lumps, and reaching the next research is a steady goal.
- **Falling below what has been spent costs efficiency, as in Song of Syx** (designer, 2026-10-30: "loss of efficacy is great"). The game remembers the order research was bought; **the research bought last loses efficiency in proportion to the missing Prestige** (designer, 2026-10-30, replacing 20% a week), for everything it unlocked: 6 short on a 30-Prestige option leaves it at 80%. A shortfall bigger than that option's cost takes it to 0% and the rest falls on the one bought before it (Claude's reading).
- **Research can be unlearned**: everything it unlocked drops to 0% efficiency at once.
- **The game does not reward micromanagement** (designer, 2026-10-30). Relics move freely between rooms, as in RimWorld, and nothing pays the player for rotating them. Before a move, the game shows which research would lose efficiency (E-0027).

## Consequences

- New buildings come from research, and their upgrade trees (D-0291) build them out.
- Prestige is a level the base holds, so its sources should be things the base keeps, and keeping it is upkeep, like Comfort.
- findings.md (E-0013): an exponential cost ladder against income that grows slowly leaves the top unreachable; research costs must grow no faster than the base's Prestige can.
- A relic has three uses: sold for gold, placed in a room for Comfort, or placed in a Prestige building.
- A guard so Prestige buildings never lose Prestige to a shortfall was considered and **dropped** (designer, 2026-10-30: "kinda useless"). The designer rejected an instant shut-off of the newest research. Song of Syx (songsofsyx.wiki.gg/wiki/Technology, read 2026-10-30): knowledge is held by workers who maintain it; when that work stops, "the point is eventually lost, and anything depending on the tech that point was spent on will lose most of its efficiency" until it is restored. A tech can also be unlearned for a refund, part at once and part over time.
