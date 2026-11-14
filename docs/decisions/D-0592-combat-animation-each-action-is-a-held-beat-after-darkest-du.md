---
id: D-0592
title: Combat animation: each action is a held beat, after Darkest Dungeon
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A fight plays on the quest stage in real time at 1x (D-0556 item 8): every unit acts on its own timer, about 2.5 actions a second with three mercs and three foes. An attack shows the attack pose for 260 ms, a lunge out and back in 320 ms, and the target's hurt pose for 260 ms; actions overlap. The designer, 2026-11-14, playtest feedback, verbatim:

> combat animation still not great. pls see darkest dungeon. for example, when attacking, i think you want to hold on the attacking pose longer, etc? i understand sound work isnt in v5 though so in practice itll be more impactful using that.

What Darkest Dungeon does (the reference): it has no attack animation, only key poses. An action is one beat: the attacker and the target snap to an attack pose and a recoil pose and HOLD them for about a second while they drift slowly (the attacker forward, the target back); the camera pushes in on the pair, the background darkens and the others fall back; the hit lands at the start of the hold with a flash, a shake and the number; then everything snaps back. One action at a time, so every hit is read.

## Decision

(designer) **The fight animation follows Darkest Dungeon: poses are held longer, each hit has weight.**

The details are Claude's (UI build); the designer may overrule any of them:

- **Each action is a beat and the fight clock waits for it.** While a beat plays, the fight's clock and every attack bar stand still, so actions play one after another and never overlap. Fight time (the sim, the clock's 30 s, Retreat's second) is unchanged; only the watching time grows. This replaces "fight time is real time at 1x" (D-0556 item 8).
- **A beat:** a short wind-up (the wind-up frame, a small lean back); the strike (Melee and foes dash to reach in under 100 ms; Ranged and Spirit loose a fast bolt; Magic casts its wave); the hit lands; then the HOLD: the attacker keeps the blow frame at reach and drifts forward a few pixels, the target keeps the hurt frame, knocked back and drifting; then both return.
- **During the hold:** the pair stays lit, the other units and the ground dim, the stage pushes in a little toward the pair; a white flash on the target and the number at the start of the hold; a stage shake on a heavy hit.
- **Hold length by the hit's weight** (at 1x; shorter at 2x and 4x as the other motions are): a sliver, thorns or a splash alone about 120 ms; a normal hit about 320 ms; a crit, a hit of a quarter of the target's HP or more, or a kill about 600 ms, with the stronger push-in and the shake. A kill falls at the end of its hold. A dodge: a short hold, the target steps back. A heal or a ward: a short hold with the glow, no dim.
- The numbers are constants at the top of `Run.tsx` so play can tune them. Skip and Pause work as now. Reduced motion: no push-in, no shake, the holds stay.
- Sound stays what v5 has (the hit, crit and death cues land at the start of the hold).

## Consequences

- A fight takes longer to watch at 1x (about 30 actions a fight; the build measures before and after; the target is at most about +60%, else the normal hold shortens). 2x, 4x and Skip are the player's levers.
- UI-only: typecheck, the stage scripts, no golden, no bench.
