---
id: D-0456
title: "T1 build readings: the five basic rations, the floor, the Drink ladder and the Medicine shortage (D-0449 to D-0452)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage T1 of the night build puts the designer's accepted D-0449, D-0450, D-0451 and D-0452 into the engine and the text UI: the five basic needs always on as rations with no building, the floor on the access checkboxes, the Drink leave ladder with no forage grace, the Medicine shortage and the starting stock. The decisions leave some engine details open; these are the engine's readings. Every number is a placeholder in params.ts (`P.start.stock`, `P.food`) for the balance pass. The designer also said "ignore OLD SAVES": no migration is written for these shapes.

## Decision

**Rations (base/week.ts `baskets`, `consumeNeeds`):**
1. A merc's basic need whose core building is not serving this week (unbuilt, dark, or built with nobody home) still draws its ration: the basket Q (D-0302) of the need's tier-1 good (`RATION_GOOD`: vegetables, water, wood, linen, herbs), whatever the access ticks (before the building the tier-1 good is the need's only good, so the floor keeps it on anyway; a built but unstaffed hall falls back to it so an unticked tier-1 good never starves a merc). A ration scores no Morale (`Merc.needs` has no entry). Once the building serves, the basket is D-0300's as before (served items, access, Morale).
2. D-0307's Food penalty stays as shipped: it applies when a merc has no Food Morale, so before the Mess Hall serves a fed merc still takes it ("stays as it is", D-0449 item 3).
3. "Fed" and "watered" read the basket's consumed goods: a durable (Woodenware, Pottery, Glassware, tools; `P.base.durableGoods`) is drawn at its rate but never counts toward being fed (D-0439 item 1, widened to Drink).

**The floor (D-0450; base/week.ts `accessLock`):**
4. The floor counts consumed goods only: a merc must keep one non-durable good of each basic need on among the need's tab goods (its served items once built, else its tier-1 item). A good shared by two needs is held by either.
5. A locked good has no untick choice listed, as a blocked node has no buy (ARCHITECTURE rule: every listed choice is accepted); both UIs grey it with `accessLock`'s reason (the CLI's `[#]` on the tab, the GUI's disabled checkbox with its title), and `access` itself refuses it with the reason.

**The Drink ladder (D-0449; roster/hunger.ts):**
6. `Merc.thirst` beside `Merc.hunger`, the same `P.food` ladder; the leave order reads the longer streak of the two; the cause is the need that reached `leaveAt` (Food first): `roster.fallen` cause `'thirst'`, the report line "Drink was short 3 weeks in a row". The Week plan's fix for a Drink warning is the Tavern once built, else the Stock.

**The Medicine shortage (D-0451; roster `homeComing`):**
7. "All of the Medicine need's goods" is every good of the ledger's Medicine items (herbs, bandages, salve, planks, potion, iron tools, spirits, medicines, holy essence, steel tools; stock.ts `MEDICINE_GOODS`), checked at step 2, after the quest's goods are banked. With all of them at zero, each squad member keeps its run's end HP as `Merc.wound` (HP short of max), a merc already wounded keeps its wound, and `Merc.hp` reads max less the wound (`restHp`) through the week's turn and a level-up, so the start HP, the shown odds and the squad picker read it. The first week with any Medicine good in stock heals everyone fully.
8. The Week plan and End week warn whenever every Medicine good is out (the squad would not heal); the report line names the wounded only when someone is.

**The starting stock (D-0452):** vegetables 1.8 and water 1.8 (about 4 weeks of the starters' 0.45 a week: out first), herbs 3 and linen 3 (about 7 weeks), wood 9 (the 6 build wood plus about 7 weeks of the Hygiene ration).

**The text UI:** a `Rations:` header line on every screen (`rationView`: each basic need's goods, stock, this week's expected change and weeks left while planning), the Needs screen's ration state per need, the locked `[#]` goods, the HP and wound on the merc line and the squad picker.

## Consequences

- No save migration: an old save's `base.fedSince` is left unread; `upgradeSave` is unchanged.
- The auto-player only had its forage-grace reads removed (the food base is due from week 1) and skips a locked access good; it does not yet make water, linen or herbs, so 40-week auto-runs lose many mercs to thirst (stage T2's habits). The early quests' lean toward the ration goods (D-0452 item 3) is left to the balancer.
- Design pages loop.md, base.md, mercs.md, balance.md, quests.md and prestige.md now mark D-0449 to D-0452 as built.

## Options considered

- Listing the locked untick with a `preview.locked` reason: rejected, it breaks the engine contract that every listed choice is accepted.
- Medicine "out" as Herbs only: not taken; the task and D-0451's reading name every Medicine good.
