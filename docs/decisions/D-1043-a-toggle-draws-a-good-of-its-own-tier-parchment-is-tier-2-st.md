---
id: D-1043
title: "A toggle draws a good of its own tier; parchment is tier 2, steel tools tier 4"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1042, D-0901, D-1026]
superseded-by:
evidence: []
sources: []
---

## Context

D-1042 gave five buildings one toggle a tier. It dropped two parchment toggles (the Workshop's Blueprints, the Training Ground's Manuals) because parchment was a tier-3 good and those buildings needed a tier-2 toggle. The designer then re-tiered parchment and ruled on toggles whose good sits a tier below them.

## Decision

The designer, verbatim, in order:
- "actually after reading all this, i think parchment should be moved to T2 instead."
- "supposing this propose the new fixes"
- "T2 on T3 is a mistake in general. for library make T2 use parchment instead of oil, T3 use magic scrolls. for common room, change parchment there to magic scrolls."
- "any other \"wrong tier\" toggles?"
- "https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq#goods update this thing too"

1. **Parchment is a tier-2 good** (hides or flax at the Workshop, as before).
2. **A toggle draws a good of its own tier.** A tier-2 good on a tier-3 toggle is a mistake in general (the designer); Claude reads the same for a tier-3 good on a tier-4 toggle.
3. **The Library:** T2 Copying (parchment) replaces Lamplight (oil); T3 draws magic scrolls (named Arcane Archive by Claude); T4 Annals (ink) stays.
4. **The Common Room's Reading draws magic scrolls,** not parchment.
5. **With parchment at tier 2** (Claude's table, shown to the designer, who corrected only the Library and the Common Room in it): the Workshop's T2 toggle is Blueprints (parchment), so Leather Aprons is not added; the Training Ground's T2 toggle is Manuals (parchment), so Training Dummies is not added.
6. **The other wrong-tier toggles.** Claude proposed a fix for each; the designer then ruled, verbatim: "T1 as T2 is fine. for the rest: armory should change soap to belts and clasps, and the T4 armory should be fire essence. work yard boots should be moved down to T2 replacing rope, and changed to glovse for T3. alchemy lab your proposal is good. , the T2 water should be swapped to T2 coal. tailor change to iron tools good. huh for smithy dont we have stone as T2 and gloves as T3?"
   - **A tier-2 toggle on a tier-1 good is fine** (linen, water, vegetables, wood).
   - **Armory:** T2 Oiling (oil) · T3 Refitting (belts and clasps), replacing Scouring (soap) · T4 fire essence (named Tempering by Claude).
   - **Work Yard:** T2 Work Boots (boots), moved down, replacing Rope Slings (rope) · T3 Work Gloves (gloves) · T4 Hobnailed Boots (fine boots).
   - **Alchemy Lab:** T2 Coal Burner (coal), replacing Clean Water (water) · T3 Crucibles (pottery) · T4 Catalysts (dark essence).
   - **Tailor:** T2 Fulling (soap) · T3 Iron Needles (iron tools), replacing Patterns (parchment) · T4 Steel Needles (steel tools).
   - **Smithy:** T2 Casting Molds (clay) · T3 Smith's Gloves (gloves) · T4 Fire Forge (fire essence), and **clay is a tier-2 good**. Claude told the designer the Smithy opens in tier 3 and never had a tier-2 toggle (its ledger had Smith's Gloves at tier 3, Whetstones (stone) and Fire Forge at tier 4), and proposed Casting Molds (clay) as a second tier-3 toggle; the designer, verbatim: "drop clay to T2 then." Claude's reading: clay moves to tier 2 and its toggle with it, so the Smithy has one toggle a tier like the others and holds its tier-2 toggle from the day it is built. The designer earlier on stone there: "smithy is deifnitely misplaced stone, fix it."
   - **Confirmed after that** (the designer, verbatim: "steeel tools should be T4 yea" and "museum switching to jewelry is good. alchemy lab dark essence good. market dye good."): steel tools are a tier-4 good (nothing is made from them, so the Mine's, Workshop's, Tailor's and Training Ground's tier-4 steel toggles, the Infirmary's Prosthetics and the Torture Chamber's Steel tools all fit); the Museum's T4 Jewel Cases (jewelry) replaces Vitrines (glassware); the Market's T4 Dyed Banners (dye) replaces Display Cases (glassware). Glassware stays tier 3: potion, a tier-3 good, is made from it.
7. **The Tavern's Glassware item moves to tier 3, and tea becomes a tier-4 good.** Claude suggested making glassware tier 4 (potion bottled in pottery) or a new tier-4 drink; the designer, verbatim: "glassware is a bit too simple for T4. i think we can move glassware to drink T3, and make tea into a T4 instead and make its recipe harder." So Drink reads T3 Beer, Wine, Glassware and T4 Liqueur, Tea, Iced drinks. Tea's recipe, the designer's: herbs + honey + milk + pottery at the Kitchen, one recipe (it was herbs with juice or honey).
8. **The Contracts Office's tier-4 toggle draws tea** (named Tea service by Claude), replacing Gifts of jewelry (D-1026). The designer, verbatim: "contract office T4 should use tea. recipe: herb + honey + milk + pottery"

9. **The Alchemy Lab's tier-3 toggle draws glassware, and the Kitchen's tier-3 toggle draws pottery.** The designer, verbatim: "change alchemy lab pottery T3 to glassware btw., and put pottery in kitchen T3 instead". So the Alchemy Lab reads T2 Coal Burner (coal) · T3 Glassware (glassware) · T4 Catalysts (dark essence), and the Kitchen T2 Firewood (wood) · T3 Crockery (pottery, named by Claude), replacing Iron Pots (iron tools) · T4 Ice Cellar (frost essence). This replaces point 6's Crucibles.

10. **The Captives' Yard's items stay a tier behind** (thralls get the mercs' goods a tier late: its T3 items draw tier-2 and tier-1 goods, its T4 items tier-3 and tier-2). The designer, verbatim: "captive yard is fine."

11. **Clay stays a tier-3 good; the Smithy's tier-2 toggle draws coal.** The designer, verbatim: "ALSO i changed my mind: clay should remain Tier 3 because its a BUILDING MATERIAL meant for t3 building material. instead make smithing T2 into coal." This replaces point 6's clay at tier 2 and Casting Molds: the Smithy reads T2 Coal Hearth (coal, named by Claude) · T3 Smith's Gloves (gloves) · T4 Fire Forge (fire essence). Clay is a tier-3 building material again.


## Consequences

- `docs/production-chains.html` carries all of it; `v5/src/engine/data/ledger.json` is ported from it and the toggle draws and goods' values are re-derived (E-0376). The Production Chains artifact is republished.
- Oil loses the Library, soap the Armory, rope the Work Yard, water the Alchemy Lab, stone the Smithy, glassware three tier-4 toggles; each keeps other consumers.
