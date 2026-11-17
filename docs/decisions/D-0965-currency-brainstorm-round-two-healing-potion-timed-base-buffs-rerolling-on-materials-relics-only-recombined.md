---
id: D-0965
title: Currency brainstorm, round two: the healing potion, timed base buffs; rerolling is for Materials, relics only recombined; battle tonics go to FT-015
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After D-0964 the designer asked what other items I recommend. I proposed:
- for units: a healing potion (the designer's), a Morale keepsake, a battle tonic, a Warden's draught;
- for quests: fresh notices (reroll the board), a lucky coin;
- for the base: a festival cask, a ward charm, a work song, a recruiter's bounty, a Market or Contracts refresh;
- for relics: Divine for relics, the Material currencies (Reforge, Lift, Add), a Craftsmanship polish.

The designer, 2026-11-17, verbatim:

> healing potion good. raising morale bad. battle tonic is extremely good idea, it can be used to alter quest outcomes. pls put this idea somewhere, but not part of this brainstorming. but excellent idea, fixes a core issue with quests where player has no agency. warden draguth bad. fresh notices bad (this reroll hits ai so clunky). lucky coin bad. base ones are good but should instead give a base "buff" for one week (need designing). e.g, buff "+20%" workyard effectiveness for 3 weeks. ward charm bad. relic rerolling bad, rerolling should be mostly for materials. relic should be recombinator instead so we can give it a new name etc. rerolling a relic will cause its name to be not matching. so polish also bad.

Then, verbatim:

> base ones need thinking and designing later together with the "events" system, should be on the same wavelength. so just postpone but put in the v5 todolist.

## Decision

Still a brainstorm: no values, drops or sources (D-0962, D-0964).

1. **Kept: the healing potion**, which heals an injury.
2. **Base items are timed base buffs**, for example "+20% Workyard Effectiveness for 3 weeks". They are **postponed to FT-016** (v5), to be designed together with the weekly events so the two are on the same wavelength.
3. **Rerolling is for Materials**, mostly: the Material currencies of forge.md rule 8 (Reforge, Lift, Add) are in.
4. **A relic is never rerolled.** A rerolled relic's name would stop matching it. The relic's item is the recombinator, whose result gets a new name.
5. **Battle tonics go to their own future todo, FT-015**, outside this brainstorm. They are consumables that change a quest's outcome, and they fix a core issue: the player has no agency once a quest starts.
6. **Cut:**
   - raising Morale;
   - the Warden's draught;
   - fresh notices (rerolling the board calls the AI again, which is clunky);
   - the lucky coin;
   - the ward charm;
   - relic rerolling, Divine for relics included;
   - the Craftsmanship polish.

## Consequences

- D-0962 item 7 (reroll a relic's Type) falls under point 4. My reading: it moves to Materials, as a reroll of a Material ticket's Type leans before it is forged. This is to be confirmed with the designer.
- [docs/design/currency.md](../design/currency.md)'s brainstorm list is updated; FT-015 and FT-016 are in [docs/future-todo.md](../future-todo.md).
