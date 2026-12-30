# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Old bathing pier": "A long wooden pier on a green lake, with a row of striped bathing huts, sinking under green leaves and pink flowers. A broken railing, rope and an old rowing boat.",
"Reed tunnel": "A path through green reeds as high as houses, their tops bent together into a roof. Bulrushes, puddles, yellow irises and an old wooden post.",
"Pink lily pond": "A round pond where pink water lilies grow so thickly that they have lifted a small red wooden bridge into the air. Weeping willows, ferns and stepping stones.",
"Stone frog shore": "A row of mossy stone frogs, each as big as a hut, looking out over a still green lake. Broken pillars, reeds and white water lilies.",
"Overgrown canal lock": "An old stone canal lock, its wooden gates burst open by thick green stems and yellow flowers. Rusty iron wheels, a small lock keeper's hut and trickling water.",
"Trapped paddle boat": "A white paddle boat held fast in a green lake by water plants, with flowers growing out of its windows. Two tall chimneys, a red paddle wheel and brass railings.",
"Giant lily pads": "Lily pads as big as market squares lying on a still green lake, their edges turned up like plates. Pink lily flowers as big as carts, tall reeds and drops of water.",
"Druids' reed huts": "Round reed huts standing on giant lily pads, joined by rope bridges and hung with lanterns. Bundles of herbs, clay pots and small reed boats.",
"Under the lily pads": "A dry sandbank under a roof of giant lily leaves, their stalks standing around it like trees in green light. Smooth stones, water snail shells and hanging roots.",
"Glowing lily bay": "A still bay under dark overhanging cliffs, full of white water lilies that glow like lamps. Ferns, wet moss and thin trickles of water.",
"Burst summer palace": "A white summer palace standing in a green lake, green stems bursting out of all its windows, one giant lily leaf for a roof. Marble balconies, broken statues and pink flowers.",
"Giant lotus": "One enormous pink lotus standing open on a green lake, its petals as high as ships' sails. A golden heart, giant lily pads and tall buds.",
}
C = {
"Coin-filled water lily": ("A pink water lily as big as a bath tub on a thick green stem, its cup full of gold coins.", "The pink water lily hangs its head on its thick stem, its cup empty.", 1.2),
"Tower of turtles": ("Four green turtles sitting one on top of the other, the lowest one on a small locked box.", "The four green turtles sit side by side in a row. The box is gone.", 1.2),
"Duck in a captain's hat": ("A white duck in a captain's coat and hat far too big for it, weeping fat tears and pleading with folded wings.", "A proud woman stands there in the same captain's coat and hat, saluting, a few white feathers in her hair.", .5),
"Boat-sinking druid": ("A wild orc woman with flowers in her hair, kneeling behind a small wooden boat that lies on its side, and drilling a second hole in it.", "She kneels behind the boat, her sour face above its edge, her hands sticking out through the two holes, roped together.", 1.1),
"Glass reeds": ("A clump of reeds as high as a person, clear and shining like green glass.", "Only a ring of short green glass stubs is left.", 1.2),
"Bathing hut": ("A small striped wooden bathing hut with its door open, stuffed full of towels, parasols and bathing suits.", "The striped hut stands open and empty, one straw hat left on its hook.", 1.8),
"Giant frog": ("A green frog as big as a cow, wearing a golden crown full of sparkling jewels.", "The green frog sits there with closed eyes and a dreamy smile. The crown is gone.", 1.1),
"Picnic in a boat": ("A small wooden rowing boat with soft cushions, a roast chicken and a jug of lemonade in it.", "Only bones, crumbs and flat cushions are left in the rowing boat.", .7),
"Monster in the scissors": ("A small wooden boat with two huge iron scissor blades at its front, a wriggling monster of green water plants caught fast between them.", "The scissor blades of the boat are shut. The monster lies before them as a limp heap of chopped green leaves.", 1.3),
"Tub of electric eels": ("A wooden tub full of blue eels, thick bolts of lightning leaping out of the water in all directions.", "An iron rod stands in the wooden tub, and the water is dark and still.", 1.2),
"Alraune with a flute": ("A beautiful woman growing out of a big pink water lily, playing a flute. Two giant buds beside her already open their toothed mouths.", "She smiles with her chin on one hand, the flute in her lap, the two giant buds closed.", 1.5),
"Beating bulrushes": ("A clump of giant bulrushes, their thick brown heads as heavy as clubs, beating down hard onto the ground.", "The giant bulrushes stand still, tied together into one neat bundle.", 2.0),
"Raft across the way": ("A broken raft of thick logs, heaved up on its edge like a wall by giant green lily stems, pink flowers growing all over it.", "The raft lies flat and firm like a bridge, tied with thick new ropes, pink flowers along its edges.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Duck in a captain's hat": ("A white duck in a captain's coat and hat far too big for it, weeping fat tears and pleading with folded wings.", "A proud, handsome man with wavy blond hair stands there in the same captain's coat and hat, saluting, a few white feathers in his hair.", 0.5),
 "Boat-sinking druid": ('A wild, brawny orc man in a rough green robe, with flowers in his long hair, kneeling behind a small wooden boat that lies on its side, and drilling a second hole in it.', 'He kneels behind the small wooden boat, his sour face above its edge, his hands sticking out through the two holes, roped together.', 1.1),
}
