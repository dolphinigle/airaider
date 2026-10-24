---
id: D-0115
title: "Foe math follows Darkest Dungeon: flat foe hits, foe HP grows with level, heals and shields capped"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0178            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0012 needs foe numbers that make fights "hard but winnable" at every level, modeled on Darkest Dungeon (DD). The designer, 2026-10-23: "for all the decisions pls just decide yourself. but rmb: darkest dungeon combat works and we want to model after it if you are unsure."

Two math shapes were calibrated and verified on fresh seeds (`exp/q1-calibration.md`, `exp/q1-verify.md`):
- **Ours (rounds 1-2):** the level slope sits on foe damage, because merc heals grow faster than merc HP (17% → 28% of max HP).
- **DD's:** a foe hit stays a flat share of hero HP, so about 6 hits down a tank at every tier. Foe HP grows faster than hero damage, so fights run about 20% longer at the top. Heals stay about 14-19% of max HP (`research/dd-encounters-and-math.md` A.3-A.5).

Both meet the quest, boss, spike and team-design targets. The DD shape keeps a foe hit flat (5.8-6.1 hits to down a merc at every level, against 5.7 → 4.2 in ours), spikes a third as often, and fits D-0069 ("foes scale by HP"). Its one miss is boss fight length at Lv 8-10. That miss mostly counted a winning 13-round boss fight as a "slog", although bosses are sized for 6-10 rounds. Counted past 15 rounds, it is under 1% of fights. The heal cap is the lever that matters (removing it adds 10 quest points); the shield cap matches it.

## Decision

The foe math follows DD:
- **A foe hit is a flat share of merc HP:** F(L) = 0.22 × mercHP(L), with no level slope on damage.
- **Foe HP grows with level:** H(L) = 2.6 × M′(L) × (1 + 0.015 × (L − 1)), where M′ is the expected hit of a merc's best equipped attack. Fights at Lv 10 run about 14% longer than at Lv 1.
- **Foe HP follows DD size classes:** small foes die to about 1-2 merc attacks, mid front-liners to about 4, a Brute to about 8-9. Role weights: Fodder 0.5, Skirmisher 0.6, Striker, Caster, Horror, Marker and Healer 0.7, Summoner 0.8, Payoff 1.2, Bruiser 1.7, Guard 1.9, Brute 3.5.
- **A merc heal or shield gives at most 15% of the target's max HP** (an area heal half that). DD's healer does about the same.
- **A boss has 1.5 packs of HP,** and its actions hit at 0.8 × F. DD's 2 packs made boss fights drag at every tuning.
- **Damage order:** attacker multipliers, then the cap against the target's own max HP (40% for a hidden hit, 50% for a shown one; shown hits never crit), then defense and guard reductions, then shields.
- **Status landing:** a status lands on a skill flip with at least 1 head (D-0069's working threshold).
- **Targets the sims hold the math to:** quest 60-88% (the designer, 2026-10-24: 82-88% is fine), boss 70-85% when reached, a regular fight 15-35% of squad HP over 3-5 rounds, a boss 6-10 rounds, fewer than 2% of regular fights past 12 rounds, and fewer than 2% of boss fights past 15 rounds. A regular fight is won about 99% of the time; the danger is attrition and the boss (DD's shape).

## Consequences

- Foe stars, mods, bosses and encounters (D-0116 to D-0119) are priced on this math.
- `docs/findings.md`'s bullet on a damage slope is replaced by this one.
- Still failing, for the balance pass:
  - at Lv 1, smart play beats naive play by only +17 to +24 quest points (target ≥ 30);
  - at Lv 10, a squad 2 levels under still wins about 47% (target ≤ 40%), because late merc levels are worth only ×1.09 power. The merc curve stays as it is for now.
- Gear (NOW step 5) changes merc power, so this calibration gets re-run once gear exists.

## Options considered

- **The level slope on foe damage (ours):** it passes the boss-length line at Lv 8-10, but a foe hit grows from 1/6 to 1/4 of merc HP, and it chases heal growth instead of capping it. It is kept as the fallback.
- **DD's 2-pack boss:** boss fights run 8-10 rounds and 8-26% of them drag, at every heal cap and slope tried.
