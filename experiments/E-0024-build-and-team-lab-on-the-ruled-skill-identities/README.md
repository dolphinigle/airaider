---
id: E-0024
title: Build and team lab on the ruled skill identities
date: 2026-10-28
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Built from the ruled skill identities (page v107), which merc builds and 4-merc teams work, which fail, and what does that say about the skills?
verdict: Front-line plus pike plus back-rank caster plus healer teams work; rank-1 crowding, pulls feeding Shooting, and lone support picks fail; Mark payoffs and Shocked+Strength need watching   # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The identity pass is done (D-0286 proposed): every skill has a theme, home ranks and key cards, and the redesign wants kits that lack something so teammates fill it. Before the card redesign in the engine, check on paper that real builds come together: that s## Setup

The planned workflow (four lens drafters, adversarial reviewers, synthesis) was stopped before any agent finished, because the designer was short on tokens. Instead Claude did one quick solo pass on paper, from the skill digest (`skills-digest.md`, `dump.mjs` here) and the D-0286 rulings. No reviewer checked it.

## Result

Works:
- **Pike wall:** a front holder (Weapon and Shield + Defender), then a pike (Polearm + Warfare), a caster (Lightning Magic + Leadership) and a healer (Holy Magic + Doctor). Hold the Line's Block on ranks 1–2 loads Impale without spending the pike's turn, and Polearm's Hook and Long Thrust cover the back ranks.
- **Mark chain:** markers (Saboteur Expose, Warfare Single Out, Shooting Marking Shot) feed many payoffs (Target Strike on Polearm and Dual Wield, Shoot the Marked, Hunt the Marked).
- **Self-debuff and cleanse:** Two-handed's Uppercut Swing and Berserk's Rage, with Holy Cleanse behind them.
- **Stealth with Riposte:** Hide leaves a Weapon and Shield front as the only target.
- **Carousing on a damage merc** (Two-handed + Carousing): its selfish buffs feed the merc's own swings.

Fails:
- **Rank-1 crowding:** Unarmed (from 1, hits 1) next to Two-handed's rank-1 cards (Uppercut Swing, Wide Cleave): one of them stands in rank 2 with dead cards.
- **Pulls against Shooting:** Yank, Hook and Saboteur pulls bring foes into rank 1, which Shooting can't hit. Pullers belong with short-reach heavies, not marksmen.
- **Polearm in rank 1:** most of its cards are used from 2–3.
- **Support as both halves of a merc** is ruled out (the weapon or magic rule). A support skill paired with a weapon from the wrong ranks (Shooting + Martyr from 1–3) splits the merc.

Watch:
- **Shocked + Strength:** Embolden or Strength on a big hit cashes Shocked for the whole multiplied hit.
- **Mark payoffs everywhere:** about eight skills mark or pay off Marked, so it risks becoming every team's default plan.
- **Cleanse's Blessed+ for each removed token:** paired with self-debuffers it is a cure and a buff at once.

## Verdict

The kits fit together the way the redesign wants (each lacks something, and teammates fill it); the clashes are rank clashes, not theme clashes. Open for the designer: whether pullers should also push (so Shooting gets a partner), and whether Mark needs a cap or fewer sources.
