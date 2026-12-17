---
id: D-1102
title: "Playtest 2, continued: the inspector shows the attack; a skill's attribute on hover; every trait in the who row, painted trait icons; a lootbox waits for Open and holds the screen; Unknowns open on their screen only; quests easy 1 fight, medium and hard 2, nightmare 3"
status: accepted
date: 2026-11-22
decided-by: designer
supersedes: [D-0750]
amends: [D-0644, D-0604, D-0750, D-1099, D-1100]
superseded-by:
evidence: []
sources: []
---

## Context

The designer's NEW GAME playtest after D-1101. The designer, verbatim: "ok game is pretty good. Core issues to iron in v5 after this: enemy design, event design."

## Decision

1. **Next for v5 (after this): enemy design and event design** (NOW.md).
2. **The right-click card (the inspector) shows the merc's attack**, its attack tile as on the full card. The designer, verbatim: "right clicking a merc and showing its card should also show its attack."
3. **A skill's attribute shows on hover** (its STR / DEX / INT / CHA / CON), on every skill chip and every skill lean (the Unknowns screen's included). The designer, verbatim: "still can't hover over skills in unknow menu to know what its STR/DEX alignments are."
4. **Every trait sits in the who row, next to the gender and background** (the full card, the inspector, the captive and Stranger cards); the block below keeps the injuries. **The trait icons are painted** (OpenAI images, 3x3 sheets, one pass, no re-roll; its experiment record). The designer, verbatim: "you want to put the traits all above, next to ghe dner and backgrounds. and you can use openai api key to generate images for the icons to make them look a lot nicer, as usual 3x3. as this is for v5 dont reroll."
5. **A lootbox waits, closed, for Open, and holds the screen until it is done** (no auto-open; nothing else on the screen answers, the keyboard included). The designer, verbatim: "prestige reward with lootbox is weird. i think when you receive a lotobox you should press "open" first instead of it auto opening." / "(the screen should not allow you to do anythign else other than that)".
6. **The Unknowns open on the Unknowns screen only**: the Market and the Reward screen no longer reveal (the Market links to the Unknowns screen; the Reward keeps the met Strangers' hire, keep and let go). Both UIs (the engine lists the reveal there only). The designer, verbatim: "pls remove all buttons taht allow you to open unknowns from anywhere except the unknown screen". Amends X2's multi-pull at the Market.
7. **Quest lengths: easy 1 fight (the boss) with a skill check before it, medium and hard 2 fights, nightmare 3** (checks: easy 1, medium 2, hard 1, nightmare 1). Each quest's enemy budget (the whole quest's foe, D-0604) is unchanged, split over its fights. Amends D-0644. The designer, verbatim: "for easy quests, just make it a skill check and boss battles. in general, lets make easy = 1 fight, medium and hard = 2 fights, nightmare = 3 fights." A small sim while the designer plays: easy cards' shown odds 98% -> 97% on the auto-player's states.
8. **A week with no quest sent no longer eases next week's board** (the board is at the world level; retires D-0750's one level a skipped week). The designer, verbatim: "remove the \"level of quest go down by 1\" when you do nothing. you can control the level if too high by reducing prestige enough." Both UIs (the End week line and the board's "eased" note are gone).
9. **A Prestige box rung's reveal opens with its milestone** ("◆ Prestige N reached", the standing, the box's star), then waits for Open (point 5). The designer, verbatim: "lootbox obtained for prestige appears mysteriously without the usual \"your prestige tier is achieved and got a lootbox\" screen, probably got overridden or something". The cause: a box rung never made a rung popup (only the ladder's rungs do), and the box's reveal shows before the week's popups.

10. **A trait's Morale is halved:** `TRAIT_SHARE` 10% -> 5% of the Morale to the merc's next level a point, so the ±2 traits (Sanguine, Depressive) give ±10% and the ±1 traits ±5%. The designer, verbatim: "seems like some traits are too OP, specifically the ones that increre or drop morale by 20%??? thats huge?????" / "yes halve trait morale." Now the designer's tunable (was Claude's, D-1054).
11. **The Forge's Effectiveness does nothing for now** (its tier steps and upgrades raise it; no output reads it; the relic's value keeps its small bonus from the upgrades bought, D-1099 point 12). The designer, verbatim: "forge effectivness dont do anything for now its fine."
12. **A purchase's Prestige hold keeps reading the Prestige held at the end of each tier's peak** (2 / 3 / 10 / 23), Claude's choice on the designer's "purchase prestige hold can read its up to u": a tier's purchases are bought through its peak level, so the held at its end is what covers them; reading the peak row itself (1 / 2 / 8 / 24) would make a T1 purchase hold 1, Prestige nearly free in T1.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
