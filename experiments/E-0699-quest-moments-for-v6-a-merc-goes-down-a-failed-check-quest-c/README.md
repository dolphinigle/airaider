---
id: E-0699
title: Quest moments for v6: a merc goes down, a failed check, quest complete
date: 2026-12-27
status: done
type: lab
question: What does the mid-quest screen show when a merc goes down, a check fails, and the quest is won?
verdict: works: four painted screens accepted as final concept art (pt 3045), each an edit of an accepted picture
decisions: []
commit:
---

## Question

Key list item 8 (D-1103 point 2879): "add the side quest window and quest moments." The designer now: "yes do quest moments, it should just be simple yea/ since the bulk work on it is done this is just making it complete". The mid-quest screen is accepted (E-0633); these are the moments it did not show. A lost quest's end needs no picture (pt 2389).

## Setup

Whole-screen pictures, 1672 x 941, on Codex (`draw.sh`), each an edit of an accepted picture, so the interface and the people stay: `down` of `midquest-1-fight`, `fail` of `midquest-2-curio-check`, `trap` of `crypt-1` with midquest-2's interface, `complete` of `crypt-8-boss` with midquest-1's. Prompts in `prompts/`; Haiku reads; `page.py <out>` makes the page.

What v5 does (`Run.tsx`, `beats.ts`): at 0 HP a merc is out of the fight, takes an injury and stands again at the next node with 1 HP; a failed check loses its prize or does its hazard (HP lost, the merc who tried injured, the squad weaker, the quest over); at the end "Quest complete" and a button to the reward.

*Claude's choices:*
- **Down:** the stage loses its colour but for the fallen merc and the blow; the card reads "Down" and 0; the injury pops up over the card; the win chance drops. v6 mercs have no lying frame (unit-art.md 8), so the fall is the Surprised frame thrown back and tipped over by Godot, left lying until the fight ends.
- **Failed check:** the roll dies in the iron before the line, "Failed". A lost prize's card tears, in the band and in the strip, and the merc is in the Sad frame; a hurt merc in the Surprised frame.
- **Quest complete:** everybody in the Celebrate frame, the boss lying, the chest open, one "Continue" in the win gauge's place, then the homecoming (`loot/quest-end.jpg`).

## Result

### Round 1

[Quest moments](https://claude.ai/artifact/85rTvtJzfbNP68pqHu8ZdW), four tabs. Shown: `down-2` (1 had a fourth skeleton), `fail-2` (1 had no gold line), `trap-2` (1: clothes torn at the bust, no Weak and Resists tabs), `complete-2` (1 had lost the kills and damage). Haiku: every word and number right, limbs whole, all adults, no crosses. Off: Tamsin's slip touches the tip of Hesk's axe.

## Verdict

Accepted (pt 3045): "all ok. savena dn record". Saved as `docs/img/concept-art/screens/midquest-8..11-*.jpg`, notes for v6 in [concept-art.md](../../docs/design/concept-art.md) section 5.
