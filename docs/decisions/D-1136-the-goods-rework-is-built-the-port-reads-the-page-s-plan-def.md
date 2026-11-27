---
id: D-1136
title: The goods rework is built: the port reads the page's PLAN, DEFAULT and BLD; Quarters, required materials by line, the nine relic Types
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the design is the designer's (D-1103 points 507-607, D-1135); these are the build's implementation choices
supersedes: []
amends: [D-0300, D-0427, D-1122]
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 points 507-607 settled the real game's goods (112 goods, 16 production buildings, seven merc needs with Quarters, the thralls' 2/4/4/4 options, 98 toggles, the building materials, the faction goods, the nine relic Types) on the Production Chains page (`docs/production-chains.html`: `PLAN`, `DEFAULT`, `BLD`; D-1135 made the Buildings tab the one source). The v5 port still read the page's old v5 arrays. This build puts the page's content into the v5 prototype. **No balancing**: every number the new content lacks is a placeholder for the paper pass that runs next (listed below).

## Decision

**1. The port reads the design tables.** `v5/scripts/port-data.mjs` builds `ledger.json` from `PLAN`, `PERISHABLE` (new, beside PLAN), `DEFAULT` and `BLD`. Field names the engine reads are kept (`goods`, `needs`, `dreads`, `buildings`, `buildMaterials`); new: `quarters` (the pools, 2 picks a tier), `toggles`, `materialLines`, `notMade`, a card's `opens`. Gone: `gather`, `make`, `prestige` (the Prestige toggles are ordinary building toggles now). A need row's label is DEFAULT's label or its good, capitalised ("Hot bath", "Soup"). A need building's T1 goods come with Build and every later need good is a toggle at its tier (as before); a production building's Build gives its BLD good and every other PLAN good is a yield upgrade at its tier. The page's v5 arrays (GATHER, MAKE, BUILD_MATERIALS, GOOD_TIER, the old PERISHABLE, NEEDS, TERROR, PRESTIGE, BUILDINGS) are removed; the page still renders every tab (checked in node with a stub DOM). The port also regenerates `foes.json`, which would add the foe page's new Slavers type: kept as on main (not this build's).

**2. The goods.** The 112 goods of PLAN. Renamed everywhere code or data names them: iron ore → ore, spirits → moonshine, belts and clasps → buckles (params' tile skill gates, glyphs, the GUI's icons; the old picture files are reused through an alias). Strong fertilizer is gone. `notMade` goods (winterwear) are left out of the default company's game (`data/index.ts`: no good, no Tailor yield, no faction good). Perishable (Claude's, point 606): v5's list plus eggs, soup, grog, mead and mulled wine; jerky and preserved food keep (point 517's slower decay). New goods have glyphs in both registries; the Food group (`stock.ts FOOD_GOODS`, the top bar, the winter halt) gains eggs, soup, jerky and preserved food.

**3. Seven merc needs.** `NEEDS` gains Quarters, served by the Dormitory, which is now housing AND a need building (`tree.ts hasEff`): Effectiveness from its tier steps, a building relic slot (Furniture, the slot table), gold levels, its Quarters toggles (furniture, cushions, luxury furniture at T2-T4) and portions nodes, the Maid (Athletics, 1, BLD) whose place opens at tier 2 like every Morale building's (`P.base.placeTier.Dormitory` 2, Claude's), and its rooms and room relics kept. The Prison stays housing only. Quarters starts at zero stock (hides are not in the start stock) and has no unmet penalty. Each merc's own goods: 2 a tier at T2-T4 from `DEFAULT.luxPool`, dealt when the unit is made from a hashed stream (`roster dealQuarters`, no s.rng draw), stored on `Merc.quarters`. **The AI's pick from the bio is not built** (the AI-off deal stands for it). A tier's picks are served once that tier's fixed Quarters item is bought and lit (whatever its toggle), each an item of its tier, drawn only while the stock holds the good and the merc has it ticked: optional extras. Both UIs' merc cards list them (`week/views quartersPicks`, `quartersText`). Entertainment's no-good rooms (the Den, the Brawling Cage, the Theatre) are gone with the data; the Common Room has one Entertainer.

**4. Buildings and Jobs from BLD.** The Brewery (Brewer, Roguery), Scriptorium (Scribe, Lore), Atelier (Artist, Artistry), the Librarian, the one Entertainer, the Trafficker on Leadership, and every other Job as BLD says. The new buildings have research nodes in `docs/research-mock.html` (the Brewery and Scriptorium under the Farm, the Atelier under the Scriptorium; the Smithy moved under the Mine, the building that makes its first input, the section's rule), names, step names and icons in `names.ts` (Claude's words), and placeholder pictures: the GUI draws the Brewery as the Kitchen, the Scriptorium as the Library, the Atelier as the Workshop, and their tiles with the pictures of the goods they took over (no image generated). Step names that now clash with building names changed: the Library's "Scriptorium" step is "Archive Hall", the Forge's "Atelier" step "Masters' Hall", the Kitchen's "Brewhouse" "Smokehouse". Every production building opens at T1 but the Laboratory (T3): `buildTier` reads the card's `opens` (the Smithy's and Shrine's 3 in `P.base.buildTier` are gone). Toggles are DEFAULT's, one a tier T2-T4 (the Laboratory T3-T4); need buildings have none. Old toggle and need-item player names in `names.ts` were replaced where the item changed; a toggle with no entry shows its page label.

