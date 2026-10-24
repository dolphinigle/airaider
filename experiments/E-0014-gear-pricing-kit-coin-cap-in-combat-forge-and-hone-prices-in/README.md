---
id: E-0014
title: Gear pricing: kit coin cap in combat, forge and hone prices in the economy
date: 2026-10-24
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What kit coin cap keeps on-level gear from biting, what is gear worth in win rate, and what forge and hone prices put gear at 20-30% of spend without breaking the D-0133 / D-0134 economy?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Owed after equipment design (NOW step 5): D-0135 says kit level caps battle-ability coins, "tuned so on-level gear rarely bites", and leaves prices to Claude, aiming at gear ≈ 20–30% of spend (D-0133's known gap: the merchant and mine aren't real sinks; a material-hungry forge should fix that).

- **A. Combat (E-0012 sim):** the cap formula cap(kit level); win rate vs kit lag (kit level below merc level) and vs mod count. Output: gear win points for the economy model.
- **B. Economy (E-0013 C2 sim):** replace the stand-in forge with kits (material + gold, level from the material, star → mods, locker of 4, hone), search forge and hone prices.

What would change our minds: if on-level gear bites often, the cap formula changes; if no price lands 20–30% without pushing the bank, spirals or Tier X reach far from D-0133 / D-0134, the price model (not just its numbers) changes.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
