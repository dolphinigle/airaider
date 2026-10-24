---
id: D-0132
title: "Quest writing pipeline: engine picks, AI writes, quest-wide keywords, dealt goal kinds, place-weighted skills"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]
sources: [archive/v3/GENERATION_FLOW.md §5]   # v3's single-word keyword atoms (v3-final src/ai/keywords.ts)
---

## Context

Several designer steers, 2026-10-24:
- On who picks: "do experiment so you know if you want to "engine pick things first then ai tell story" or let ai also pick the skills to check / battles to fight or combination".
- On variety: "probably you want to take the "randomness seed" from v3 design. like random keywords."
- On keywords: "make it QUEST WIDE not "per ecnounter"".
- On foes in lines: "i dont think you want to specify the exact monsters like that".
- On order: "shouldnt the monsters be decided after ai creatse the story?"

E-0013 B ran five rounds on gpt-5-mini, then GPT-6 Luna (D-0124).

## Decision

**The engine picks; the AI writes.**
- When the AI picked check skills, it collapsed onto a few: 8 distinct in 24 checks, Perception 9 times. When the engine dealt them, 15 distinct appeared, and the AI wrote an obstacle to fit each.
- The engine also owns the foe family, the budget and the packs (D-0119, D-0120). The story then names and flavors the foes (D-0120).

**The order**
1. **The engine deals:**
   - level, stars, length and squad size;
   - the family;
   - one place;
   - two keyword atoms: one quality, plus one thing, person or occasion, from v3's single-word pools, minus v3's emotional bond and tie axes;
   - a goal kind: clear, rescue, retrieve, hunt, destroy or stop;
   - the node line with its skills;
   - the rewards.
2. **The card call** (on the board) writes the title, the card emoji, the hook (the situation plus a short order with "!", D-0123), and an image line stored for later.
3. **At departure** the engine builds the packs, and the foe-flavor call names them (D-0120).
4. **The run call** writes:
   - a start line;
   - per node, an emoji and a line, plus pass and fail lines for checks;
   - win and lose lines;
   - one line per reward ticket.

**Rules that keep the lines straight**
- **Keywords are quest-wide only.** A word per node pulled obstacles away from the premise (a cow at a cult well).
- **Skills are drawn from what fits the place:** Streetwise in towns, Survival in the wild, and so on.
- **A fight is shown as family and count** ("3 Undead"). The fight screen shows exactly who is there, so the lines never contradict the pack.
- **Node lines speak of the squad as a whole.** The merc's name appears only in pass and fail lines (`{merc}`).
- **A ticket line says where and how.** A recruit is someone the squad freed, met or won over; a material is something worth forging. The game builds the recruit or the material from that line at the pull, so the line never contradicts what comes out.
- **An output key matches its input key** (`rewards` → `rewards`). Mismatched keys made the model invent extra nodes.

## Consequences

- E-0013 `exp/b-writer/deal.mjs` is the reference prompt and dealer for `v4/`.
- Any tone change goes back to the designer (they own the feel, D-0123).
