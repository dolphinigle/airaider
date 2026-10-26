---
id: D-0270
title: "Hiring and taking a material are free; the Merchant sells rarer tickets each Prestige tier"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0126, D-0133, D-0176, D-0216]            # e.g. [D-0003]
superseded-by: D-0273          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playtesting 2026-10-26: "recruitment should NOT cost gold, same as mining. During my playtest, recruitment costing gold causes weird issue in that i cant make a reliable second team. Gold use for FORGING, HEALING, and STRESS RELIEF is probably enough. should just make merchant stocks somewhat rarer items so it becomes an actual gold sink (rarer = higher stars, each prestige tier makes higher star items more likely there)."

## Decision

Everything in D-0126, D-0133, D-0176 and D-0216 stands except:

- **Hiring a pulled recruit is free.** A pull still waits until the end of the next week, and the Barracks still cap the roster.
- **Taking a pulled material is free** too. Claude's reading of "same as mining": the designer's list of gold uses (forging, healing, stress relief, plus the Merchant) leaves out buying materials. Revert this half if that reading is wrong.
- **The Merchant's tickets are the gold sink.** Stock stars are rolled on odds by Prestige tier, and every tier makes higher stars likelier, up to 5★. High-star tickets are no longer quest-only. Prices stay 2 × value, so a high-star ticket costs a lot. It still always stocks one plain 1★ recruit ticket (the lock-out rescue).
- Working odds (Claude), 1★..5★ by tier: I 45/40/15/0/0 · II 35/40/20/5/0 · III 25/40/25/10/0 · IV 15/35/32/15/3 · V 10/30/33/20/7 · VI 5/25/35/25/10 · VII 0/20/35/30/15 · VIII 0/15/30/35/20 · IX 0/10/30/35/25 · X+ 0/5/25/40/30. These replace the old caps (recruit ≤ 2★, material ≤ 1.5★, +½★ at V and VIII).

## Consequences

- Gold goes to forging, the Infirmary, the Tavern, building levels, Legendary Prestige tiers and the Merchant.
- A 30-week auto-player run (6 seeds) after the change: Infirmary and Tavern 75% of spending, forging 13%, the Merchant 7%, building levels 6%; about 55 gold held at week 30. The auto-player buys only plain tickets, so the Merchant's share in real play is untested. The ×1.6 sink scale (D-0264) was set while hiring still cost gold, so the balance pass should revisit it.
- Merchant prices (2 × value × 1.6), recruit ticket 1★..5★: Lv 1 64/108/183/309/522, Lv 5 90/151/256/432/731; material ticket: Lv 1 48/81/137/232/392, Lv 5 96/162/274/463/783.
