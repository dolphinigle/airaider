---
id: D-1116
title: The quest player built: Run.tsx rebuilt full screen on the stage, the sim's events translated into stage beats and DOM overlays from the engine's facts only
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: claude        # implementation of the approved presentation (D-1103 points 175-292; presentation-plan.md "The build" item 3, the parts of item 4 the stage left out); the choices below are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0394, E-0395, E-0399, E-0405]
sources: []
---

## Context

presentation-plan.md "Who builds what", the quest player's row: the Run screen rebuilt full screen like Darkest Dungeon (quest screen only in v5, points 288-289) on the stage (D-1115), driven by the sim's events and the engine's new fields (D-1114). The stage draws the room, the walk, the units, the effects, HP bars with status pills, speech bubbles and hit numbers with their tags; it left to the quest player the odds bar and needle, the cut-ins, the boss's full-screen intro, the hoard's opening and loot flying to the bag (D-1115 "Not here"). The homecoming, the board, the send-off and the reward recap are another agent's.

## Decision

**A translator, pure and tested.** `v5/src/web/quest/beats.ts` turns one node's events (with the state before and after, and the fight's line as dealt) into a list of items: the stage's `StageBeat`s and the player's own `UiStep`s (the path bar's stop, a log line, the check panel, the boss intro, a click gate, loot, a lost prize, a pop over a unit, a cut-in, a sound, the end). A `StageMemo` carries what the stage shows from node to node (the room, the hoard, the downed mercs, a squad buff's look, the foes on stage). Every fact comes from the engine: rooms and curios from `Quest.place` and each node's `room` and `curio`, hits and outcomes from `FightHit` and its tags, statuses from the ability's rule (`ruleOf`) and the `DoT` tag, the check's odds from the event and the level from `effLevel`, a hazard's effect from the run's HP before and after. The test (`test/quest-player.test.ts`) plays six real runs through the engine and checks the plan against the events.

**The three tiers** come from E-0395's approved rule, on the hit's own facts: big for a kill of the fight's last foe or of an elite or the boss, a hit of 30% of max HP or more, or a crit on a weakness; medium for a crit, a weakness, any kill, a hit of 15% or more, a boss's blow or a rule firing; small otherwise. Big plays the stage's big tier (hold, push-in, slow motion on a kill) after a DOM cut-in of 0.72 s (the merc's splash, its move's name; in 12%, held to 83%, out), at most one every 2.5 s of fight time and only for mercs. Medium's word: the outcome badge (CRIT, WEAK, RESISTS, BLOCKED) the stage stamps, or a rule's word (Ward, Cleave, Broken skin!, Counter, Executioner, Countered, Marked) popped over the target on the hit's cue. Every action shows its ability's name on use (foes by their generic names, point 165).

**Statuses** (point 187): an attack applies the stage's `dot` (the hit's `DoT` tag), `weaken` (Weaken abilities, the Weakening mod), `mark` or `stun` (a knock-back, the Stunning mod). The translator holds each on the fight clock (a DoT for `P.foes.dotSeconds`, Weak and Mark for the user's cooldown, a stun until the bar's new time) and clears it then, or at the fight's end. A Strengthen passed or a Weaken failed (`Run.buff`) shows as the squad's `str` aura or Weak tint until the next fight ends.

