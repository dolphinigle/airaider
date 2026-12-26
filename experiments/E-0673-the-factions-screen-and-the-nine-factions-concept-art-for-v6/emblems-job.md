**Overtaken (point 2707): the designer wants the marks in all their colours, not one; `marks.py` makes them from the first emblems. Kept as the record of what was asked.**

# Job for the icon maker (E-0670): the nine factions' marks again

The designer (D-1103 points 2688, 2692): the marks on the Embassy's pennants are blurry, "i just want to finalize the colors", "then we can send back to the icon maker and have them fix it". The colours are final: `docs/design/ui-language.md`, "A faction's colour".

**Why:** the pennants were one AI drawing of all nine, so each mark is small and soft; and E-0670's nine emblems still have the old colours (a grey Jarldom, a white elf disc, a charcoal orc disc).

**To draw, in the accepted colour woodcut style (points 2559, 2582), the same nine things as now (`table.txt`, "== Factions"):**

1. **The mark alone**, no disc, on nothing (cut out): one bold shape in the mark's colour with a dark outline and few inner lines, crisp at 60 px high on its cloth colour, and still clear at 30 px.
2. **The round emblem**, the same mark on a disc of the faction's cloth colour: replaces today's `Factions / ...` icons.

| Faction | The mark | Mark colour | Cloth, disc |
|---|---|---|---|
| Northern Jarldom | two crossed battle axes, blades up | `#1c3452` | `#9ec7dc` |
| Western Kingdom | a whole lion standing on its hind legs, facing left | `#efe2c0` | `#233468` |
| Eastern Empire | a paper lantern with a tassel | `#f3dfb4` | `#af3328` |
| Southern Isles | a sun with rays rising over three waves | `#3a2410` | `#f3a310` |
| Wolfkin Tribes | one curved fang, its point down | `#f0e2c4` | `#775441` |
| Catfolk Bazaar | an ornate key, upright | `#f0dcb0` | `#704063` |
| Elven Woods | one leaf, its tip up to the right | `#22461e` | `#b2d67e` |
| Dragon Throne | a closed treasure chest, a glow in its keyhole | `#e8a83a` | `#2c2828` |
| Orc Horde | one curved tusk, its point up | `#e8d6aa` | `#1e4a2c` |

**Before drawing:** propose the size, why and the price to the designer (points 2671, 2673). One picture first, then the rest. **When done:** update `where.json` ("Factions / NAME" for the emblem, "Faction marks / NAME" for the mark alone) and tell the session in folder 5; it sets the marks on the pennants (`dye` in E-0675 `mock/parts.py` already colours the cloth).
