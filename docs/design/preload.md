# Preload in v5: next week is prepared while this one is watched (D-0720, D-0721)

> How v5 fits the designer's preload rule (D-0720) onto the prototype. The real game is to be designed from scratch around the rule; this page is the prototype's fitting, not the model.

**The rule (D-0720, designer):** whatever is already decided is computed and written ahead of time, behind the scenes; a thing is shown only when it is complete; a number the player has seen never changes because a late AI answer arrived; a ticket's roll is prepared before the click.

## What the code did before (traced 2026-11-15)

- Next week's events, quest board, Inn ticket, Market and contracts were all made when the player LEFT THE REPORT (`startNextWeek`, `v5/src/engine/week/index.ts`), on the one shared random stream. Each quest's AI call fired at that moment, so the board opened on the engine's stand-in content and swapped when the answer landed.
- The quest call picks GAME FACTS from lists the engine deals: the battle twists (`mods`, which also reset foe counts and foe strength), the check skills, and for the Unknown family the weak / resist pair (`applyQuest`, `v5/src/engine/text/ai.ts`). The win ring simulates the real fight from those facts (`estimateQuest`), so the shown odds moved when the answer landed, and it could land any time up to the End week click, even after the squad was sent.
- The quest run is already played out in full on a hidden copy when the player ends the week (`foresee`, `v5/src/engine/quest/foresee.ts`); the watch replays it. Only a Retreat changes it.
- A recruit was created at the reveal click (`reveal` → `newMerc`, `v5/src/engine/roster/index.ts`), and its two AI calls (the recruit, then its abilities) were asked then; both pick game facts (which skills, the room's Style, the move, the mods, the Magic element).

## The fitting (Claude's, D-0721)

### 1. The next week is prepared at the End week click

- At departure the engine already plays the quest on a copy. It now carries that copy on through the week's resolution (`resolveWeek`) and the start of the next week (events, board, Inn ticket, Market, contracts), and keeps what the copy made as the **prepared week** in the real state (`s.prep`): hidden, with the week number it is for.
- A week with no squad sent prepares at the same click (there is no run; the copy resolves the week and prepares).
- The AI calls for the prepared content (each quest's card; the prepared recruits of part 3) are asked at once, in the real state's request list, and their answers land in the prepared content while the player watches the run, the reward and the report. They are not dropped when the week turns.
- Leaving the report ADOPTS the prepared week instead of making a new one. The real random stream does not draw for what was adopted.
- **When the prepared week is thrown away:** the player Retreated (the copy's week is not the week that happened). Then the next week is made at the report as before; this is the one case that can still wait on the AI. Reward-screen choices (hiring, keeping or passing a Stranger) do NOT throw it away: the board was scaled to the band without the new hire, which is a one-week lag and accepted.

### 2. Facts freeze when a thing is shown

- An AI answer may set game facts only on content the player has not been shown: a prepared quest, a prepared recruit. Once it is shown (the week adopted, the ticket revealed), a late answer writes names and text only; the engine's own picks stand as the facts.
- Leaving the report waits a short time (the End week spinner's pattern, a few seconds, one number) for the prepared quests' answers; after that the board opens with whatever has landed, facts frozen.
- So the board's odds, a check's skill and a recruit's skills never move in front of the player.

### 3. A ticket's recruit exists before the click

- When a recruit ticket comes into being (the Inn's weekly ticket, a quest's reward tickets, a Prestige prize, a Market ticket: every kind that reveals a unit), its recruit is rolled at once, hidden, and its AI calls are asked then. The reveal click shows a finished recruit.
- The Inn ticket of the prepared week and the reward tickets of the foreseen quest are made on the copy, so their recruits are prepared at the End week click and carried over by the ticket's identity; when the real week makes the same ticket it finds its recruit ready.
- A ticket made where nothing could prepare it (after a Retreat, or bought and opened at once) is rolled on the spot as before, with its facts frozen at the reveal (part 2).

### 4. What stays as it is

- What the AI may pick (twists, check skills, the Unknown pair; a recruit's skills, Style, move, mods, element) is unchanged; only WHEN it may land changes.
- No balance number moves. The dice order changes, so the reference run is re-based and a new game is needed (no save compatibility, D-0498).
- Both UIs: the text UI answers every AI call after each step already, so it adopts a fully written week; the web UI gains only the short wait at the report and loses the swap on the board.
- With the AI off, everything is the engine's stand-in content, prepared the same way.

## Found while tracing, to settle in the same build

- The engine only lets a check end the quest when the board squad passes it at least half the time; the AI's swap of that check's skill could break the promise. The swap now happens before the quest is shown, so the promise is re-checked on the prepared quest after the answer lands (a check that no longer holds stops being quest-ending).
- A recruit revealed on the Reward screen whose answer came late kept its stand-in text for good; with part 3 its answer has the whole run to arrive.

## Not in this build

- The twists the AI chooses between are not equal in threat (Swarm x1.18 foe strength, Single target x0.95): a balance point for the enemy redesign.
- Materials, forged relics and building themes keep their per-item calls at the moment the item is made.
