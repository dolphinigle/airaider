# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Ribbon gate": "A tall wooden village gate hung with hundreds of coloured ribbons, the first thatched cottages behind it. Garlands of flowers, painted lanterns and a low wattle fence.",
"Maypole green": "A round village green with a tall maypole wrapped in flowers and long coloured ribbons. Thatched cottages, wooden benches and barrels with wreaths.",
"Street of gifts": "A cobbled village street where every doorstep is covered with gifts for the spirits, bowls of fruit, bread, candles and flowers. Timbered cottages with painted shutters.",
"Festival market": "A village market square with rows of striped stalls selling cakes, wooden toys and paper masks. Strings of little flags, flower garlands and a stone well.",
"Feast barn": ("A big timber barn made ready for a feast, with long tables, hay bales and garlands of green leaves. Stacks of plates, ale barrels and huge loaves.", "strings of lanterns under the roof"),
"Mask maker's workshop": ("A workshop with carved wooden animal masks covering every wall, owls, foxes, stags and bears. A long bench full of chisels, paint pots and bundles of feathers.", "a big oil lamp over the bench"),
"Blossom orchard": "An old orchard of gnarled trees in full white blossom, coloured ribbons tied to every branch. Beehives, leaning ladders and a mossy stone wall.",
"Mill bridge": "A wide stone bridge over a mill stream, the big wooden wheel of a watermill turning behind it. Garlands on the railing, willows and little boats of flowers.",
"Candle graveyard": "A small village graveyard with candles, flowers and plates of food on every mossy grave. Crooked headstones, an old yew tree and a low stone wall.",
"Bonfire hill": "A grassy hilltop with three great bonfires of stacked logs burning, high above the thatched roofs of a village. Poles with ribbons and heaps of firewood.",
"Old stone circle": "A ring of tall, mossy old standing stones in a meadow, heaps of gifts at their feet. Baskets of fruit, flower wreaths, candles and bowls of milk.",
"Wicker stag": "A meadow with an enormous stag woven out of branches, as high as a house, flowers and ribbons in its antlers. Hay stacks, ladders and heaps of twigs.",
}
C = {
"Village wrestler": ("A big bare-chested man with a crown of flowers, standing with folded arms in a ring of rope and looking around for an opponent.", "He stands there grinning, a packed travel bag over his shoulder.", None),
"Strength game": ("A tall painted post with a bell and a fat purse of coins at its top, a striking pad at its foot and a big wooden hammer.", "The red marker is all the way up at the bell of the painted post, and the purse is gone.", 2.2),
"Owl totem": ("A wooden totem carved like a great owl, its wings folded tightly around a small locked box.", "The wings of the wooden owl stand open like cupboard doors, with an empty hollow behind them.", 1.5),
"Drunk druid": ("A big man in green body paint and a druid's crown of leaves, snoring against an ale barrel, a mug in his hand.", "He sits against the barrel awake and sour, chained to it by an iron collar, his wrists in irons.", None),
"Flower of light": ("A flower as tall as a person, its big petals made of pale blue light.", "The tall flower hangs its head, grey and closed, without any light.", 1.0),
"Giant cheese": ("A yellow wheel of cheese as tall as a person, standing on a wooden sledge with a wreath of flowers on it.", "Only one thin wedge of cheese is left on the wooden sledge, the wreath of flowers beside it.", 1.1),
"Haunted costume": ("A shaggy straw costume with a white fox mask, standing up with nobody in it, blue ghost fire in its eye holes.", "The shaggy straw coat hangs limp on a wooden stand, without mask or fire.", 1.1),
"Roast pig": ("A whole golden-brown pig on a spit over glowing coals, fat dripping from it.", "Only the bare spit is left over grey ashes.", .9),
"Torch rack": ("A wooden rack hung with coloured ribbons and full of long festival torches, none of them lit.", "The wooden rack is empty, with only its coloured ribbons left.", 1.2),
"Firework cart": ("A small cart packed with colourful fireworks, a long fuse hanging from it and burning fast, sparks flying.", "The cart of fireworks stands there quietly, its fuse only a short dead stump.", 1.1),
"Chanting shaman": ("A woman in a cloak of moss and a headdress of antlers, chanting and shaking a rattle. Two green spirits of light already rise beside her.", "She stands there quietly and alone, the rattle lowered, one hand on her heart.", None),
"Spirit stag": ("A great stag made of moss, leaves and light, pawing the ground, its head down and its sharp antlers pointed forward to charge.", "The stag stands calm with its head high, white flowers open all along its antlers.", 1.5),
"Wall of roses": ("A high, thick wall of wild roses with long sharp thorns, grown between two old posts.", "The wall of roses has a wide gap in it, big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Village wrestler": ('A tall, strong woman with blonde braids, a short linen top, trousers and a crown of flowers, standing with folded arms in a ring of rope and looking around for an opponent.', 'The tall, strong woman with blonde braids, a short linen top, trousers and a crown of flowers stands there grinning, a packed travel bag over her shoulder.', None),
 "Drunk druid": ("A tall woman with wild red curls, green body paint, a short brown cloth top and skirt and a druid's crown of leaves, snoring against an ale barrel, a mug in her hand.", 'The red-haired woman in green body paint, a short brown top and skirt sits against the barrel awake and sour, chained to it by an iron collar, her wrists in irons.', None),
}
