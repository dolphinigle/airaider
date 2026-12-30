# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Two gate oaks": "Two ancient mossy oaks standing like gateposts, a thick straw rope with white paper strips hung from one to the other. Gnarled roots, ferns and small lights.",
"Ribbon birches": "A light wood of slim white birches, every trunk tied with long ribbons in red, yellow and blue. Bluebells, pale grass and carved wooden charms on strings.",
"Stepping stone brook": "A clear brook with a line of round stepping stones across it, hundreds of little towers of piled pebbles along its banks. Yellow marsh flowers and leaning alders.",
"Fern gully": "A narrow sunken path between two steep banks of fern, a living bridge of twisted roots high above it. Dripping moss, dark earth and hanging ribbons.",
"Druids' moss huts": "Four round huts with roofs of living moss, low under old trees, bunches of herbs drying at their doors. Stone mortars, a clay oven and a wicker fence.",
"Forest clearing": "A wide round forest clearing full of light, a ring of low tree stumps around a flat stone table. Wild flowers, mossy stones and tall beeches.",
"Trees with faces": "A row of broad old lime trees with friendly bearded faces carved into their trunks, each with a wreath of leaves. Clay bowls of berries at their roots.",
"Fallen giant tree": "A huge fallen tree, lying across the forest as high as a house, a row of young trees growing on it. Shelf mushrooms, ivy and torn-up roots.",
"Hollow of lights": "A dark hollow under dense fir trees, hundreds of small golden lights floating between the black trunks. Mossy boulders, cobwebs and pale mushrooms.",
"Willow tent": "The space under one giant weeping willow, its branches hanging down to the ground all around like a green curtain. A thick twisted trunk with ribbons and small lanterns.",
"Ring of seven trees": "Seven giant trees in a wide ring, their crowns grown together high above into one great green dome. Mossy roots like walls, and hanging creepers.",
"Rope-bound oak": "An oak as wide as a castle tower, a straw rope as thick as a person around its trunk and small lights in its branches. White paper strips and offering bowls.",
}
C = {
"Wizard in a trunk": ("An orc man, a wizard, locked in a hollow tree trunk, his head and pointed hat looking out at the top and his boots at the bottom.", "The hollow trunk stands wide open. He stands before it, laughing and waving his pointed hat.", 1.4),
"Holy wood thief": ("A smug woman with a big saw, sitting on a stack of freshly cut branches that still have coloured ribbons on them.", "She sits on the stack with a sour face, her hands roped together, her arms tied to her sides with coloured ribbons.", None),
"Badger with gold strings": ("A big badger carved of wood, sitting on a flat stone, string after string of gold coins hung around its neck.", "The wooden badger sits on its flat stone with a bare neck.", 1.1),
"Box among ribbons": ("A small box hanging between two slim birches, held in the air by a hundred knotted ribbons in every colour.", "The two slim birches stand there with only loose ribbons hanging from them.", 1.9),
"Giant glowing acorn": ("An acorn as big as a barrel, standing upright in a bed of moss, golden light shining through a crack in its shell.", "The shell of the giant acorn stands there split open, dark and hollow.", .9),
"Reel of holy rope": ("A wooden reel as high as a person, wound full of thick new straw rope with white paper strips.", "The wooden reel is empty, with a few straws hanging from it.", 1.0),
"Golden branch": ("A small gnarled tree with green leaves and one single branch of pure, shining gold.", "The little gnarled tree has only its green branches, with a pale round cut where the golden one was.", 1.2),
"Moss bear": ("A huge bear made of soft moss, lying on its belly half asleep, a warm green light shining out of its fur.", "The moss bear sleeps with a smile, its light gone out, white daisies open all over its back.", 1.0),
"Spirit drum": ("A tree trunk drum with glowing paw prints, a big friendly owl of green light rising halfway out of its skin with one wing held out.", "The big owl of green light sits on top of the drum, whole and proud, its wings half spread.", 1.6),
"Slamming tree roots": ("Thick tree roots rearing up out of the ground like snakes and slamming down hard, clods of earth flying.", "The thick roots lie flat and still, pinned to the ground with wooden pegs.", 1.6),
"Singing drunk druid": ("A woman in a green druid's robe with a crooked crown of leaves, sitting beside a wine jug and singing loudly. Small angry spirits of leaves wake up around her.", "She sits there silent and embarrassed, one hand on her forehead, the empty jug lying beside her.", None),
"Bramble boar": ("A big boar made of thorny brambles, charging with its head low and its long thorns pointing forward.", "The bramble boar stands there chewing happily, its nose deep in a heap of acorns.", 1.1),
"Talking tree": ("A broad old tree with a grumpy bearded face in its bark, its two thick branch arms crossed before it.", "The old tree smiles and holds both branch arms high, the way under them open.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wizard in a trunk": ('An orc woman, a beautiful witch with wild dark curls, locked in a hollow tree trunk, her head and pointed hat looking out at the top and her boots at the bottom.', "The hollow trunk stands wide open. The orc woman with wild dark curls stands before it in a witch's dress and boots, laughing and waving her pointed hat.", 1.4),
 "Holy wood thief": ('A smug, brawny man with short blond hair and rolled-up sleeves, holding a big saw, sitting on a stack of freshly cut branches that still have coloured ribbons on them.', 'The brawny man with short blond hair and rolled-up sleeves sits on a stack of cut branches with a sour face, his hands roped together, his arms tied to his sides with coloured ribbons.', None),
}
