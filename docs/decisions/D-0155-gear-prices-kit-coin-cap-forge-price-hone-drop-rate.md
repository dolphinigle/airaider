---
id: D-0155
title: "Gear prices: kit coin cap, forge price, hone drop rate"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0014]
sources: []
---

## Context

D-0135 left the coin cap's tuning and all gear prices to Claude ("on-level gear rarely bites"; gear ≈ 20–30% of spend). D-0133's forge line was a stand-in. E-0014 measured gear in the combat sim (A) and priced it in the C2 economy (B), each verified on fresh seeds.

## Decision

- **Coin cap:** a kit of level K caps battle-ability coins at **floor(13 + 1.5K)** (14 at K 1, 22 at K 6, 28 at K 10, 31 at K 12). On-level it trims 1–12% of flips by a coin or two and costs under 1 point of win rate.
- **Forge:** **F = 0.3 × P(kit level) × 1.3^(★−1)** gold plus the material (Lv 5: 60 / 101 / 171 for 1★ / 3★ / 5★; Lv 9: 90 / 152 / 257). Replaces D-0133's stand-in.
- **Material:** bought after a pull at 1 × its value at the pulled star (D-0133 unchanged).
- **Hone** (an uncommon quest drop, D-0152): working drop chance 0.11 × clamp((tier − 1)/4, 0.25, 1) per won quest (about 3% at Tier I, 11% from Tier V; about 6.5 per 80 weeks). Its gold cost per use waits on the designer's ruling on the failure rule (E-0014: at 1.5 P per use with destroy-on-fail it is almost never worth using).
- **Result** (sensible player, 80 weeks): gear about 20% of spend; Tier III / V / X at weeks 5 / 20 / 74, Tier X reached in 72% of runs; bank 1.7–2.1 weeks of income through week 60; wipe fix 2.56 weeks; spirals 1.0 / 4.6 / 0.1% (sensible / greedy / cautious), all close to D-0133 / D-0134.

## Consequences

- design/equipment.md carries the cap and prices; D-0133's forge line is replaced.
- Open (E-0014 Next): the hone's failure rule (designer); endgame supply of 4–5★ materials so D-0151's jackpot happens; a reason to upgrade the Mine and Merchant; dead mods to nudge in the balance pass; Tier X reach re-checked against the prototype's real combat.
