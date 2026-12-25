---
id: E-0647
title: 'Reveals: loot, chests and "tickets", first concept drafts'
date: 2026-12-24
status: running
type: lab
question: What should the thing v5 calls a ticket be in v6, and which moments of getting loot are drawn first?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 2212): the concept art for loot and captives; "ticket" was a placeholder, suggest more RPG-like things; first drafts first, to see what to do first and later.

## Setup

- Facts from v5: `BoxReveal.tsx`, `pull.tsx`, `screens/Unknowns.tsx`, `screens/Reward.tsx`; [loot.md](../../docs/design/loot.md), [relics.md](../../docs/design/relics.md), [quests.md](../../docs/design/quests.md) "Tickets: Unknowns".
- Drafts, no mock: `compose.py` writes `prompts/d1-*.txt` and `jobs.txt`; `drawall.sh` draws five at a time on the Codex subscription. References: the accepted farm, fort and week screens; the recruit, the captive and the five-star recruit are finished v6 splashes (elf-man/survival-1, northerner-man/thrall-melee-1, dragonkin-woman/fire-1).
- Four ideas for the ticket, each unopened and opening: **a** under a cover (Hooded Stranger, Covered Cage, Wrapped Relic), **b** sealed papers (Letter of Introduction, Arrest Warrant, Relic Map), **c** keys (Inn Key, Cell Key, Vault Key), **d** fate cards (The Wanderer, The Prisoner, The Relic). All names are *Claude's* proposals.
- Ten moments: a find on a quest, the haul at home, the five chests, a chest waiting, opening, its contents, a recruit, a captive, a relic, a five-star recruit.

## Result

Round 1: all eighteen drawn. The page: https://claude.ai/artifact/EGg5MkaooEBEqux9RvSUgJ. Waiting for the designer's picks: what a ticket becomes, and the order of the moments.

Haiku's read: no serious mistake; every word and star count right, everyone adult, the people recognisable. Small slips: the stranger's face partly lit (a1), the captive's scarred eye looks open (m8).

**The loot drafts still open (2026-12-25, new account):** the covers, the recruit, the captive and the relic were settled in E-0650, so only six wait: the find, the haul, the five chests, a chest waiting, opening, its contents. `loot_page.py` builds `raw/loot-page/`; https://claude.ai/artifact/KFmaW5giDvY8AyfA62CZAb (slug `93d4616e-3a5c-4a5a-a2e7-fc5481802cd4`).

**Round 2, the lootbox (2026-12-25; points 2356, 2366).** In v6 a won box waits until the player opens it, one at a time. The designer: "go ahead and mock the lootbox, with only one openable at a time. also mock the lootbox screen list, rmb most of the time we only have at most 3 lootboxes", then "not mock, draw the starting concept arts first". `compose2.py` writes `prompts/l2-*.txt` and `jobs2.txt`; `api2.py` (E-0650's `api.py`) drew nine at High, $0.72. Three waiting boxes in the hall (a), a strongroom (b), a window over the fort (c), and one box alone; the box straining and bursting; what was inside on cards (a), in the chest (b), on the floor (c). The chests are round 1's five designs (`m3-chests`), still to be accepted. `loot_page.py` rebuilds the same page. Waiting for the designer's picks; *Claude's advice:* a for waiting, c for inside. **Picked (point 2372): what was inside on cards (a).** Open: where the boxes wait, the five chests.
