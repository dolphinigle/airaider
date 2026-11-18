---
id: D-0126
title: "Quest rewards: gold plus recruit and material tickets; a weekly merchant; rarer high stars; length from size, level and stars; checks auto-pick the best merc"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
amends: [D-0122]       # backfilled 2026-11-18 from the text
superseded-by: D-0270          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer's response to Claude's E-0013 quest proposal (stars, node lines, check nodes, retreat, injuries, week costs, recruit gacha at 3 P).

## Decision

The designer, 2026-10-24 (quotes trimmed to the rulings):

- **Losing is painful.** "we'll eventually have a permadeath mode."
- **Higher quest stars are a lot rarer**, not equally common. Base buildings that raise their spawn rate come later, outside v4.
- **Recruit tickets are a reward.** A ticket is a gacha pull for a recruit. Rarer tickets guarantee a recruit of at least a given star, in half-star steps.
  - **Material tickets** work the same way, for v4.
  - **Every ticket carries a free-form line** the AI writes ("Rescued from a dungeon in xxx", "A famed archer you met in xxx"), so the gacha keeps its flavor.
- **Tickets replace the gold recruit gacha** (amends D-0122).
- **A merchant restocks every week.** It sells, among other things, low-rarity tickets. High-star tickets come only from quests.
- **Gold is still needed after the pull:** to hire the recruit, and to buy the material. **Forging** a material into a merc's gear costs gold too. These are gold sinks.
- **Length comes from squad size together with quest level and stars,** not from squad size alone.
- **Level spread:** agreed (one quest at the top merc level, one at the median, one at the bottom).
- **Checks pick their merc automatically:** the one with the highest chance. The player doesn't choose.
- **A wipe keeps 20% of the pay found so far.**
- **Injury traits:** Claude's call.
- **The sinks must be real.** "pls consult darkest dungeon, it is good."
- **Every reward has a value**, so reward math adds them up: "you need to come up with a way to "value" tickets/materials so your reward math can just add the values up together."

## Consequences

- E-0013 redoes the economy:
  - item values;
  - the reward budget split into gold and tickets;
  - merchant stock and prices;
  - hire, buy and forge prices;
  - star rarity;
  - length rules.
  Darkest Dungeon's price ratios are the reference.
- The writer's run call adds one line per dropped ticket.
- D-0059's "who flips" choice is gone. The preview still shows the skill, so squad picking stays the puzzle.
