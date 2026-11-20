---
id: D-1091
title: "The Inn and the Captive Market pay a gold upkeep: the average worth their output makes over the gold value of the work that made it"
status: superseded
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1090, D-1068]
superseded-by: D-1095
evidence: []
sources: []
---

## Context

D-1090 made the Inn an outlier, balanced on its own. A building that turns a worker's WP into a recruit or a captive makes something whose worth is not that WP's gold.

## Decision

The designer, verbatim (2026-11-20): "actually, we can balance in" / "to balance inn we just need it to have a gold maintenance cost. i think captive market should be the same. this is paying for the offset of value generated vs the gold value of the WP (average of course not worst case / best case)."

1. The Inn and the Captive Market each pay a gold upkeep a week.
2. The upkeep = the average worth of what the building makes a week less the gold value of the WP that made it (the work x the WP-to-gold rate), on average over its star rolls (not the worst or best case).
2b. The player sets it (the designer, 2026-11-20): "player should be allowed to ADJUST this gold, eg they can go cheapskate and set this atZ ERO gold."
2c. A ceiling (the designer, 2026-11-20): "or they could splurge and set it at maximum gold (the maximum is dtermeind as a function of the overall workplace WP)".
2c'. Corrected (the designer, 2026-11-20): "the limit on spending actually i stooed corrected, it should be TABLED, not a funciton of WP." The maximum is a table, not a function of the workplace's WP (2c superseded).
2c''. The table derives from the ticket's value (the designer, 2026-11-20): "its value is DERIVED from the ticket value after we decide that." Order: the rarity system's ticket values (D-1089) first, then this table from them.
2c'''. The derivation runs from the ticket (the designer, 2026-11-20): "so we make it the other way around, we dont make ticket value derived from inn, we make inn derive from ticket value. ticket value becomes a tunable later or we find another way to derive it." A ticket's value is primary (a tunable for now, or another derivation later); the Inn's and the Captive Market's upkeep and spending table derive from it. E-0380's recruit worth from the Inn's work (`innWorkFor`, the paper's `innWork`) is reversed when this is built.
2d. The setting is a percentage (the designer, 2026-11-20): "(the "slider" should be percentage, e.g., 0% to 100% of the gold max)".
2e. It replaces the Captive Market's buy step (the designer, 2026-11-20): "this is better i think thatn the previous system where the captive market adds a captive to market, which is confusing and unintuitive". As Claude reads it: the Captive Market gives its captive straight to the pens as the Inn gives its recruit, and the upkeep is what keeps it from being free gold (D-1068 point 2's "put the candidate IN THE MARKET TO BUY, but at NO MARKUP" goes).
2f. The arithmetic, confirmed by the designer (2026-11-20): "say a ticket value avearge is 300 gold for say T3. then say the WP of a T3 merc is 10 wp. then its 100 gold. so the cost should be up to 200. correct?" Yes: the table's maximum for a tier = the average ticket value at full spend less the gold value of the staff's WP (the row's WP at the building's Effectiveness x the WP-to-gold rate). 100% pays it and the roll averages the full ticket (300); 0% pays nothing and the roll averages the work's own value (100); between, the player gets what they pay for. Assumed: one ticket a week of work.
3. The open details: the ticket values themselves (D-1089: a recruit's and a captive's worth by rarity, a tunable for now).

## Consequences

- The paper gains the spending table as a derived number per tier; the engine charges the chosen share weekly; the Captive Market gives its captive straight to the pens. Not built: after the ticket values (D-1089) and the loot system (D-1092).
