---
id: E-0015
title: "Paper playtest: Claude plays v4 by hand from design/, making up the rolls"
date: 2026-10-24
status: done           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Does the design as written run a full loop (board → squad → quest line → fights and checks → loot → recover → shop → Prestige), and where does it break?
verdict: the design runs a full loop on paper; four design gaps ruled (D-0157, D-0159), the rest Claude's calls (D-0158, D-0160); run 3 ran 10 weeks clean; designer ruled the two questions (D-0163); ready for a designer-played paper session
decisions: [D-0157, D-0158, D-0159, D-0160, D-0161, D-0162, D-0163]
commit: 8b5e1a4
---

## Question

The v4 readiness check (NOW.md). The designer, 2026-10-24: "first you yourself simulate a game -- simulate means you just write yourself everything. once you do feel its sufficiently confident its working, i'll ask you to simulate it with me, ie im the player, you act as the 'prototype'" · "i.e instead of doing / writing engine you just make up the results".

## Setup

Claude plays player and game from `docs/design/` (commit 8b5e1a4), rolls made up near expected values. Numbers: E-0012 `sim/params.mjs` and `enemies.mjs table` (hit 1.0 per head, merc HP 30 ± 3 per CON, H(L), F(L), role speeds), abilities from E-0007 `baseline.mjs`. Every hole is logged as a GAP with the working call used to keep playing. Log: `play-log.md`.

## Result

Run 1, weeks 1–3, 3 quests (two Short, one Medium), 4 mercs (one hired). The loop runs end to end. Gaps found:

**Need the designer** (design, they change how it plays):
- **GAP-2 dead turns and stalemates.** A Lv 1 merc has 2 abilities, and rank gates often leave one or both unusable. An archer alone against a rank-1 foe can never damage it, so the run can't be won. Proposed: every merc has a built-in **fallback attack** (50%, any rank, foe 1–2, outside the four slots), like E-0012 foes' any-rank fallback.
- **GAP-3 mid-fight retreat.** Only "between nodes" exists. Proposed: retreat at the start of any merc's turn (Darkest Dungeon), same retreat pay.
- **GAP-1 small squads and ranks.** In a 2-merc squad at ranks 1–2, a Shooting merc (ranks 3–4) has nothing. Proposed: mercs pick ranks at fight start and may leave gaps; melee reaches the front-most merc.
- **GAP-9 deeds.** No tier's deed is written. Proposed ladder: II win 2 quests · III a Lv 3 quest with 3 mercs · IV a 2★ Medium · V a boss at Lv 5 · VI–X a boss at Lv 6–10, rising stars.

**Claude's working calls** (engine and tuning, adjusted by playtest):
- GAP-4 week order: merc actions are set at the week's start with the quest; then a free shop phase.
- GAP-5 check threshold T = ceil((9 + L) / 2) + (★ − 1) (untrained on-level ≈ 50%).
- GAP-6 each ticket is pinned to a node, shown on the preview; the boss holds one.
- GAP-7 stress sizes: ally downed +15, downed +10, crit taken +5, failed check +5, Long quest end +10; rest −8; foe stress attacks 8 / 4.
- GAP-8 speed ties: merc first, then higher DEX.
- GAP-10 full HP at every quest start.
- GAP-11 starting mercs: rolled like recruits, 1★–2★, free.
- GAP-12 two-attribute average rounds half up.
- GAP-13 Greedy / Temperate scale the squad's quest gold, like CHA.
- GAP-14 the reserved quest has its own slot; 3 fresh each week.
- GAP-15 a quest at or above the merc's level counts as one quest of XP.
- GAP-16 Mine and Merchant material level = roster median level; quest level rounds down.

**Observations:**
- Prices and pay read sensibly at weeks 1–3 (quests 30–55 gold; level-up 13, Infirmary 10, hire 25, Tier II 15).
- A lone front-liner ends most fights at 10–30% HP, and a Mark on him adds 30%. Two of three quests downed someone. DD-like, but 2-merc packs want a look in the balance pass.
- Stress stays quiet early (no stress-dealing foes at Lv 1–2).
- The kit cap bites a 14-stat merc from day one (kit Lv 1 cap 14), so a same-level forge is pointless and the material-level chase works as intended.
- Support-rides-attack (D-0121) makes guard turns read well.

## Verdict

Run 1: the loop runs; gaps ruled the same day.
- **Designer (D-0157):** no fallback attack (a stuck fight is lost, DD style); mid-fight retreat at any merc's turn; squads fill ranks from the front with no gaps (empty ranks would gut push and pull); starters are melee; the first quest takes 2 mercs, every later one at least 3, 4 from Tier III; relics and captives would likely use tickets. D-0131 superseded for squad sizes.
- **Claude (D-0158):** deeds plus the working calls above.

**Run 2** (`play-log-run2.md`, weeks 1–4, rules through D-0159): the tutorial teaches fight → check → ticket → hire → Training Hall; squads of 3 with front-filled ranks end run 1's dead turns; mid-fight retreat with a ticket pinned to the room gave the best decision of both runs; injuries forced the Darkest Dungeon roster squeeze by week 4 (hire more or skip a week); gold tight but workable; stress moves (38–58 by week 3). New Claude calls (D-0160): ticket facts rolled when the quest is made, one flip per hit, no merc XP on retreat, deeds count from the game's start.

Then the designer dropped the tutorial and made every quest 3 mercs from week 1 (D-0161), and asked for 10 weeks by Claude first.

**Run 3** (`play-log-run3.md`, weeks 1–10): the loop ran clean to Tier IV (II / III / IV at weeks 2 / 4 / 6), four mercs at Lv 4, 8 wins, 1 retreat, 1 skipped recovery week, 0 wipes. Worked: squad composition as a puzzle (too many front-liners; an archer hire and Warfare swaps fix it), the boss frame plus a killable source, retreat with pinned tickets, stress at 100. For the designer: recruits join at Lv 1 and never catch up (Gorm still Lv 1 at week 10; proposal: arrive at median − 1); squads of 4 on a thin roster spiral into stress (one retreat put three mercs at 91–98). Claude's calls restated in D-0162 (deed III win 5 quests; downed mercs get up after the fight; pulled results wait a week; skill XP per E-0010).

**Designer rulings on run 3 (D-0163):** an under-levelled merc earns up to 2× XP on higher quests (Claude had misapplied the below-level penalty to Gorm, who should have had full XP); recruits stay Lv 1; aim for a roster of about 8 to rotate, and the thin-roster squeeze is intended. Ready for the designer to play with Claude as the prototype.