**The flow of a node.**
- The first node cuts to its room and the squad walks in; each later node in a new room walks there (off the right, in from the left, D-1115), the hour moving half an hour a node (point 289's gentle shift). Downed mercs stand again at 1 HP as the next node starts.
- A fight: the hoard behind the boss (the boss fight), the foes walking in, their battle cry (`cry-man` for peoples, `cry-monster` otherwise), the boss's full-screen intro, the before lines, then the click before the fight unless Auto, then every action as one beat, coins from the fallen into the bag on a win (gold only, point 154), the patch-up heals. No result card (point 186).
- A check: the curio with its gold aura, the before lines, the check panel (the checker's face, the skill, "Lv x against a Lv y quest", the odds bar, the stake), 0.9 s to read the stake, then the work beat; the needle sweeps on `check-roll` and lands in the pass or fail zone (its place hashed from the quest and node, display only); the result on `check-result`. The impact by the skill worked (rock, anvil, steam, paper, wood; a person none); a fail floats "it holds" ("not today" for a person). A won prize pops from the curio into the bag after a claim click unless Auto; a lost one is struck out in the bag and on the path bar.
- The treasure: the fallen fade (0.7 s), the hoard comes forward (1.2 s) and, after a claim click unless Auto, opens; its gold and pieces pop from it into the bag.
- Claude's: **the hoard is a curio of the LOCATION** that holds gold or a lootbox, one that fits the boss room first, picked by the quest's id; the LOCATIONs have no hoard picture of their own.

**The screen** (`v5/src/web/screens/Run.tsx`, `run.css`): a fixed layer over the whole window (above the top bar), the canvas filling it (the stage letterboxes its 1824 x 1024 art), the HUD over the top (title and place, the path bar with the prize over its stop, the mods, the rest-of-quest Ring, speed tabs, Auto, Pause, Skip, the graphics setting, the log) and the bottom (the squad strip: face, HP read from the stage's bars four times a second, the live meter of damage dealt, kills; the bag "Gained so far"). Overlays sit on `stage.screenPos` and the new `stage.curioPos()`. Loot shows as E-0394's mock: each piece pops from its source with its rarity's glow and name, holds about a second, flies into the bag, the bag bumps, a chime by rarity (`loot-common` to `loot-legendary` by the rarity word, coins by the pile). Kills fly as a skull from the fallen to the killer's card. Speed 2× by default and remembered (Prefs); Auto on by default and remembered (Prefs `auto`); the graphics setting remembered per browser. Pause holds the stage, the play clock and the overlay animations. Skip (D-1101 point 2 kept) calls `stage.skip()`, ends every wait and plays no further node: the run is played out at once and the screen goes to the reward.

**The stage's small additions** (`v5/src/web/stage`, README updated): the `hit` and `kill` cues carry the attacker (`actor`) and the caller's `key`; `status` with `dead: false` stands a unit again; `remove` takes `fade` (ms); a `curio` beat naming the curio already on stage moves it (`x`, `scale`, `move` ms) and opens it with `state: 'open'`; `curioPos()`; the telegraph never runs under 90 ms of real time whatever the speed (point 254); a hit's tag is stamped (it lands 1.9× and slams down to size in 0.14 s).

**Sound.** The stage's named cues go through `v5/src/web/quest/sound.ts`: `setStagePlayer(fn)` plugs in the player of the picked takes (the sound agent's), and until then the one-shots map onto the GUI's synthesized effects (`sfx`), so the run keeps its sound. Loops and footsteps wait for the real player. Wiring the takes needs the picked folder served (a `v5/public` link like `loc`) and sounds.json in the GUI's reach, more than a thin hook, so it is left to the sound agent.

## Consequences

- The text UI is unchanged (the engine is untouched); the GUI's log drawer shows the same lines (node headers left out, as before). The golden file is untouched (UI only).
- The old run's GUI scripts that read its fight clock and result card (`test/gui/stage.mjs`, parts of `art.mjs`, `art-v2.mjs`, `week.mjs`) are stale; `test/gui/quest-player.mjs` (with `quest-player-save.ts`) is the new check. `mods.mjs`'s "Gained so far" check keeps its test ids. The old stage's rules in `styles.css` (`.qstage`) are dead and can go.
- Left for later: the homecoming (another agent); boss splash art (the intro shows the type sheet's idle frame until it lands); a poisoned foe's kneel (the stage kneels a weakened one only); a foe's Poisonous DoT reads "Bleeding" on its pill (the stage names a DoT by the hit's element, and a foe's hit is untyped, so Physical); the sound takes; per-merc battle cries before a fight (the foes' cry plays).
- Measured (`test/gui/quest-player.mjs`, headless Chromium with a software canvas, 1600 x 900, Medium, seed 7's medium quest won to the hoard, AI off): every check ok, no console errors; the stage's own step and draw 4.4 ms a frame on average, 14.6 ms in the worst second, about 45 fps over 12 sampled seconds of walk, check and fights.
