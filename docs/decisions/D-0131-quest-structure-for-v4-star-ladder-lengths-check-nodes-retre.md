---
id: D-0131
title: "Quest structure for v4: star ladder, lengths, check nodes, retreat and wipe pay, injuries, value-split rewards"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0157          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013, E-0012]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer ruled the quest frame (D-0122, D-0125, D-0126). The numbers and shapes were left to Claude ("injury traits up to you"; "pls consult darkest dungeon"). Claude showed the draft on 2026-10-24. The designer changed rewards, star rarity, length, who flips and wipe pay (D-0126) and objected to nothing else. E-0013 A (stars), C and C2 (economy) and the Darkest Dungeon research set the numbers.

## Decision

**Level and stars**
- **Level** is the foes' level. The board deals one quest at the roster's top merc level, one at the median, and one at the bottom (designer: "agree").
- **A star scales the threat budget about ×1.1:** budget × base(shape) × 1.1^(★−3). On-level win is about 96 / 92 / 86 / 76 / 65% for 1★–5★ (E-0013 A).
  - 1–3★ shows as more or bigger foes; 4–5★ as starred, modded foes.
  - A one-merc quest sets its single foe's star directly, because a lone foe doesn't follow the ladder.
- **Star odds are gated by Company Prestige** (designer: 3★ and above locked at first):
  - 3★ unlocks at Tier III, 4★ at Tier V, 5★ at Tier VII;
  - each new star starts rare;
  - odds by tier (1★ / 2★ / 3★ / 4★ / 5★, %):
    - I–II: 70 / 30 / 0 / 0 / 0;
    - III–IV: 50 / 35 / 15 / 0 / 0;
    - V–VI: 35 / 35 / 22 / 8 / 0;
    - VII–VIII: 25 / 32 / 25 / 13 / 5;
    - IX and up: 20 / 30 / 27 / 15 / 8.

**Length** (squad size together with level and stars, D-0126)
- **Three lines:**
  - **Short:** `FIGHT – CHECK – FIGHT`;
  - **Medium:** `FIGHT – CHECK – FIGHT – ??? – ROOM`;
  - **Long:** `FIGHT – CHECK – FIGHT – ??? – FIGHT – ROOM – BOSS`.
- **Squad size sets the choice:** 1–2 mercs Short; 3 mercs Short or Medium; 4 mercs Medium or Long.
- **The longer option's chance** is 0.3 + 0.06(L−1) + 0.1(★−1), clamped to 0.05–0.9.
- **Squad size is capped by Prestige:** 1–2 mercs at Tier I, 3 at Tier II, 4 at Tier III.

**Expiry:** 1–3 weeks, shown on the card.

**Check nodes**
- **One named skill,** drawn from the skills that fit the place (E-0013 B).
- **The engine picks the merc with the best chance** (D-0126).
- **Pass:** gold, a buff for the next fight, or a reveal of the next node. **Fail:** HP, stress, or a harder next fight. Each outcome is dealt by the engine and shown.

**Retreat and wipe**
- **Retreat** is open between nodes. It keeps the gold found so far (the share of nodes cleared), keeps any ticket already found, and adds +20 stress to every goer, Darkest Dungeon's number. Nobody is injured (D-0125).
- **Wipe:** 20% of the gold found so far (D-0126), and every goer is injured.
- **A merc downed in a fight gets an injury** (D-0024), even when the fight is won.

**Injuries**
- An injury is a trait with one effect. It lasts until treated at the Infirmary. An injured merc can still quest.
- **The twelve injuries:**
  - Broken Arm: 25% reduced weapon damage;
  - Cracked Ribs: 20% reduced max HP;
  - Twisted Ankle: −2 speed coins;
  - Concussion: −3 coins on checks;
  - Deep Gash: starts every fight Bleeding;
  - Torn Muscle: −3 STR;
  - Sprained Wrist: −3 DEX;
  - Ringing Ears: −3 INT;
  - Black Eye: −2 LUK;
  - Fever: 30% increased stress taken;
  - Bad Back: 25% reduced healing received;
  - Shaken: +10 stress at the start of every fight.
- A new injury is one the merc doesn't already have.

**Rewards: a value split** (the designer's "value" rule)
- Each quest has a value budget: V = P(L) × star factor × length factor.
  - P(L) = 100 × (1 + 0.25(L−1)) gold.
  - Star factors: 0.6 / 0.8 / 1 / 1.25 / 1.5. Length factors: Short 0.55, Medium 1, Long 1.8.
- **The engine first rolls the tickets that drop**, subtracts each ticket's value, and pays the rest in gold.
  - A boss always drops one ticket.
  - An extra ticket drops 20% (Short), 35% (Medium) or 30% (Long) of the time, +5% per star above 1★.
  - Tickets are 45% recruit, 55% material.
  - The floor star is ★−1 plus 0, ½ or 1 by length.
  - Tickets take at most 75% of V.
- **Drops show on the card before the pick,** as Darkest Dungeon shows its trinkets.

## Consequences

- design/quests.md is rewritten from this record. Prices: D-0133. Prestige: D-0130 and D-0134. Writing: D-0132.
- Checks no longer have a "who flips" choice, so D-0059's working note is replaced. The preview still shows the skill, so squad picking stays the puzzle.
