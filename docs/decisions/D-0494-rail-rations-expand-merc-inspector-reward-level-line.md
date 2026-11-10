---
id: D-0494
title: The rail's rations expand to their goods, the Base's merc inspector card, the Reward screen's level-up line
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer's feedback on the merged UI build (D-0493), 2026-11-10, three items, built the same day. Principles: no hidden information, one headline per thing ([ui-language.md](../design/ui-language.md)).

## Decision

### The designer's words (verbatim, 2026-11-10)

> the goods bar on the left should have each resource like food expandable to eg vegetables, etc.

> in the base screen, when clicking a merc it should show the details somewhere, maybe like in yugioh

> the reward screen should clearly say if someone is redy for level UP OR if someone ready for level up but not enough morale.

### Built (Claude's readings)

1. **Rail rations expand.** Each of the five ration rows has a ▸ toggle that opens the goods it draws as named rows (icon, name, stock, this week's change, the weeks left when low); a row presses to the Stock lit on that good. Like the Goods groups, one opens by itself while the ration is short and the pick is remembered (localStorage, a per-viewer convenience). The phone strip stays one line (its goods are behind 📦).
2. **Merc inspector.** `MercInspect` (Merc.tsx) is the merc card as a Yu-Gi-Oh-style card: splash, Level, stars, Power, the Job held (or Away or No Job), XP and Morale toward the next level, HP, the five attributes, the top four skills, traits and injuries, and "Open card ▸". A mouse over any worker or bench face previews it; a tap pins it (× or Esc closes). On wide screens (1100 px and up) it has its own column beside the map with a hint when empty, so nothing is covered; below that it floats and lets the pointer through; on a phone a tap opens it in a drawer. Display only: every number is a read the Merc card already uses. A tap still picks the face up to move (D-0485).
3. **Reward level-up line.** The engine read `levelNote(s, m)` (week/views.ts) says `ready`, `held` (the XP is there or stopped above what Morale supports, and Morale is short: Needs Morale N · has X → next week's projection) or nothing while the XP bar is filling. The GUI shows it on each squad card (a glowing "Ready to level up" or a red "🔒 Needs Morale N · has X") and a summary line over the squad; the text UI's Reward squad lines print LEVEL UP READY or LEVEL-UP HELD. test/level-note.test.ts.

## Consequences

Touches `shell.tsx`/`shell.css` (the rail), `Base.tsx`/`Merc.tsx`/`base-grid.css` (the inspector), `Reward.tsx`/`results.css`, `engine/week/views.ts`, `cli/screens/quest.ts`. No rule of play changed.
