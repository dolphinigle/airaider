# Preload in v5: next week is prepared while this one is watched (D-0720, D-0721)

> How v5 fits the designer's preload rule (D-0720) onto the prototype. The real game is to be designed from scratch around the rule; this page is the prototype's fitting, not the model.

**The rule (D-0720, designer):** whatever is already decided is computed and written ahead of time, behind the scenes; a thing is shown only when it is complete; a number the player has seen never changes because a late AI answer arrived; a ticket's roll is prepared before the click.

## What the code did before (traced 2026-11-15)

- Next week's events, quest board, Inn ticket, Market and contracts were all made when the player LEFT THE REPORT (`startNextWeek`, `v5/src/engine/week/index.ts`), on the one shared random stream. Each quest's AI call fired at that moment, so the board opened on the engine's stand-in content and swapped when the answer landed.
- The quest call picks GAME FACTS from lists the engine deals: the battle twists (`mods`, which also reset foe counts and foe strength), the check skills, and for the Unknown enemy type the weak / resist pair (`applyQuest`, `v5/src/engine/text/ai.ts`). The win ring simulates the real fight from those facts (`estimateQuest`), so the shown odds moved when the answer landed, and it could land any time up to the End week click, even after the squad was sent.
- The quest run is already played out in full on a hidden copy when the player ends the week (`foresee`, `v5/src/engine/quest/foresee.ts`); the watch replays it. Only a Retreat changes it.
- A recruit was created at the reveal click (`reveal` → `newMerc`, `v5/src/engine/roster/index.ts`), and its two AI calls (the recruit, then its abilities) were asked then; both pick game facts (which skills, the room's Style, the move, the mods, the Magic element).

## The fitting (Claude's, D-0721)

### 1. The next week is prepared at the End week click

**Built** (2026-11-15; `v5/src/engine/week/prep.ts`, `week/index.ts` endWeek, settle, startNextWeek; D-0722). `s.prep` holds the week it is for, the copy's key, its id counter, and what step 8 made: the events, the board, the Market, the Contracts board, the Unknowns it gave (the Inn's, an event's) with their hidden recruits, an event's goods, the tally and the start's events (replayed on adopting). The real id counter jumps past the prepared ids once the real week resolves. **Thrown away** only when the real week does not resolve to the copy's key (the rng stream, the id counter, gold, stock, Prestige held, each unit's level, XP, HP, Morale and injuries, the Unknowns); with no Retreat (D-0730) nothing in play should move it. Step 8 draws from the week's own random stream (seeded by the seed and the week), so a prepared week and one made at the report draw alike and the main stream never draws for it (D-0722). The prepared content names no unit (board, Market, Contracts offers and events keep no unit id), so a hire or a pass on the Reward screen cannot leave it pointing at nobody.

- At departure the engine already plays the quest on a copy. It now carries that copy on through the week's resolution (`resolveWeek`) and the start of the next week (events, board, Inn ticket, Market, contracts), and keeps what the copy made as the **prepared week** in the real state (`s.prep`): hidden, with the week number it is for.
- A week with no squad sent prepares at the same click (there is no run; the copy resolves the week and prepares).
- The AI calls for the prepared content (each quest's card; the prepared recruits of part 3) are asked at once, in the real state's request list, and their answers land in the prepared content while the player watches the run, the reward and the report. They are not dropped when the week turns.
- Leaving the report ADOPTS the prepared week instead of making a new one. The real random stream does not draw for what was adopted.
- **When the prepared week is thrown away:** only if the real week does not resolve to the copy's key (D-0730 removed Retreat, the one thing in play that broke it; the key stays as a safety net). Then the next week is made at the report as before. Reward-screen choices (hiring, keeping or passing a Stranger) do NOT throw it away: the board was scaled to the band without the new hire, which is a one-week lag and accepted.

### 2. Facts freeze when a thing is shown

**Built** (`v5/src/engine/text/ai.ts` applyQuest, applyRecruit, applyAbilities; the GUI's wait `PREP_WAIT_MS` 6 s in `v5/src/web/App.tsx`, a spinner on the report's Next week). Shown means: a quest on the board (week 1's too: it is shown from the start, so its call writes text only, a change from before), a recruit revealed (met, hired, kept). A met Stranger no longer takes picks. A reply for a hidden recruit or a prepared quest prints no "✍" line until the thing is shown. The 50% rule is re-checked on a prepared quest from the deal's `gate` (the dealt skills the board squad passed at least 50% when the board was made).

- An AI answer may set game facts only on content the player has not been shown: a prepared quest, a prepared recruit. Once it is shown (the week adopted, the ticket revealed), a late answer writes names and text only; the engine's own picks stand as the facts.
- Leaving the report waits a short time (the End week spinner's pattern, a few seconds, one number) for the prepared quests' answers; after that the board opens with whatever has landed, facts frozen.
- Meet waits the same way (D-1103 point 1376): a ticket whose hidden recruit's card or abilities call is still out waits up to `PREP_WAIT_MS` (the top bar's spinner), then opens (`revealPending`, `revealNow` in App.tsx), so a Prestige or Inn recruit opens named, its abilities named too.
- So the board's odds, a check's skill and a recruit's skills never move in front of the player.

### 3. A ticket's recruit exists before the click

**Built** (`v5/src/engine/roster/index.ts` ticketUnit, prepareUnit, reveal; D-0723). A unit ticket's recruit rolls from the ticket's own stream (seeded by the seed and the ticket's id; its id is the ticket's number), so it is the same recruit whenever it is rolled. It is rolled, kept hidden (`roster.hidden`, by ticket id) and its two calls asked when the ticket becomes the player's: it joins the Unknowns (the Inn's weekly ticket, an event's free recruits and free Unknown, a Prestige prize, a Market buy) or the squad departs carrying it as a quest drop. A Market ware never bought and a drop on a quest not sent are never rolled (no calls for them). The ticket kinds and their paths:
- **Inn ticket** (`from: 'inn'`): made by step 8, so on the copy at the End week click; its recruit rides in `s.prep` by ticket id and joins `roster.hidden` on adopting. If the prepared week fails its key: made on leaving the report, rolled then. The notices' skill, race and gender are read when the ticket is made (leans on the ticket, D-0939), so they are frozen in the ticket at the click; the player cannot change it between the click and the report.
- **Event tickets** (free recruit, caravan, free Unknown of a unit kind): made by step 8, as the Inn's.
- **Quest drops** (recruit, captive; `from: 'quest'`): made with the board a week earlier, so they exist in the real state at the click: rolled at departure (startRun), before the foresee copy, so the copy and the real run carry the same recruit. Not carried from the copy: they never were made on it. A standing nightmare's drops (D-0804) follow the same rule in the week it is sent: rolled at that week's departure (from the ticket's own stream, so the same recruit whichever week that is); it is sent once (D-0828).
- **Prestige prize** (`from: 'prestige'`): made when the real week resolves (the run's last node), rolled then, before any reveal click; not carried from the copy (the copy's own is dropped with it).
- **Market tickets** (the rare plain Unknown and the premiums, D-0795; D-0788 removed the plain 1★ recruit): rolled on the buy. Bought and opened at once: its calls land after the reveal, text only.
- **The Forge's first Material** (D-0797, D-0802): made in the plan phase when the Forge is built (once a game), its dice from its own stream (seeded by the game's seed), so the main stream draws nothing for it; it is a Material, so nothing is rolled ahead (below).
- **Materials** reveal no unit: their call stays at the identify (section 4).
A ticket with no hidden recruit (an older save) is rolled at the reveal from the same stream, its call asked then, facts frozen from then.

- When a recruit ticket comes into being (the Inn's weekly ticket, a quest's reward tickets, a Prestige prize, a Market ticket: every kind that reveals a unit), its recruit is rolled at once, hidden, and its AI calls are asked then. The reveal click shows a finished recruit.
- The Inn ticket of the prepared week and the reward tickets of the foreseen quest are made on the copy, so their recruits are prepared at the End week click and carried over by the ticket's identity; when the real week makes the same ticket it finds its recruit ready.
- A ticket made where nothing could prepare it (a prepared week that failed its key, or bought and opened at once) is rolled on the spot as before, with its facts frozen at the reveal (part 2).

### 4. What stays as it is

- What the AI may pick (twists, check skills, the Unknown pair; a recruit's skills, Style, move, mods, element) is unchanged; only WHEN it may land changes.
- No balance number moves. The dice order changes, so the reference run is re-based and a new game is needed (no save compatibility, D-0498).
- Both UIs: the text UI answers every AI call after each step already, so it adopts a fully written week; the web UI gains only the short wait at the report and loses the swap on the board.
- With the AI off, everything is the engine's stand-in content, prepared the same way.

### The standing nightmare (D-0804, D-0828; built)

- **A standing nightmare is carried into the prepared week unchanged.** The copy's step 8 makes the board from the copy's own board and the copy's ended run (`makeBoard(s, last)`): a nightmare still standing (not sent, within its weeks) is the same object cloned, same id, same facts; no AI call is asked for it (cards are dealt from the pools, D-1103 point 1186). The prepared week's key is unmoved: the carry draws no dice and makes no id.
- **A new nightmare** (the week after a squad was sent on the old one, won or lost (D-0828), after its weeks, or the upgrade's first board) is dealt on the week's own stream after the weekly cards, so a prepared week and one made at the report deal the same nightmare (`v5/test/war-room-board.test.ts`).
- **The AI's answer** to a standing nightmare's card (asked the week it was dealt) finds the quest on the shown board and on the prepared one: both take the text only, never the picks (it was shown). The report's wait (`prepPending`) waits only on the prepared week's own calls, so an old nightmare call never holds the board.

## Found while tracing, to settle in the same build (both built)

- The engine only lets a check end the quest when the board squad passes it at least half the time; the AI's swap of that check's skill could break the promise. The swap now happens before the quest is shown, so the promise is re-checked on the prepared quest after the answer lands (a check that no longer holds stops being quest-ending).
- A recruit revealed on the Reward screen whose answer came late kept its stand-in text for good; with part 3 its answer has the whole run to arrive.

## Not in this build

- The twists the AI chooses between are not equal in threat (Swarm x1.18 foe strength, Single target x0.95): a balance point for the enemy redesign.
- Materials and building themes keep their per-item calls at the moment the item is made.

## A thrall's lines (D-1103 point 1388, built)

A thrall's own greeting and lines (the thrall call) are asked when its making is decided: the Pit's make-a-thrall lesson set in the plan phase (D-1244: it converts when that lesson week runs), so the reply lands on the captive before it is a thrall; the conversion asks again only if none landed. Until then, and with the AI off, its disposition's pool speaks (dealt by hash), so nothing shown waits on the call; a reply is text only. A disposition change drops the own lines at once and asks again.

## The Forge's relic (D-0802, built)

The Forge makes its relic inside the week's resolution (loop.md step 3c), so it runs on the foresee copy at the End week click and on the real week alike, from its own random stream (seeded by the seed and the week), and both make the same relic with the same id: the prepared week's key is untouched. With a squad out, the copy's relic and its AI call (name and line) are asked at the click: the call joins the real request list and `roster.forgeAhead` holds the relic's id and text; an answer that lands before the real week resolves writes into it, and the real relic takes that text (no second call). An answer after the real relic exists writes its name and line only. With no squad out the real week resolves at the click itself, so the call is asked then.
