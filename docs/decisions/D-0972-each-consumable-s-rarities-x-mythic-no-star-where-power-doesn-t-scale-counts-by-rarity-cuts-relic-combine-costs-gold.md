---
id: D-0972
title: Each consumable's rarities set; X-Mythic above Mythic; no star where power doesn't scale; counts by rarity; the ticket rerolls not planned, the Material consumables postponed; the relic combine costs gold; no selling
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inventory System artifact (https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd, v4) proposed:
- six rarity words, shifted by form (D-0971);
- each consumable's rarities;
- about 60 consumables a game.

The designer, 2026-11-18, verbatim (the first part, quest notes, went to FT-009):

> ...just put as notes for now, lets go back to the earlier. raise a skill star: random should also be uncommon, rare, epic, with legendary 5*.specific one should be bumped one tier higher. generic one also one tier higher, (so that 5* is above mythic, just put as X-Mythic or something). volatile should be as equal as specific rarity. -- for add a skill, 1* is rare, 2* is epic, 3* is legendary, 4* mythic, 5* ex mythic. volatile is 2* legendary, 3* mythic, 4* x mythic. skill xp: 5* legendary for specific. for random should be common, common, uncommon, rare, legendary. generic should add mythic after legendary. | tome of experience add 5* legendary. | attribute trade should not have star. just its an EPIC item. healing potion should be RARE and EPIC. reroll an attack should not have star, and just be EPIC. annul a skill good. -- ticket consumable should ignore the first two for now (say not planned). exalt should be 1* uncommon, 2* rare, 3* epic, 4* legendary, 5* mythic | reroll gender/race should be common sog ood already | material reforge postpone | relic combinator: no consumables, just require GOLD proportional to the relic average value. the roll is good. agree, no selling this for now.
> the rarities are wonky. common: maybe 50-100. uncommon: 30-60. rare: 15-30. epic: 5-15. legendary: 1-3. mythic: 1 in 20 games.

## Decision

1. **Seven rarity words:** Common, Uncommon, Rare, Epic, Legendary, Mythic, and **X-Mythic** above Mythic. X-Mythic is the designer's working name.

2. **Each consumable's rarities, by star:**

   **Raise a skill's star**

   | form | 2★ | 3★ | 4★ | 5★ |
   |---|---|---|---|---|
   | random | Uncommon | Rare | Epic | Legendary |
   | specific | Rare | Epic | Legendary | Mythic |
   | volatile | Rare | Epic | Legendary | Mythic |
   | generic | | Legendary | Mythic | X-Mythic |

   The specific form sits one tier above the random form, and the volatile form equals the specific form. The generic form sits one tier above the specific form. That is Claude's reading for its star range, which starts at 3★.

   **Add a skill**

   | form | 1★ | 2★ | 3★ | 4★ | 5★ |
   |---|---|---|---|---|---|
   | craft and martial | Rare | Epic | Legendary | Mythic | X-Mythic |
   | volatile | | Legendary | Mythic | X-Mythic | |

   **Skill XP**

   | form | 1★ | 2★ | 3★ | 4★ | 5★ |
   |---|---|---|---|---|---|
   | specific | Common | Uncommon | Rare | Epic | Legendary |
   | random | Common | Common | Uncommon | Rare | Legendary |
   | generic | Uncommon | Rare | Epic | Legendary | Mythic |

   **Every other consumable:**
   - **Tome of experience:** 1★ Common to 4★ Epic, plus 5★ Legendary.
   - **Attribute trade:** no star, Epic.
   - **Healing potion:** Rare and Epic. Claude's reading: Rare heals one injury, Epic heals all of them.
   - **Reroll an attack:** no star, Epic.
   - **Annul a skill:** Epic, as proposed.
   - **Exalt a ticket:** 1★ Uncommon, 2★ Rare, 3★ Epic, 4★ Legendary, 5★ Mythic.
   - **Reroll gender, reroll race:** Common.

3. **A consumable whose power doesn't scale has no star,** only a rarity word. This covers the attribute trade, the healing potion and rerolling an attack. It narrows D-0963's "every item has a star". Claude's reading: Annul and the gender and race rerolls carry no star either.

4. **Counts a game, by rarity:**

   | rarity | count |
   |---|---|
   | Common | 50 to 100 |
   | Uncommon | 30 to 60 |
   | Rare | 15 to 30 |
   | Epic | 5 to 15 |
   | Legendary | 1 to 3 |
   | Mythic | 1 in 20 games |

5. **Not planned for now:**
   - the heavy reroll (Chaos);
   - rerolling a ticket's stars or skills (Divine).

   **Postponed:** the Material consumables (Reforge, Lift, Add).

6. **The relic combinator uses no consumables.** It costs gold in proportion to the two relics' average value. Claude's roll for the new relic is approved.

7. **Consumables can't be sold,** for now.

## Consequences

- The artifact (v5) carries all of this.
- **Claude's numbers in the artifact:**
  - 5★ skill XP holds 5,000.
  - X-Mythic drops about 1 game in 100.
- **Stars of the scaling consumables:**
  - the attribute trade is one form, random and leaning to flatten;
  - Exalt's new lean is Maybe at 1★ and 2★, Probably at 3★ and 4★, Guaranteed at 5★;
  - Add a skill at 1★ rolls the whole curve.
- **Still open:**
  - whether a raise adds ½★ a use or sets the skill straight to its star;
  - the volatile raise's +1★ / −½★;
  - whether rerolling an attack keeps its move;
  - X-Mythic's final name and count.
