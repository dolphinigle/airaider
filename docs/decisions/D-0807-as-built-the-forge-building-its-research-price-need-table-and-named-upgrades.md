---
id: D-0807
title: "As built: the Forge building, its research, price, need table and named upgrades (readings of D-0802 and D-0803)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0802 and D-0803 were built on `code/forge-building` (merged to main 2026-11-16, d50d4b6c3; full suite 877 of 877, golden re-based). The builder made the choices below where the records were silent; the coordinator accepts them as starting points. Every number is the balancer's. (D-0805 and D-0806 are the balancer's records on its branch.)

## Decision

1. **Research:** the Forge is a root node of the Prestige tab, beside Relic slots, at that tab's price (◆5, plus 5 for each Prestige-tab building already researched), so buying it raises the next Prestige building's research by ◆5. **Build:** the tier-3 build price (12 WP of planks or stone and 400 gold).
2. **The Forger place** takes anyone, thralls too. The Forger works at the best skill they hold among those the ordered Type reads (none: the skill-1 floor) and earns XP in it.
3. **Three named upgrades**, one beside each tier step, each +`P.forge.upgradeMod` (0.25) for good: Master's Bench (tier 2), Pattern Library (tier 3), Grand Atelier (tier 4).
4. **The need by star** (`P.forge.need`): 1.7 / 2.7 / 4.3 / 6.9 / 11 work for 1★ to 5★, half stars midway. Derived from a worker's work 1 + 0.35 x (skill - 1): a skill-3 worker in a bare Forge meets 1★ (1.7); every tier step and upgrade multiplies by 1.9, so a skill-15 worker puts out 11.2 and meets 5★ only with all six (one missing: 9.7 or 10.9).
5. **The shortfall** is linear in the share of the need missed: each Craftsmanship cost x (1 + 0.3 x share), the spread + 0.12 x share; a third short equals what one skill level short did before.
6. **Where in the week:** a new step 3c, after home work and before the Prestige recount, on its own dice stream (seed and week), so the End week preview and the real week make the same relic; the relic's AI text is asked at the click. End week and the Week plan warn when nothing would be made (a Material with no Forger, a Forger with no Material, too little gold, in debt).
7. **The forge screen stays its own screen**, opened from the Forge on the base and from its card. The report reveals the relic in the reward popup and a week strip card.
8. **A merc's room wants are dealt distinct** (the repeat that `slotScore` counted twice is gone; `slotScore` unchanged).
9. **Auto-player habits** (the balancer's): the Forger place at priority 72 only while a Material with an order waits and the gold covers it; Forge upgrades at score 60 while a held Material needs more than the Forge puts out.

## Consequences

- The Forge has no building art: it shows the placeholder tile. A picture needs an image-generation call, which waits on the designer's word.
- Not verified by the builder: the first differing week per golden seed (room wants move every seed from week 1); a squad week in the browser (the relic's text asked at the click is unit-tested only). The forge screen's full page scrolls vertically at 768 px.
- The next bench sets the need table, the research and build price, the gold cost and whether a skilled worker's week is worth a relic.
