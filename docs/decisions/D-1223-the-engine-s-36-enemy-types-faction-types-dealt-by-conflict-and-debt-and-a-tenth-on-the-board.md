---
id: D-1223
title: The engine's 36 enemy types; faction types dealt by conflict and debt, and a tenth on the board
status: accepted
date: 2026-12-02
decided-by: claude        # the implementation of D-1218 and D-1219 (docs/design/enemy-art.md section 6); every choice below is Claude's, flagged
supersedes: []
amends: [D-1218, D-1219]
superseded-by:
evidence: [E-0433]
sources: [design/foe-archetypes.artifact.html, design/enemy-art.md]
---

## Context

D-1218 grew the enemy types from 22 to 36. D-1219 deals the nine faction types mainly in faction quests. The game still had the 22 old types. The handover (`docs/design/enemy-art.md` section 6; D-1103 points 885, 886) lists the engine work, which was built alongside E-0433's art run.

## Decision

**What the decisions fix, now in code:**
- **36 types:** `v5/src/engine/data/foes.json` `types` holds the 36 of the Foe Archetypes page (`npm run port-data` from the page's `TYPES`), with `faction: <race>` on the nine faction types.
  - The six neutral types have `resist: null, weak: null`. The engine already read null as none.
  - All 22 old names are among the 36. Some of their pairs moved.
- **Spirit as a Weak and Resist element:** the fight code already treated Spirit like the other five. The one exclusion, Unknown's dealt pairs, is removed: Spirit can now be one of the pair.
- **Golems hit as `stone`** (`FOE_MATERIAL`). The other new types are `flesh`.

**Claude's choices (flagged for the designer):**
1. **Faction types on the ordinary board:** each draws `P.quest.factionFoeWeight` = 0.1 of an ordinary type's weight, about 3% of ordinary cards. Slavers have no faction and draw as an ordinary type.
2. **Faction quests:**
   - A faction quest from a running military conflict names the other side's faction type outright. The code has no other favour-losing quest: that one lowers the other side's favour.
   - A debt raid fields the debtor faction's own type, or Soldiers when there is no faction.
   - A faction's own card never draws its own type.
   - A named foe (conflict, debt, raid) is never redrawn.
3. **Stand-ins (`STAND_IN` in data/foes.ts),** used only while a type lacks its own art or LOCATIONs, so each switches off by itself once the type's art exists:
   - Western Kingdom, Northern Jarldom, Eastern Empire and Dragon Throne: Soldiers.
   - Orc Horde: Greenskins.
   - Wolfkin Tribes and Elven Woods: Tribesmen.
   - Catfolk Bazaar, Southern Isles and Slavers: Bandits.
   - Zombies: Skeletons. Devils: Demons. Celestials: Inquisitors. Golems: Gargoyles.
   - Spirits: Ghosts. Spirits had archetype sheets but no type sheet, so their quest posters showed no foes.
   - The art falls back in this order: the type's own archetype sheet, then the stand-in's archetype sheet, then the type sheet (its own or the stand-in's).
4. **Foe names:** a faction name stays whole ("Southern Isles Sniper").
5. **New epithet words** for the 14 types new to the deal (Gravebane, Golembreaker, Jarlbreaker, ...).
6. **Art families:** Zombies Undead, Golems Construct, Devils Eldritch.
7. **port-data strips bracketed point citations** from the page's text. The Slavers look carried "(points 245, 290, 876)" into the quest AI prompt.
8. **A v76 sheet's scale:** a sheet cut by E-0433 carries `drawnCm` in `foe-arch.json`, so the actor scales by the Haiku height read, as a regenerated merc set does (D-1215), not by the alpha box.

## Consequences

- **Not yet in code:**
  - The 13 new types fight at their stand-in's LOCATIONs until their own 130 are drawn (D-1218).
  - Only military conflicts make faction-against-faction quests. Trade and intelligence conflicts deal offers.
- **For the designer:** D-1219 says debt raids come while favour is below 0. The code's Debt Collectors still come at favour −10 or below (`P.factionDeals.debtLine`), left as it is.
- **Fallback wording:** some AI-off text reads oddly with a faction name ("Western Kingdom gather near ...", the debt hook's "has sent soldiers"). The words only; the foes are right.
- **Checks:** typecheck clean. The full suite passed: 1,353 passed and 63 skipped. New tests:
  - `test/foe-art-fallback.test.ts`: every type and archetype resolves to a sheet that exists.
  - `test/faction-deals.test.ts`: a conflict quest fields the other side's type; the deal's rarity is pinned.
  - Seeded tests moved with the changed draws.
