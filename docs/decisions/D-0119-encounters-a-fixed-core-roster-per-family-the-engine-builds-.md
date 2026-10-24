---
id: D-0119
title: "Encounters: a fixed core roster per family, the engine builds every pack, pack size varies by context"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0171            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-23: "youre also missing "encounter design", i.e., do we want fix set of monsters? how do ai pick the monsters to put on an encounter? will it always full or can sometimes only 3? etc"

Evidence:
- **How other games build fights** (`research/dd-encounters-and-math.md` B):
  - DD1 draws from a small fixed roster per region (14-22 types per region and tier) and from hand-written weighted group lists.
  - About two thirds of hallway fights fill 3 ranks; rooms fill 4.
  - A pack is one family, or one plus a story-fitting guest.
  - Battle Brothers, Slay the Spire and Into the Breach also build from authored shapes under a budget, with memory against repeats.
- **The sims** (`exp/q2-encounters.md`, `q2-verify.md`):
  - At an equal budget, pack size doesn't change quest odds, but it does change what a fight asks: 4-body packs are the most lethal to a hurt squad.
  - A fixed roster loses nothing in difficulty and is more learnable, because foes are never regenerated.
  - The foe family alone moves quest odds by 20 points (Cult and Undead too easy, Constructs hard, partly a matchup with their Physical defense).
  - Attrition across fights does stack (−5 quest points for two extra hallway fights at the 15% breather).
- **The writer lab** (`exp/q4-skin.md`): a frozen bestiary was learnable but stale and blind to the premise. The blind judge asked for "a recurring named core with premise-flavoured variants".

## Decision

**Roster:**
- Each foe family has a **small fixed core** of named designs with stable kits: about 6 to start.
- A family's roster is accepted only if it can fill every pack shape to at least 90% of the budget.
- A quest **varies the core, never replaces it:** premise flavors on its slots and a premise word on its name (D-0120).
- Higher tiers add new designs, as DD's do. A family is one recognizable kind of creature (wolves and insects are two families, not one "Beasts").

**Who builds a fight:** the engine, from the threat budget, the family's roster and the pack rules (D-0118). There is no hand-written group table.
- Every unit stands where its main ability works: front-liners in ranks 1-2, threats in ranks 3-4.
- Stars and mods are paid from the budget (D-0116).
- A pack is the quest's family plus at most one guest unit from that family's short allowed-guest list. The boss is always native.
- Memory: a pack never repeats the exact group of either of the last 2 fights.
- Every fight logs one line saying what the builder chose and why, so a playtest can see why a fight was hard.

**Pack size depends on the context. It is not always full:**
- **Hallway fight:** 3 bodies at about 0.85 of the budget. These are the frequent, cheap attrition.
- **Room fight:** 4 ranks filled, 3-4 bodies at the full budget. These are the real test.
- **2 bodies** only when one of them is size 2.
- The body count is picked first, then the budget is matched to it (4 bodies need about ×1.1, 2 bodies ×1.15), because threat doesn't add up evenly.
- **A squad of 2:** budget ×1.25 of the Lanchester rule (1.77); a squad of 1 faces 1 foe.

**Pacing in a quest** (DD's shape, inside D-0057's node line):
- the fights are several hallway fights and one room fight, then the boss;
- there may be **one shown, skippable elite room** (D-0116), which is the only allowed spike;
- the order of fights barely matters, but each extra fight costs about 2-3 quest points through attrition. The number of fights per quest is set by quest design, using that cost.

**Family difficulty:**
- The engine draws the family, or prices it; the AI never picks it.
- An intrinsic per-family budget factor evens out the easy families.
- Matchups (a family that resists Physical) stay in, and the family is shown in the quest preview so the player can pick a squad for it. That is team design paying off, as in DD's shown region.

**No corpses** (the designer, D-0041: "no corpses i think, just Ranks for now"). The sim found corpses would add a little decision value (+2-6 points of smart over naive play); that waits for the designer.

## Consequences

- Quest design (NOW step 4) picks the family, the number of fights and the elite room. This record sets what each fight is.
- Owed:
  - calibrate the per-family factor on packs and bosses separately;
  - set the hallway count on the final between-fight recovery rule (D-0121);
  - a "squad picked knowing the family" arm, to measure how much the shown family rewards team design.
