---
id: E-0394
title: Quest flow mock: checks, loot, fights and the ending (guarded hoard or treasure room)
date: 2026-11-23
status: done
type: playtest
question: How should a quest run look from setting out to the result, with its checks (pass and fail), its fights' drops and its end (the boss guarding the hoard, or a treasure room of its own)?
verdict: "Approved by the designer (D-1103 point 179): a watched run with each check's stake shown before its roll, loot popping on the stage from a source that fits its kind before it flies into the bag, and the boss guarding the reward in the background, which comes forward once the guard falls; no treasure room"
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (D-1103 point 175): "next lets do skill checks in the foreground?" / "you should start by mocking what you think it should look like." / "mock the entire quest flow actually, icnluding: skill check, when fails, when succeed and loot is given, when winning a fight and loot appears, and whether final fight should just be loot or loot another room" / "eg should enemies "guard" a loot like in darkest dungeon" / "or should it be separate "room"."

## Setup

- `page.src.html` is a step-through mock of one medium quest (Lv 11, Greenskins): a fight, a reward check, a hazard, the boss, and the end.
  - Three toggles flip the reward check (pass or fail), the hazard (pass or fail) and the ending (the boss guards the hoard, or a treasure room).
  - The rules are the game's (R101, D-0730): watch-only, the engine's checker, gold-only fight drops, the 15% patch-up, a hazard's 15% HP.
  - The odds are the game's formula: Roguery 12 gives 76%, Lore 8 gives 52% against Lv 11.
  - The loot, the gold and the fights are examples. The fights are a quick stand-in for E-0389's presentation.
- `build-assets.py` packs the game's own art at half size into `assets.js`:
  - three merc sprite sets (Northerner sword and shield, Catkin Roguery, Elf bow) and their faces;
  - E-0388's Greenskins sheet;
  - the ground, the chest, chest-open and trap props, and skill and goods icons.
- `prompts.ts` renders the game's two real run prompts (v5/src/ai/prompts/run.ts) for this quest, the after call at each lock and trap outcome, into `prompts.json`. The request is built by hand in the engine's shapes; the three mercs' persona, speech and voice samples are stand-ins. The page shows both calls, with the shared examples and the voice samples marked (the designer: "pls put the "sample" you give to the ai with the lines in the artifact too, i wanna see if you give good samples or not").
- `build-page.py` builds `page.html`. Both builds are gitignored.
- Artifact: https://claude.ai/artifact/CVL9wYfSEs6jniZ5W3NH2E
- Checked once in headless Chrome. All 12 beats ran in both endings with no console errors and no sideways scroll at 400 px; the screenshots are in `shots/` (gitignored).

## Result

Claude's picks, on the page:
1. The boss guards the hoard (Darkest Dungeon's guarded loot). The chest is on screen through the whole boss fight and opens in the same room. A treasure room adds a walk and a scene with nothing to decide (the run is watched). **The designer took it (D-1103 points 176-177).** The hoard stands in the background, Darkest Dungeon style, between the two lines, and the treasure room is gone. Each piece shows at a source that fits its kind, from the checks' prize → place table: the toll chest for gold and goods, and a prisoner in shadow for the Unknown recruit. Loot now pops out of its source onto the stage, big, glowing and sparkling with its name. It holds there to be read, then flies into the bag, which bumps as it lands. This replaces the cards under the stage. Once the boss fight is won, the fallen fade out and the hoard comes from the background into the foreground in their place before it opens (point 178).
2. Every check shows its stake before the roll: the prize (on the route and over the chest), or a hazard's HP cost.
3. The checker steps forward, with their face, skill and odds bar.
4. A failed reward check loses only its prize. The prize is struck out in the bag and on the result.
5. Fights drop gold as coins from the fallen.
6. One text-UI log line a beat.
7. Only mercs speak (foes have no bubbles in the game). The bubbles are Claude's stand-ins for the AI's lines, kept to the prompt's rules (3-8 words, in each merc's voice); each beat names its prompt slot.

Seen in passing: the Greenskins corpse frame (E-0388's narrow corpse) reads as a slumped orc, not a dead one: the designer's point 174 complaint, which E-0393's third layout addresses.

## Verdict

The designer approved the fourth version: "ok looks good. save and record. whats next?" (D-1103 point 179). Still open: a lost prize on the result card, the roll's needle, the run prompts' shared samples (Claude's read: they teach the format but little voice, and the after call's locked-chest example invites copying).
