---
id: D-0118
title: Foe kits are dealt to the slot with one main attack; deciding synergy is passive sustain in small packs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-23: "Synergies etc. Nothing feels overly bullshit", and player skills can become enemy kits (two-handed foes). E-0012 found:
- Kits dealt from merc skills are safe (±15% threat). Spikes come from narrow reach times several attackers, not from hit size (`exp/x67`, `x8`).
- Round 2's dealer gave foes buttons that couldn't fire from their rank, 4-ability kits and role mixes. A blind judge read them as noise (`exp/r5-skin.md`). Round 3's dealer fixes closed that gap (`exp/q4-skin.md`).
- Mark-then-payoff pairs fire only 0.06-0.29 times a fight. They help readability, not difficulty.
- "Kill the carrier first" became a real choice only for a large passive heal on a back-rank body, and only in packs of 3 or fewer (−9.6 HP a fight; neutral in 4-packs) (`exp/q3-bosses-synergy.md`, `q3-verify.md`). Damage auras, a re-guarding Guard, a stunner with a cooldown and active heal cards did not make kill-first pay. An active heal card even makes a pack easier, because every heal is a turn not attacking.

## Decision

**Kit rules** (for every foe, however its kit was made):
- **Every ability is usable from the slot the foe stands in.** The foe also keeps a move for the ranks it can be shuffled into.
- 2-3 abilities per foe, including **one main attack sized to its role**.
- No heals on a Bruiser; no self-healing Guard without a taunt.
- Kits may come from merc battle skills (a two-handed foe uses two-handed abilities).
- At most one setup → payoff line per foe. A Mark is shown on the merc, and the payoff that uses it is always shown.

**Pack-level limits:**
- at most one healer, one stress dealer (Horror) and one stunner;
- at most one Guard, Marker, Payoff and Summoner;
- a Payoff only with its setup;
- a family twist (blood frenzy, say) only when the pack has a source for it.

**Synergy:**
- **Synergy that decides a fight is persistent state, not a two-step combo.** The clearest case: a passive sustain carrier (heals or shields its allies every round, on top of its own action), large in level units, on a fragile back-rank body, in a pack small enough to reach and focus.
- Damage auras (+15-60%) are threat. Price them; don't sell them as synergy.
- Active support cards on foes (a heal, a stun with a cooldown) are there for readability and story. They don't add difficulty.

## Consequences

- Carriers belong in hallway-size packs (D-0119), where killing them first is a real choice.
- The sim (Q3) disagrees with DD and with E-0003 on "kill the healer first", because an active heal card replaces an attack. DD's healers cost more than a turn's damage. That gets re-tested when foe heals are re-priced.
- Stress dealers as kill-first targets (DD's main case) are untested, because the sim has no stress layer across fights.