**5. Research opens with any Prestige building** (point 557): `libraryOpen` is now "a Prestige building stands" (the name kept: the default company's first is the Library, `START_RESEARCH`); its words say "a Prestige building (the Library)". Lore stays a guaranteed starting skill (`P.start.starterSkills`).

**6. Building materials (FT-048; D-1103 points 566, 594; Claude's lines).** No "a or b": every material a cost lists is required and pays an even share of its WP (`rules.ts coveredWp`, `materialUnits`, `pay`, `shortOf`, `costText`; the GUI's `costView` one chip a material; the auto-player reads the same share). The lines (on the page as `DEFAULT.materialLines`, ported):
- Yard (Farm, Pasture, Hunter's Lodge, Work Yard, Mine): T1 wood + clay; T2 planks + bricks; T3 steel + glassware; T4 machinery + steel.
- Works (every other production building, the Forge, the Arsenal, the Warehouse): T1 wood + stone; T2 bricks + iron; T3 steel + glassware; T4 machinery + glassware.
- Halls (every other building): T1 wood + clay; T2 planks + furniture; T3 rugs + velvet; T4 luxury furniture + rugs.

A tier step is priced at the tier below and pays that tier's materials (as before). `P.base.costMaterials` is gone; `data costMaterials(building, tier)` replaces it in tree.ts and starup.ts (the Library's line). A cost with no building of its own (the Relic slots research) takes the Halls line; the auto-player's "next rung's materials" and `ownGoods` read every line's (`tierMaterials`). The quest board did not read the old table (a comment only). The Embassy is on the Halls line (Claude's: BLD lists it under Quest and other, not Workshops).

**7. Factions.** `data/factions.ts` takes each faction's `goodsFrom` (the Factions page's roster) and its goods by tier are every good those buildings make (`factionGoods`), replacing point 411's temporary lists.

**8. Relics: nine Types** (relics.md section 10). `RELIC_TYPES` Furniture, Wearable, Metalwork, Curio, Medicine, Food, Drink, Literature, Artwork; `TYPE_SKILLS` one skill each (the workshop's); `RELIC_SUBTYPES` the designer's lists; `SLOT_TYPE` Claude's slot table (a building's slot asks its table Type, no longer dealt from s.rng; the Market has no slot; the table's Prison entry is unused, since the Prison has no building slot). A room asks any of the nine (dealt, D-0589), a cell Metalwork or Wearable. A relic carries `subtype`: hashed when made (forge, combine), and the forge call now offers the Type's subtypes and answers `kind` (a strict enum) before the name; an answer outside the list keeps the hashed one. The fallback name is an adjective and the subtype (the subtypes are `RELIC_NOUN`). Material Type leans, relic requests and the Forge's Type list read `RELIC_TYPES`. The nine Types' glyphs are new; their pictures stand in with the old eight's. The forge prompt (69 words in its rendered user text, one line added): a zero-context Opus reader explained every field; its one real gap (nothing tied the name to the kind) is fixed by "naming it as that kind".

**Tests.** A test that pinned v5's content is rewritten to the page's content, with a comment; the old relic Types in fixtures map Decor → Artwork, Tool and Restraint → Metalwork, Equipment → Wearable, Baubles → Curio, Provision → Food.

## Placeholders for the paper pass (no number tuned)

- **Goods' values** (`tree.ts PLACEHOLDER_GOODS`, 77 goods): a good whose recipes no longer match its `balance.json` row (new, renamed or re-recipied) is valued by R80 itself in code: gathered 1 WP, made (its dearest recipe's inputs + 1) x 1.05, every recipe the same value (a cheaper one more work), one standard unit of each input, the paper's unit size kept (magic scrolls 0.5). Gems are now made (stone + bombs), so R80's gathered 4 no longer applies: 7.72. The 35 unchanged goods keep the paper's rows; `balance.json` itself is untouched.
- **Start stock**: clay 5.62 and stone 5.62 added (half of wood's row each): every T1 cost now pays half its WP in clay or stone, which no starting building makes; without them the opening deadlocked (no purchase could be paid).
- **Quarters**: its items take the existing per-level item WP (`P.morale.levelWp`) like every need item, the picks the same at their tier; the Maid's place tier 2.
- **Toggles**: DEFAULT's goods on the existing toggle rule (`P.base.toggleNet`); the tile skill gates (`P.base.tile.minSkill`) only renamed, none added for new goods.
- **New buildings' prices**: the existing one-price-a-tier rows by build tier; the materials by line.
- **Perishable list** above.

## Not built

- The game's AI picking each merc's Quarters goods from its bio (dealt instead).
- Pictures for the three new buildings, the new goods and the nine relic Types (stand-ins).
- The paper (`tools/balance`, `tools/balance-table.mjs`) is not re-derived here: the balance pass owns it.
- The thralls' Terror per good at 2/4/4/4 (open for the designer, point 606).

## Consequences

The page is the source for goods, needs, toggles, Jobs and materials; rerun `npm run port-data` after it changes (and keep `foes.json` until the Slavers type is wanted). The economy is unbalanced until the paper pass re-derives it on this content: the auto-player plays 30 weeks without a crash but builds fewer workshops than on main.
