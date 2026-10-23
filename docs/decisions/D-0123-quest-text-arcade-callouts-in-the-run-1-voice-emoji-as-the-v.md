---
id: D-0123
title: "Quest text: arcade callouts in the run-1 voice, emoji as the v4 images"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013, E-0001]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0006 set the tone (dark fantasy world, light and fast), and D-0122 asked for light, action-focused quest text. In E-0013 Claude showed three voices on one quest: tavern posting, arcade callouts, and grim one-liners. The designer: "your tone is incorrect by far … arcade callouts is closest … A and C are terrible", pointing back to E-0001 run 1 ("Suddenly a bear appears!"). Two rounds of samples settled it: "yup those are excellent."

## Decision

**The voice is E-0001 run 1, as arcade callouts.** In the designer's words, the in-quest lines read like "A bear appears! (combat begins)" and "You need to cross a broken bridge! <engineering check>"; in the full game, images carry the scene.
- **Card hook:** the situation, then a short order with "!" ("The chapel bells ring every night. Make them stop!").
- **Node lines:** one line per moment, saying what is there. Use "!" only when something jumps out ("Skeletons rise from the water!"); everything else is a plain sentence ("A locked chest sits behind the altar.").
- **Results:** a plain sentence of what the merc did ("Brann swims across and ties off a rope.").
- **The engine prints every tag and number** (combat begins, the check, gold, HP).
- Rejected: blunt prose, grim narrator lines, and overused "!" ("you used ! too much?").

**v4 images are emoji** (designer: "yup good"):
- The engine has a fixed icon for each node type (⚔ fight, 🏰 room or boss, ❓ hidden), each check skill (🏊 Athletics, 🔓 Thievery…), each foe family (💀 Undead…) and each effect (💰 ❤ 😰).
- The AI picks one scene emoji per line.
- The AI still writes a one-line image prompt per quest. It is stored for later image generation and not shown in v4.

## Consequences

- The writer prompt carries these rules and the approved sample (E-0013). Tone changes go back to the designer (they own the feel).
- Text UI parity holds: emoji render in the terminal and on the web.
