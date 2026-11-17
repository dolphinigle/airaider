---
id: D-0970
title: Consumables is the name; the Warehouse's key event gives a free one; rarity words by star, 4★ the rarest and 5★ legendary; consumables rare enough that using one is never a chore; the five sources; images later
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inventory System artifact (https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd), the key decision document for the Inventory, proposed:
- the name Items;
- a free healing potion when the Warehouse is built;
- an Inventory screen.

The designer asked whether "items" is ambiguous. Claude answered yes:
- it clashes with relics, since a merc has an equipped relic slot;
- "currency" clashes with gold and Prestige;
- Claude recommended **Consumables**, which are used up when used, and which also cover FT-015 battle tonics and FT-016 base buffs.

The designer, 2026-11-17, verbatim:

> consumables good name. when it open should instead spawn an event next week like market that give a free consumable instead. inventory ui is w/e since its prototype. we want images for each image later (with openai later) once we fully have all items, for now use placeholders or you can use openai a few calls snice its ver cheap on batc mode (have it draw 9 tiles at a time, as usual). items should be sufficiently rare / valuable so using them isnt a chore. rarity principle: 4* is the rarest. 5* is LEGENDARY so appropriately extremely rare, especially for the item that upgrades unit stars (probalby 5* is just mirror of kalandra tier of probalby-not-ever-seeing-it). this is to keep new recruits exciting. for getting items, theyre basically from hard/nightmare quests, request boards, prestige tier reawrds, events, and staffed market. for each item, pls add its rarity, eg "common" "uncommon", etc. until "legendary".

## Decision

1. **The name is Consumables.** They are kept in the Inventory. "Currency" is not a player-facing word for them.
2. **The Warehouse's opening gift is a key event.** The week after the Warehouse first stands, an event gives one free consumable, the way Market Day does for the Market (events.md, key events: once a game). There is no free consumable at build.
3. **The Inventory screen is whatever is plain enough for a prototype.** Its layout is not a design question now.
4. **Images come later, with OpenAI, once the full list exists.** Until then, use placeholders, or a few OpenAI Batch calls at 9 tiles a sheet, as usual.
5. **Consumables are rare and valuable enough that using one is never a chore.**
6. **The rarity principle:**
   - 4★ is the rarest regular tier.
   - 5★ is Legendary and extremely rare, above all on the items that raise a skill's star. The 5★ raise is the Mirror of Kalandra tier, one most games never see. This keeps new recruits exciting.
7. **Every consumable shows a rarity word,** from Common up to Legendary.
8. **The sources:**
   - hard and nightmare quests;
   - the request board (the Contracts Office);
   - Prestige tier rewards;
   - events;
   - the staffed Market.

## Consequences

- The artifact is updated to match: Consumables, the key event, the rarity words, each consumable's rarity, and the sources.
- **The rarity words are Claude's,** one per whole star:
  - 1★ Common;
  - 2★ Uncommon;
  - 3★ Rare;
  - 4★ Epic;
  - 5★ Legendary.
- **Consumables come in whole stars only** (Claude's), so the star and the rarity word are one scale.
- [docs/design/currency.md](../design/currency.md) keeps its file name, because accepted records link to it. It is retitled for consumables.
- Still open: how many of each rarity a game hands out (FT-010 step 3).
