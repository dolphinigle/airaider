---
id: D-0407
title: Gold avenues: quests, requests and craft are chosen by speccing (building upgrades costing Prestige and mostly gold); specialist and generalist must both work
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0409            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0027, E-0028, E-0044]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0391/D-0392 set the gold paths (quests first, then requests, home production, crafting). The playtest problem is little gameplay between weeks (D-0390). D-0393/BT-008: gold needs wanted sinks.

## Designer ruling (2026-11-06), verbatim

> ok here's my crafting take: the game should open up avenues for making gold and balancer should take this into account: either "spec" into quest, requests, or craft. both speccing to one and ignoring the rest and speccing a little into evertyhing should work. speccing costs both prestige but mostly gold -- we want to make gold feels valuable by having clear sinks. you can tough the fight being unreadable. its fine, we are still in v5 prototype its still a prototype. [...] btw when i say "spec into" it means as usual buy upgrades / building upgrades.

## Decision (accepted)

1. **Three gold avenues:** Quest (War Room, Inn and the squad), Requests (the Contracts Office), Craft (the Artisans' Hall, D-0408). Home production feeds needs and Supply orders.
2. **Spec = buy upgrades and building upgrades.** The balancer must make **both** choices work: specialising in one avenue and ignoring the rest, and speccing a little into everything.
3. **Spec costs Prestige and mostly gold.** Upgrades keep their Prestige cost (builds stay Prestige-free, D-0307), but a spec node's cost is weighted toward gold, with a small goods share. Gold should feel valuable through clear sinks: upgrade tiers, repeatable upgrades (BT-008), Materials and the Market.
4. **Fights being unreadable (BT-004) is left alone** in the prototype (designer: "you can tough the fight being unreadable. its fine"; read as "leave it").

## Consequences

New balancer item BT-009 (gold avenues) in docs/balancer-todo.md; BT-004 marked left alone. Balance target: a bench profile that specs all-in quest, all-in requests, all-in craft, and a spread profile should all pass the balance.md lines, with gold spent mostly on spec nodes. Numbers are the balancer's.
