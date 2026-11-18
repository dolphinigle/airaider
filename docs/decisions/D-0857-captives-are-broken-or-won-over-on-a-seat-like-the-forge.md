---
id: D-0857
title: A captive is broken into a thrall or won over into a merc by the Captives' Yard's Warden, an unlockable Job pair that works as the Forge does; a thrall goes back to the pens for free
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0856]      # e.g. [D-0003]
amends: [D-0428]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0428 item 7 made the captive-to-thrall upgrade instant: a free Captive Quarters cell and 50 gold. D-0856 kept that and mirrored it for captive to merc at the Inn. The designer, 2026-11-16, verbatim, in order:

> that captive -> thrall step is completely incorrect. pls check the docs. it should be a torture chamber thing???? ok i think we need to design this then. like in rimworld the same system should work for both captive -> thrall and captive -> merc. first propose a few variaitons. in particular this should work like "forging", where you assign the "trainer/convincer" and the "trainee prisoner" and the thing happens at end week

Claude answered that the docs (D-0428) had the gold fee, and that D-0404's Break-in (an Intimidation trainer's work, superseded) was the nearest earlier design. Claude offered A (a Forge threshold), B (RimWorld Resistance worn down) and C (B with a cost to the building's own output). The designer, verbatim:

> i like forge threshold better: if >= the thrall required thing, its just one week. otherwise takes multiple weeks, and if far it takes ridiculous amount of week that its basically not doable. what do you think?

> at 60% it should already be borderline impossible.

> actually i take it back. i think it shouldnt be too harsh. so i think at 20% it should take 10 weeks. antyhing above is less, just make linear? show me the table? your table looks ok

Claude showed the linear table and three ways to handle work under 20%, with its pick (2) and its defaults. The designer, verbatim:

> above is good.

Claude's reading: "above" is the last message, so the pick (2) and the defaults listed in it. Then, verbatim, in two messages:

> ALSO this "trainig" thing should be via separate JOB SLOTS for both the torturer/trainee

> both are ofc unlockables

Then, verbatim:

> i feel best if these job slots are in the slave building not merged with inn, so each building only have one JOB kind

> maybe the slave common room? it doesnt have workesr right?

Claude's reading: the "slave common room" is the Captives' Yard (the pens and the thralls' Keep dread), the one captives building with no Job. That replaces three of the defaults: the work moves off the Thrall master, the Recruiter and the Inn; it is one Job pair in the Captives' Yard; and it opens by an upgrade the player clicks (D-0799).

## Decision

1. **Back to the pens (thrall to captive), free** (D-0856 point 1, unchanged).
   - A button on the thrall's card and the Pens screen. It needs a free pen and happens at once.
   - The unit keeps its identity, stars, skills (BASE levels and their XP) and traits. It loses its level and XP.
   - Its cell relic goes back to the stock. It frees the cell and its 0.5 of the manpower limit.
2. **One Job pair in the Captives' Yard, opened by a named upgrade the player clicks** (D-0799; the name, the tier and the price are the balancer's; Claude's name: Interrogation Room). Every building keeps one Job kind: the Torture Chamber its Thrall master, the Inn its Recruiter.
   - The **Warden** (mercs only) and the **Captive** slot beside it. The captive slot holds one captive from the pens (the one Job a captive can hold; it stays in the pens).
   - **The order**, set on the captive slot as the Forge's Type is: **break** (to a thrall) or **win over** (to a merc). The Warden works at the order's skill, as the Forger works at the Type's: **Intimidation** to break, **Negotiation** to win over (Claude's pick of the skills).
   - The player assigns both slots and the order, and can change them, until End week, as on any Job.
3. **Resistance** is the work the captive needs, by its star: the Forge's table, 1★ 1.7, 2★ 2.7, 3★ 4.3, 4★ 6.9, 5★ 11 (a half star midway). To win over it is × 1.5 (loyalty is harder to win than obedience).
4. **End week.** The Warden, home that week (not on the quest, a loan or a lesson), with a captive in its slot, puts its work against the Resistance. Work is that Job's ordinary work: the order's skill, the Yard's tiers, upgrades, gold levels and relic.
   - **Share** = work ÷ Resistance.
   - **Weeks it takes** = 1 + 11.25 × (1 − share), for shares from 20% to 100%. The captive gains 1 ÷ that many weeks of progress each worked week, and converts when its progress reaches 1.
   - At or over the Resistance: one week. At 80%: about 3.3 weeks, done at the end of week 4. At 60%: 5.5. At 40%: 7.8. At 20%: 10.
   - **Under 20%** the captive slot does not take the captive. It says what work it needs ("too strong for this worker: needs work 3.3").
   - The captive slot shows the forecast before the click, and the captive's card shows its progress.
5. **No gold fee.** The 50-gold thrall fee goes; the worker's weeks are the price.
6. **The cost is the Warden's week and its place** (a merc held on the Job); the Thrall master and the Recruiter work as before.
7. **Progress stays with the captive and its order** when it leaves the slot. Changing the order starts it over.
8. **Converting** needs a free cell (to a thrall) or a free Dormitory room (to a merc). With none free, the captive waits in its slot and End week warns. It joins counted against the manpower limit (0.5 a thrall, 1 a merc), warned before the slot is filled (D-0839, D-0840).
   - **A new thrall:** Lv 1, Terror. **A new merc:** Lv 1, Morale and a wage.
   - Both keep their identity, stars, skills (BASE levels and their XP) and traits.
9. **Both UIs.** The Warden and Captive slots show on the Captives' Yard card (GUI) and screen (text UI) like every Job, with the order, with the captive's progress and forecast; the Pens list each captive's slot and progress; the Job who-labels (D-0842) say "mercs only" and "captives only".

## Consequences

- This amends D-0428 item 7 (the instant upgrade, the fee) and its one-way rule. `design/mercs.md` "Captives and thralls" and `design/base.md` (the Captives' Yard's Job) follow this record.
- The numbers are the balancer's: the Resistance table, winning over's × 1.5, the 11.25 slope, the 20% floor and the unlock's tier and price. So are the auto-player's habits:
  - seat a captive when the forecast is short;
  - put a thrall back to the pens when over the limit with masters short;
  - buy the unlock and staff the Warden when a captive is worth it.
- A third way back under the manpower limit: dismiss a merc, sell a thrall, or send a thrall back to the pens. The over-limit warnings name it.
