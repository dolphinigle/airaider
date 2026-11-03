---
id: E-0046
title: v5 ability names read as attack names
date: 2026-11-03
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which name line makes the abilities call name moves the way a fantasy game names attacks (Great Cleave), not trade metaphors (Whaler's Due)?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-03): "battle abilities name now doesnt feel like attack name. E.g., \"whale's due\" for greatsword. great names are like maybe things like Great Cleave etc right?" The old line asked for a name "in X's voice, from their weapon or old trade", which pulls toward the trade. We would change our minds if the new lines still gave non-attack names in more than a few of 24.

## Setup

- `lab.mts` (variant A) and `lab-b.mts` (variant B) re-run the 24 latest logged abilities prompts from `v5/saves/ai-calls.jsonl`, swapping only the name line. Run them from `v5/` with `npx tsx ../experiments/E-0046-*/lab.mts`.
- Model: Haiku, as the stand-in for Luna.
- Both lines drop "in X's voice" and "or old trade".
  - **A:** "the way a fantasy game names an attack: a word for the blow itself (cleave, sweep, thrust, smash, volley, bolt, slash, burst…) with one from their <weapon>."
  - **B:** "the way a fantasy game names an attack: the word for the blow that fits the weapon and the move, with one from their <weapon>."
- Output goes to `raw/new.txt` (A) and `raw/b.txt` (B).

## Result

**Old (logged; Luna, Haiku, Sonnet):** Whaler's Due, Bone Setter, Open Ledger, Warded Margins, Set It Hard, Slit the Purse, Cold Snuff. Fewer than half read as attacks.

**A (Haiku):** Crossguard Cleave, Pommel Smash, Venom Volley, Rock Smash, Crescent Slash, Shiv Volley, True Edge Sweep, Kite Sweep, Fever Smash.
- 23 of 24 read as attacks.
- The listed words stick: 8 of 24 use Thrust (one of them a bow), and 5 use Smash.
- One miss returned a person's name (Lisbet).

**B (Haiku):** Great Sunder, Reaping Slash, Bedrock Smash, Shiv Hail, Leeching Darts, Festering Fist, Long Draw Shot, Quick Knife Hamstring, Hook and Cleave.
- More varied, and about 19 of 24 read as attacks.
- Misses: Fuller Set, Deep Wick Pare, Forked Storm Drain, Due Bowshot, and Whaler's Lone Edge (the trade still leaks in).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
