---
id: E-0395
title: Quest presentation: places, backgrounds, battle effects and the quest board, proposed with mocks
date: 2026-11-23
status: done
type: playtest
question: How should everything about a quest be shown (the board, the places and their backgrounds, the walk, the fights' animations and effects, the return) so the run is fun to watch as a show and each merc visibly matters?
verdict: "Approved (D-1103 point 189): the goal first (a show, and every merc counts); 8 location archetypes × 22 enemy types each drawn (point 182); the route walked with set pieces; three tiers of beat from the sim's own facts with fast cut-ins; credit at three times, the recap once on the quest's reward screen (point 186); statuses with an injured idle (point 187); a full-screen boss intro with a splash (point 184); sound (point 185); auto or click-to-continue (point 182); the send-off and the homecoming. The full game is full screen (point 188). Next: the effects themselves and sound (E-0396)."
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (D-1103 point 181): "compacted. pls realign yourself. next: we are doing presentational. this includes design places, quest background, battle animations / particle effects, quest board, and everything related to quest. Pls start with goal: making it fun to watch because its visually entertaining and because you can feel the units mattering etc. Then, pls propose, with mocks, of what you propose ."

The rulings this proposal carries:
- Watch-only, and no new fight mechanics: presentation is enough (points 9, 12).
- The draw is that it looks cool (point 19). Trained and geared units pay off by looking cool (point 18).
- Effects, sound, corpses and boss auras (point 16); E-0389's decoration system.
- A quest shows its target power (point 24).
- Checks show the attribute against the difficulty, then the roll, animated on their obstacle (points 13-15).
- The approved flow (E-0394, points 175-179): stakes before each roll, loot popping from a fitting source, the boss guarding the hoard in the background.
- No images until the image set is settled together (points 157, 159).

## Setup

- **The research:** `research.md`, an Opus agent's games survey (about 25 games, sources tagged), covering four areas:
  - places and backgrounds;
  - making each unit matter;
  - the board, the send-off and the return;
  - juice for few-frame sprites.
  It builds on E-0385 (watching fights) and E-0389 (sprite decoration).
- **The real fights:** `fight.ts` dumps two real fights from the game's sim into `fight.json`, for the mock to replay event by event.
  - The quest: a medium Greenskins quest (weak to Fire, resist Frost), the fight slots from `fightSlots`, the foe lines from `dealLine`.
  - The squad: Melee with a Fire conversion, Ranged and Spirit, at their own level.
  - The rng seed (1) was picked from 24 for a presentable run: the boss falls last, a merc goes down, there are weak-spot hits and crits. Nothing in a fight is scripted.
- **The backgrounds:** `places.js` draws the 8 terrains in code as stand-ins for painted layers (an Opus agent). It takes the time of day, the weather and the foe type's camp dressing, in parallax layers.
- **The page:**
  - `build-assets.py` packs the game's own art into `assets.js`.
  - `page.src.html`, `main.js` and `plan.html` are the page's source.
  - `build-page.py` builds `page.html`. The builds and `shots/` are gitignored, except today's two screenshots.
- **Checked:** in headless Chrome at 1366 px and 400 px: every view, the whole run.

## Result

- **Artifact:** https://claude.ai/artifact/5tFEAZjrZxVT2zbYNTSH8M. It has six tabs: the goal, the board, the places, the run, coming home, and the proposal.
- **The goal, stated first:**
  - *A show:* every hit lands; many small beats and a few big ones; a place you can name from the picture; something moves every second or two.
  - *Every merc counts:* the pick is named when it pays; each merc has a look; credit shows on screen; growth shows.
- **The proposal** (tab 6, P1-P6):
  - **P1 Places:** 8 terrain kits (the engine's 8 place words), dressed by the foe type's camp props and graded by the light along the route.
  - **P2 The route:** walked, with a set piece at each stop by its kind.
  - **P3 The rhythm:** three tiers of beat, picked by a presentation rule from the sim's own facts (hit share, tags, kills). The tiers drive hit-stop, shake, zoom, words and the cut-in that holds before a big blow.
  - **P4 Credit:** at three times: the matchup banner and the ability names on use; the strip's ability bars and the live meter; the recap after each fight, with a column per role.
  - **P5 The board:** posters as windows onto their places, a briefing stage with Power against the target, and a send-off.
  - **P6 Coming home:** a card for each merc.
- **The two real fights carry the drama on their own** (seed 1, Lyse on her pool's Weaken from version 2):
  - Fight 1: Brann's Fire cleave kills the Ogre (15 WEAK) and cleaves the elite Shaman (22 WEAK). Lyse keeps the front foe weakened.
  - Fight 2: Gorruk's poison downs Brann at 6.1 s, and Mira lands the last blow at 15.4 s.
- **Checked in headless Chrome:**
  - every tab and the whole run play with no console errors and no sideways scroll, at 1366 px and 400 px;
  - the places draw at 1-3.4 ms a frame;
  - changing the time of day rebuilds the layer cache (50-100 ms), so the run sets the light once per walk.
- **Seen in the mock:**
  - four foes of one sheet crowd the line, because the placeholder Greenskins sheet has one figure;
  - the quarry reads as a brick wall at noon;
  - tiny DoT ticks add clutter;
  - the run takes about 1.5 minutes to watch at 1×.

- **Version 2**, on the designer's points 182-188:
  - Auto or click-to-continue: Click waits for Fight! and for each Claim (checked in headless Chrome: six gates, each held until clicked).
  - Faster cut-ins (0.72 s, a 0.48 s hold).
  - The matchup as data (faces, 🔥, WEAK), not a sentence.
  - WEAK and CRIT stamped as their own badges over the number.
  - A full-screen boss intro with its mods and their effects.
  - Synthesized stand-in sound.
  - The recap only on the quest's reward screen.
  - Status pills, and a weakened or poisoned foe kneeling in E-0393's injured frame; E-0393's Greenskins frames, battle cry included.
  - Places by location × enemy type in the proposal.

## Verdict

**The designer approved the presentation** (D-1103 point 189): "ok i think presentational can be done. im quite convinced now, so good job."

What it praised:
- the send-off ("adds a LOT to the soul of the game");
- the homecoming;
- the boss auras;
- the attack highlights.

What it changed:
- every location × enemy type is drawn;
- an auto mode and a click mode;
- faster highlights;
- no explaining sentences;
- clearer WEAK and CRIT;
- bosses get splash art and a full-screen intro;
- sound;
- the recap only at the quest's end;
- statuses with an injured idle;
- the full game is full screen.

The fight's effects themselves (slashes, casts, projectiles, the anchors they need) and sound are next: E-0396.
