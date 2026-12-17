---
id: D-1117
title: "The board's windows, briefing stage and send-off; the homecoming and the recap built: stills of each quest's place, a live briefing with Power against a target, the send-off before Send, one card a merc home, the quest's stats once"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: claude        # implementation of the approved presentation (D-1103 points 24, 182, 186, 287-292; presentation-plan.md "The build" items 3 and 6); the choices below are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0395, E-0398, E-0405]
sources: []
---

## Context

presentation-plan.md "The build", item 6 (the board: posters as windows onto the place at the quest's hour, the foe line with the boss glowing and the prize behind; the briefing stage: the mercs walk into their slots, Power fills toward the target, each merc's matchup line, point 24; the send-off: the shout, the battle cry, the march out, SENT, point 182) and item 3's homecoming (the squad walks back into the yard, one card per merc: their part, badge, XP, level-up, line, point 182; the full stats once on the reward screen, point 186). The approved mock is E-0395's board and coming-home tabs. Built on the stage (D-1115) and the engine's place fields (D-1114), beside the quest player's rebuild of Run.tsx (not touched here).

## Decision

**The posters' windows.** Each poster's art is a still of its place (`v5/src/web/present/still.ts`): one off-screen Stage at High draws the quest's opening room (the first node's, D-1114) at its starting hour and its one weather, the reward check's curio as the prize behind the line (at 0.5 of the width, × 0.75; none when the card has no reward check), and the lead fight's line (the boss fight's, else easy's lone elite fight): at most three of the enemy type's sheet, the boss last with the boss aura, an easy quest's elite first with the elite aura. It steps 1.5 s so the weather and room particles fill in, is kept as a JPEG for the session (cached by everything that changes the picture), then destroyed; stills render one at a time. Claude's reasons: a live Stage per poster would run three or four canvas loops on the planning screen the player sits on most. The window carries the place in words (LOCATION · weather · hour) and falls back to the foe face until the still is drawn or when the art is missing.

**The briefing stage.** The picked poster's window turns live (`Briefing.tsx`, Medium): the same scene, the squad as picked walking in from the left into its slots (a merc taken out leaves, a reordered one stands in its new slot). Over each merc its tag in words: name, ⚔ Power, each matchup chip (`matchups`, ▲ good, ▼ bad, its trait written, its reason in the tip), stacked one row a merc above the highest head so they never cover each other. Along the bottom the Power meter: the squad's Power against the quest's target Power.

**The target Power (point 24).** Claude's reading of "the squad Power that wins it at a set share of the time": the Power of the squad the card is dealt for, `targetPower(q)` = the card's size × R93's balanced merc read as `power()` reads a merc (its damage a second at the plain-fight worth, P.fight.nominalPct; its HP a bare merc's, so × 1). The balanced pack (P.foes.pack) is left out, as a merc's Power leaves its packed item out. No new formula: power() applied to balancedMerc(). Display only; the text UI prints it on every quest card and in the Plan line ("Power sent N of target T").

**The send-off (point 182).** Send ▸ plays it on the briefing stage before the listed confirmPlan choice goes: the front merc's shout as a bubble (a stock line hashed per seed, week, quest and squad, `sendOffLine`), the battle cry (each merc's celebrate frame and its cry by gender), the march off the right edge (walk frames and footsteps by ground), the poster stamped SENT, then the choice. About 4 s; a click on the stage skips to the choice. The engine's confirmPlan now pushes a `sendOff` event with the same line ("SENT: <title>. <name>: “…” The squad gives its battle cry and marches out (it departs at End week).") so the text UI prints it.

**The run's tally.** `Run.tally` sums each merc's fights over the quest (its FightStat dealt, taken, HP given) and its kills: each foe its own action's hit struck down, and each foe its DoT's last tick felled (the sim's DoT `hurt` event now names the merc whose tick felled a foe, `downBy`). Display only; no rule reads it; the golden file is unchanged.

**The homecoming.** Mounted at the top of the reward screen once the run has ended (`Homecoming.tsx`): the squad walks into the yard from the left, the injured holding their hurt frame, a win cheering; then one card a merc, one after another (0.9 s), each with its XP bar filling (three xp-tick cues), a level-up flash (the level-up cue and a gold ring on the stage), and its line said on the stage. Skip lands it all at once. The yard is Claude's pick: the fort's Training yard (Stronghold × Soldiers) at 18:00, clear. A card (`homecoming(s)`, both UIs):
- **part**: one or two short phrases in this order: struck the boss down; its share of the damage at 40% or more; its kills; HP given back at 10% or more of what the squad took; the hits it took at 50% or more; each check it took, passed or failed; else its damage, or "came along";
- **badges**: 👑 MVP (the most damage dealt plus HP given, kills breaking a tie, with two or more mercs), 🩹 the injuries taken, 🛡 The anchor (the most damage taken, 40% or more, not the MVP), ✚ Kept them standing (the most HP given, 15% or more of the squad's damage taken, not the MVP);
- **XP**: the merc XP this week from the report (`report.xp`), the bar before and after, a level-up from it, and a level-up held by Morale (levelNote's line);
- **line**: its Reward comment (rewardComment).
The splash cards they replace (the old Victor cards) are gone; their test ids (`victor`, `reward-say`, `lvl-held`) moved to the homecoming cards. The text UI prints one `HOME` line a merc.

**The recap (point 186).** Under the checks, "The quest in numbers": a row a merc with its damage dealt (a bar against the squad's best), kills, damage taken, HP given and checks passed. The text UI prints one `RECAP` line.

**Sound.** Nothing plays yet. Everything goes through one hook, `v5/src/web/present/sound.ts` (`onPresentSound`, `presentSound`, `playOnce`), with E-0405's sounds.json names: `send-off`, `stamp`, `cry-man` / `cry-woman`, `homecoming`, `xp-tick`, `level-up`, and the stages' own cues (footsteps, ambience and weather loops, `loop-stop` on leaving). The sound-wiring agent subscribes there.

**Stage use.** No stage file was changed. The march out and held poses move the actors through their public fields (`present/march.ts`, mirroring the stage's world width); the briefing hands its Stage to `window.__briefing` for GUI checks, like the dev page's `__stage`.

## Consequences

- New: `v5/src/web/present/` (scene.ts, still.ts, march.ts, sound.ts, PosterWindow.tsx, Briefing.tsx, Homecoming.tsx, present.css), `v5/src/engine/week/homecoming.ts`; `targetPower`, `squadPower`, `sendOffLine`, `homecoming`, `homeCardText`, `recapText` in the engine's index; `Run.tally`, `MercTally`, the `sendOff` quest event and the DoT `hurt` event's `downBy`.
- Board.tsx: the windows and the briefing; Send ▸ plays the send-off first. Reward.tsx: the homecoming first, the recap after the checks, the old squad cards removed.
- The stage README's "Not here" list still names the posters, the briefing and the homecoming; they now live in `v5/src/web/present/` (left for the stage's owner to update).
- Left for later: the posters' stills are not redrawn when the AI renames a card (the scene does not change); a poster in a QuestTab (the shrunk ones beside the picked poster) has no window.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
