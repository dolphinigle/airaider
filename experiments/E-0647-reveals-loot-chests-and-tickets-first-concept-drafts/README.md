---
id: E-0647
title: 'Reveals: loot, chests and "tickets", first concept drafts'
date: 2026-12-24
status: done
type: lab
question: What should the thing v5 calls a ticket be in v6, and which moments of getting loot are drawn first?
verdict: "Accepted (D-1103 points 2379, 2381): a lootbox waits on the Warehouse's Lootboxes tab, is opened by hand in the foyer, strains and bursts, its finds turn over on cards, the best last; fifteen boxes, three a star. The ticket became the covers of E-0650."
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

**Round 3 (point 2373): the list in the Warehouse, three chests a star, and the opening to play.** `compose3.py`, `jobs3.txt`, `api2.py` at High, $0.75: `l3-ware-a-rows` (a Lootboxes tab on the Storehouse's screen, a row a box), `l3-ware-b-items` (an Items tab, lootboxes on top, items under); `l3-star-1..5` (three boxes a grade, cut out, the first the accepted design) and `l3-open-1..5` (the same, open, in the same places); `l3-finds` (gold, books, potion for the cards). Haiku: every word, number and star right, each grade richer than the last.

The opening, playable with the game's own sounds: `mock/art.py` cuts the art and sounds into `raw/loot-page/play/`, `mock/play.js` and `play.css` play it, `mock/shots.cjs <out> <box,..>` takes timed frames (`r4` = the list's 4-star row, `53` = 5 stars, third box). In order: the box drops into the hall with its weight; its stars ring in one by one up a scale; it strains, each knock sooner and higher than the last, light under the lid, a rising wind; a held breath of silence; the burst (flash, pillar, coins that bounce and stay, splinters); the finds fly out as face-down cards; they turn lowest first, gold counting up; the best comes forward, shakes in its colour, spins and lands with its rarity's tune. Strength and length grow with the star: about 4 s for a 1-star box of gold, 10 s for 4 stars, 13 s for 5. A click hurries it on. The page: Play it and Pictures, same link.

**Round 4 (point 2379): accepted, "loooks great. pls draw their concept arts now".** `mock/stills.cjs <out> <box> <moments>` stops the opening at its great moments; `compose4.py`, `jobs4.txt` paint nine pictures from those frames at High, $0.73: `l4-1-lands`, `2-strains`, `3-bursts`, `4-face-down`, `5-best`, `6-end` (a 4-star box), `7-five-bursts`, `8-five-best` (the dragon box), `9-only-gold` (a 1-star crate). The boxes went to `docs/img/concept-art/lootbox/boxes/`, the implementor's notes to concept-art.md (FT-118).

**Accepted (point 2381):** "all good. (A) (lootbox tab) for now. Yes warehouse required to open them." Ten pictures in `docs/img/concept-art/lootbox/`. Never answered from round 1: the find on a quest and the haul at home; they go with the mid-quest leftovers (concept-art.md section 7).

## Lesson

For a moment that must feel good, stills could not decide it: a playable animation with sound was accepted at first sight, and its own frames then made the best references for the paintings, so all nine came out right the first time. Objects drawn closed first and then "the same, opened" from that sheet keep their place and size to within a few pixels, so they can be animated straight away.
