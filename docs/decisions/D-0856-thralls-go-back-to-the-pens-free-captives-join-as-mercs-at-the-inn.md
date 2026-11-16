---
id: D-0856
title: A thrall goes back to the pens for free; a captive joins as a merc at the Inn, as the thrall upgrade does at the Captive Quarters
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0857     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0428 made captive to thrall one-way: "Thralls never become mercs or captives". The upgrade is instant: a free Captive Quarters cell and `P.captives.upgradeFee` (50 gold). The designer, 2026-11-16, verbatim:

> add a way to: (1) convert thrall back to prisoner (should be free), (2) convert a prisoner to a merc (same as rimworld). first pls propose your way for both that is balanced.

Claude proposed (1) a free, instant "Back to the pens" that costs the thrall's level, and (2) a RimWorld-style "Win over": the Inn's Recruiter wears down a Resistance over weeks instead of finding the week's Stranger. The designer, verbatim:

> (1) sounds good. (2) what is the mechanic for converting captive to thrall? this should be a similar but with Inn instead of Torture Chamber.

## Decision

This amends D-0428's one-way rule; the rest of D-0428 stands.

1. **Back to the pens (thrall to captive), free.** A button on the thrall's card and the Pens screen. It needs a free pen, costs no gold and happens at once.
   - The unit keeps its identity, stars, skills (BASE levels and their XP) and traits.
   - It loses its level and XP, since a captive has none. A later upgrade starts it at Lv 1 again and charges the fee again.
   - Its cell relic goes back to the stock.
   - It frees the cell and its 0.5 of the manpower limit.
2. **Recruit (captive to merc), the mirror of the thrall upgrade.** An instant click on a captive in the pens.
   - It needs the Inn built and a free Dormitory room, and costs a gold fee, `P.captives.recruitFee`. The number is the balancer's; it starts at 100, since a merc quests and the thrall fee is 50.
   - The merc keeps its identity, stars, skills (BASE levels and their XP) and traits. It starts at Lv 1 with 0 XP, Morale from then on, and draws a wage.
   - It counts 1 against the manpower limit. A recruit over the limit goes through with the soft cap's warning before the click (D-0839, D-0840).
   - A thrall becomes a merc in two steps: back to the pens, then recruit.
3. Both actions work in both UIs: buttons on the GUI and commands in the text UI.

## Consequences

- `design/mercs.md` "Captives and thralls" follows this record. The two out-of-scope items "conversion to a merc" and "a thrall going back to the pens" leave its list.
- A third way back under the manpower limit: dismiss a merc, sell a thrall, or send a thrall back to the pens. The over-limit warnings name it.
- Pit training (skill XP with no Terror ceiling) then recruiting makes a trained merc. Its price is the Pit's weeks, the sale price given up and the fee. The balancer watches it.
- The auto-player gets habits: a thrall back to the pens when over the limit with masters short, and a captive recruited when it beats the Inn's recent recruits. The fee is the balancer's.
