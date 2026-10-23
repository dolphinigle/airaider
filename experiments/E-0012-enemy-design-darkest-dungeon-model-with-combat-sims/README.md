---
id: E-0012
title: Enemy design, Darkest Dungeon model, with combat sims
date: 2026-10-23
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What enemy system (designs, stars, mods, bosses, level math) makes fights hard but winnable, rewards team design and leveling, and never feels like bullshit, in the spirit of Darkest Dungeon?
verdict:
decisions: []
commit:
---

## Question

Step 3 of the plan to a playtest (NOW.md). The designer, 2026-10-23: "we want to be as close as possible to darkest dungeon enemies. Fights are hard but winnable and fun. Synergies etc. Nothing feels overly bullshit. Team design / merc leveling is rewarded. … design the enemy system AND also you can tweak balances here and there as needed (eg fixing buffs, removing/adding buffs/debuffs that works, tweaking stuffs that feels overpowered). … we are NOT building the prototype yet, we are still DESIGNING."

Designer's key points: (1) enemies have stars; (2) bosses: a super version of regulars, or something else?; (3) the math: enemy HP vs damage vs levels; (4) a fixed list of designs the AI skins, or not? (experiment); (5) higher-star enemies get mods, like Path of Exile monster mods; (6) player skills can become enemy kits (two-handed foes). Deliverable: an Artifact of suggestions.

What would change our minds: if the sim shows a design choice makes skill (smart vs naive play), team design or level barely matter, or produces spikes no play could answer, it goes.

**Focus (designer, 2026-10-23): "dont forget to FOCUS on the enemy DESIGN principles not specifically on what the enemies are."** The deliverable is the system: how a foe is built, scaled by level, starred, modded, made a boss, and how it behaves, plus the rules that keep fights fair. Concrete foes appear only as examples and sim test data, never as a bestiary. The designer added: "combat design principles in general": the Artifact also states the general combat principles (what makes a fight fair, hard and fun, how both sides' tools should relate), and merc-side tweaks follow from them.

## Plan (flexible: later steps depend on what the sims show)

1. **Goals and research.** Darkest Dungeon enemy design (roles, ranks, kits, stress attacks, numbers by level, bosses, enemy AI, what players call unfair); Path of Exile monster rarity and mods; elites and bosses elsewhere (Slay the Spire intents, Battle Brothers champions). Turn them into goals and measurable targets.
2. **Combat sim.** Mercs at any level from E-0011 `recruit.mjs` + E-0008 level ups + E-0010 skill levels; abilities from E-0007 `baseline.mjs` converted to structured effects; D-0041 combat (4 ranks, speed coins each round, cooldowns, statuses); foes fixed (no flips). Player proxies: naive (default attack), heuristic, and rollout (a skilled player).
3. **Enemy system v1.** The math (foe HP and damage by level), foe designs from player skills, families with twists, stars and mods, bosses. Data, not prose, so the sim runs it.
4. **Experiments, loop until clean.** Batteries over levels, squads, stars, mods, bosses. Fun proxies: win rate on-level, fight length, attrition across a quest, close wins, smart−naive gap (decisions matter), good−random squad gap (team design matters), on-level vs under-level gap (leveling matters). Bullshit detectors: one-round spikes from healthy, stun locks, unwinnable fights, round-1 snowballs, slogs. Find what's wrong, fix (enemy side or merc side), rerun.
5. **Skin lab.** Fixed designs that the AI skins vs AI-composed foes from parts (cross-check E-0003: AI-made mechanics failed).
6. **Artifact of suggestions**, then proposed decisions for the designer.

## Setup

## Result

## Verdict

## Next
