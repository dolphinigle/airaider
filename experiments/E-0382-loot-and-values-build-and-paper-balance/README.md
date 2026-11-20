---
id: E-0382
title: The loot and values rework, built and balanced on paper overnight
date: 2026-11-21
status: running
type: sim
question: Built to the specs (captives.md, relics.md, loot.md; D-1094 to D-1099), does the re-derived paper table sum with no indicator and every new number traced to a formula or a key-table row?
verdict:
decisions: [D-1094, D-1095, D-1096, D-1097, D-1098, D-1099]
commit:
---

## Question

The designer settled the loot and values rework in concept (2026-11-20 and 21) and asked for it built and balanced overnight, verbatim: "go ahead and implement everything overnighta dn balance. REMEMBER TO BALANCE WITH MATH, DERIVE NOT GUESS. DO NTO FORGET THIS OTHERWISE THE NIGHT WORK IS WASTED." (D-1099 point 10). Done means: the engine follows the specs; `tools/balance-table.mjs --check` shows no indicator with the new loot, captive and relic rows in the table; a trace list gives every new number its formula; a fresh auditor recomputes it by hand. No benching (balance.md section 0).

## Setup

Branch `code/loot-build`, worktree `/home/irvan/airaider-loot`, cut from main 7926585cf. The coordinator (Claude, Opus) runs one Opus build agent at a time, in order:

1. The loot engine: the rarity draw, the loot table, the pull, item levels, the lootbox and its reveal, the War Room lean as row weight, the unlocks; quests pay half gold, half loot.
2. Captives (captives.md): the unit level as the top skill, the training formula, Obedience, the captive price, the Broker's Hall and its requests; the Inn's and the Captive Market's tickets with Effectiveness as increased rarity.
3. Relics (relics.md): a Material's value from its ticket, the Value quality, Craftsmanship from the Forger, relic requests.
4. The paper: the loot expectation, the fitted weights, the Prestige box rungs, the captive and relic numbers in `tools/balance`, applied.
5. A fresh audit of the trace list and the specs.

## Result

## Verdict
