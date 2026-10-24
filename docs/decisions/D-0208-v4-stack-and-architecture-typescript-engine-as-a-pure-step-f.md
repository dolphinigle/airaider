---
id: D-0208
title: "v4 stack and architecture: TypeScript engine as a pure step function, a text CLI and a React GUI on it"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The v4 build starts (D-0198 → D-0202). D-0201 wants one engine and two UIs. The data to port (E-0007, E-0011, E-0012, E-0013, E-0016) is all JavaScript. Claude proposed the stack; the designer, 2026-10-24: "sounds good. Go."

## Decision

- **One npm package in `v4/`**, TypeScript (strict) on Node 22.
- **Engine** (`v4/src/engine/`): pure TypeScript, no Node, DOM or network APIs. State is plain JSON (the save), with a seeded RNG inside it, so a run replays exactly. The API is `step(state, command) → { state, events }` plus `choices(state)`: every legal command with its label and preview numbers. Both UIs render `choices` and send one back; neither holds a rule or a number.
- **Text UI** (`v4/src/cli/`): a Node CLI on the engine. One command per call against a save file (Claude's playtests), plus an interactive mode.
- **GUI** (`v4/src/web/`): React + Vite, running the engine in the browser. Darkest Dungeon-style fight screen: the placeholder sprites (D-0199) on a side-view line, animations driven only by the engine's events.
- **AI text** (step 4): outside the engine, through a small local Node server that holds the key; the engine has offline fallback text.
- **Tests:** Vitest on the engine.

## Consequences

- The ported experiment code keeps its shape; E-0012's ability schema is the starting point for the ability data.
- Godot (no shared engine with a text UI, and Claude can't run it), Python (re-port every data file) and Phaser alone (fights fine, menus painful) lost.
