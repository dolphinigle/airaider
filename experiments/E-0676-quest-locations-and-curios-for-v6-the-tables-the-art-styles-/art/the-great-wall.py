# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Dry hill path": "A stony path climbing over bare yellow hills to a grey brick wall that runs from ridge to ridge. Dry thorn bushes, cracked rocks and far-off watchtowers.",
"Arched wall gate": "A huge arched gateway in a great grey brick wall, with a red wooden guard house with curved roofs on top. Iron-studded doors, heavy chains and yellow banners.",
"Stairs inside the wall": "A steep, narrow stairway climbing between two high grey brick walls, only a strip of sky above. Worn steps, small arrow slits and iron rings for torches.",
"Endless wall top": "The broad brick road on top of a great wall, running on over hill after hill, with a watchtower on each. Notched battlements, stacked stone balls and flagpoles.",
"Crumbled stretch": "A part of a great brick wall that has fallen in, with thorn bushes and yellow grass growing in the wide gap. Heaps of grey rubble and a broken watchtower.",
"Wall builders' camp": "The raw, unfinished end of a great brick wall behind wooden scaffolding. Wooden cranes, stacks of grey bricks, tubs of mortar and small canvas tents.",
"Watchtower guardroom": ("A square brick room with arched windows on all sides, over dry hills. Plain wooden bunks, a rack of halberds, rolled blankets and an iron pot.", "a fire in an iron basket"),
"Rocket store": ("A low vaulted room of sandstone, with red paper rockets on shelves up to the roof. Buckets of sand, coils of fuse and sealed powder barrels.", "one lantern behind thick glass"),
"Guards' kitchen yard": "A small walled yard with big round clay stoves and stacked firewood. Long rows of cabbages hang on lines to dry, over clay jars and iron pans.",
"Ridge of clay beacons": "A bare, windy ridge with a row of five old beacon towers of yellow clay, shaped like giant blunt cones. Soot stains, bundles of firewood and cracked earth.",
"Highest watchtower roof": "The brick roof of the highest watchtower, with a giant bronze fire bowl on dragon feet. Notched battlements, yellow banners, and a great wall winding away over the hills to the horizon.",
"Dragon's head tower": "The very end of a great wall on a high cliff, its last tower built like the head of a giant stone dragon. Open jaws, curling stone whiskers, and battlements running down its neck like spines.",
}
C = {
"Tired wall builder": ("A strong orc woman in dusty work clothes, sitting worn out on a stack of bricks. With a pleading look she holds up a building plan so long that it trails on the ground.", "She sits on the bricks and laughs, her trowel in her belt like a sword and the long plan torn in two.", None),
"Imperial messenger": ("An eastern messenger in yellow with feathers on his cap, sitting on a milestone. He grins and secretly reads a very long silk scroll with a broken red seal.", "He sits on the milestone wound up in the silk scroll like a parcel, a red cord around him, his hands bound, looking sour.", None),
"Painted gold bricks": ("A neat stack of grey bricks, with pure gold shining through wherever the grey paint has chipped off.", "The stack is full of gaps, and only plain grey bricks are left.", .75),
"Crashed mail rocket": ("A big burnt-out red paper rocket stuck in the ground nose first, a small locked iron box tied to it with a red bow.", "The burnt-out rocket still sticks in the ground, only a loose red cord around it.", 1.4),
"Glass from beacon fires": ("A big lump of old bricks, melted together into glass that shines blue and green like a peacock's neck.", "Only a low lump of black, crumbling bricks is left.", .9),
"Giant jar of cabbage": ("A huge brown clay jar full of pickled cabbage, leaves hanging out over its edge, with a lid and a heavy round stone on top.", "The jar stands open and empty, its lid and its round stone on the ground beside it.", 1.7),
"South-pointing cart": ("A small two-wheeled wooden cart with a little man of solid gold on top, who stretches out one arm and points.", "The small cart stands there with only a bare wooden peg on top.", 1.2),
"Copper hotpot": ("A round copper pot with a little chimney, full of bubbling red broth, on a low table. Around it are plates of meat on sticks.", "The copper pot is empty and cold, with only bare sticks left on the plates.", .8),
"Cart of firework rockets": ("A cart full of fat red firework rockets, pointing straight at the backs of two eastern palace guards. They sit right in front of it, bent over a card game.", "The cart is empty. The two guards sit there black with soot, their hair smoking and their spears in splinters.", 1.2),
"Kite with knives": ("A big paper dragon kite tied to a thick wooden post, tugging in the wind. Its long tail of sharp knives whips to and fro.", "The kite lies at the foot of the post, its tail of knives wound around the wood.", 2.2),
"Red signal smoke": ("A squat clay oven with a tall chimney, a fire burning in its mouth. Thick red smoke climbs out of the chimney.", "The oven is cold and wet, and no smoke comes out of its chimney.", 1.7),
"Wild noodle maker": ("A cheerful catfolk man in a cook's apron, whirling a rope of noodle dough as thick as a leg through the air.", "He bows proudly beside a big heap of fine, thin noodles.", None),
"Wall in the wrong place": ("A fresh wall of grey bricks, wet mortar oozing out of its joints and a forgotten trowel on top.", "The wall has a wide gap in its middle, a heap of bricks at each side of the gap.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired wall builder": ('A strong, handsome orc man in dusty work clothes, sitting worn out on a stack of bricks. With a pleading look he holds up a building plan so long that it trails on the ground.', 'A strong orc man in dusty work clothes sits on a stack of bricks and laughs, his trowel in his belt like a sword and the long plan torn in two.', None),
 "Imperial messenger": ('A pretty woman, an eastern messenger with short black hair, in yellow with feathers on her cap, sitting on a milestone. She grins and secretly reads a very long silk scroll with a broken red seal.', 'A pretty woman with short black hair and a feathered yellow cap sits on a milestone, wound up in a silk scroll like a parcel, a red cord around her, her hands bound, looking sour.', None),
}
