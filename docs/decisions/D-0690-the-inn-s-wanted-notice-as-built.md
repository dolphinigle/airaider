---
id: D-0690
title: The Inn's Wanted notice as built: a Guaranteed skill lean, the odds read 2 work lower
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0270]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0669 (the designer, 2026-11-15, verbatim: "inn should have an upgrade at tier1 for allowing you to find recruits with a specific skill, but making the table chance worse") left how it is built and the size of the penalty to the builder and the balancer (D-0645). This records the build and the first number.

## Decision

- **The node.** The Inn's card gets a tier-1 special, "Wanted notice" (player name Wanted Notice), on its tree under Build like any card upgrade (`docs/production-chains.html`, ported to `ledger.json`; node id `special:Wanted notice`). Its price is the tree's tier-1 "other" row, the same as every first upgrade: 1 Prestige held, 1 work of wood and 15 gold (`P.prestige.otherNode[0]`, `P.base.cost.other[0]`). Like every Prestige node it goes dark when the Prestige runs short, and the notice stops with it.
- **The setting.** Once bought, the Inn's screen names one skill (`innSeek` command; choices `sk<n>`, one per skill in `ALL_SKILLS` order, and `skx` to stop). The skill is kept on the Inn's building state (`seek`); nothing is named at first.
- **The skill is certain.** While a skill is named, the Inn's weekly recruit ticket (`roster innTicket`) is dealt as before from its quality, then carries a **Guaranteed Skill lean** on the named skill. The lean's star is the skill's minimum (D-0298: 1½★, 2★ for Doctor, Magic and the like, 3★ for Alchemy), or the star a dealt lean on that skill already gave (that lean folds into it). The reveal applies it as any lean (D-0466): the recruit holds the skill, its star rolled on the one curve from that floor. The greeting's skill (D-0641) is still read from the unit's own skills.
- **The price.** The Inn's odds row is read `P.quest.innSeekRows` = **2** points of work lower, never below the first row (`innDealSteps`). The Inn's key number ("recruit ★ on average") reads the same lower row while a skill is named. With the notice bought, the Inn's How it adds up box and the text UI print the odds without it and with it, line under line, before and while it is on; the tree node's line names the price.
- **Off is unchanged.** Bought with no skill named, the Inn deals exactly what it dealt before (same ticket, same rng draws). The events' free recruits (the Inn's odds, D-0406) never carry the notice.
- **The auto-player** buys it as a mid buy (score 50) while the base lacks a skill it needs, else as a spare one (25); it names the skill of a built building's merc Job that nobody on the roster or met at the Inn can take (base order), else, while the squad is short of fighters, the combat skill the roster holds least, else nothing.

Why 2 rows (unbenched: set from the odds table alone, the designer's one bench at the end decides it): it lowers the Inn's shown quality star by 0.38 / 0.46 / 0.35 at work 3 / 4 / 5 and about 0.25 at work 6-8 (E-0270's table), the brief's "a third to a half of a star at mid work", and keeps half the table's climb at work 8. E-0270 also found that the quality row moves the recruit itself very little (see Consequences), so no penalty in rows makes a large trade.

## Consequences

- No save compatibility is needed (D-0498); old saves load (the field is optional; a stale skill on an Inn without the node does nothing).
- E-0270: a named 1½★-minimum skill (Cooking, Melee) costs the recruit only about 0.05-0.12 of a peak star at work 3-8; a named 2★-minimum skill (Doctor) and above all Alchemy (3★ minimum) make the recruit better than the open table (peak 2.6 and 3.4 against 2.5), because the guarantee is the skill's minimum star. That is for the designer and the balancer to rule on (put to the coordinator).
- design/quests.md "The Inn", base.md (the Inn's line and the later list), balance.md (the Inn row) carry it.
