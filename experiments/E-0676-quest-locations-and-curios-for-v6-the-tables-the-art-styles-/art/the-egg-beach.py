# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Field of eggs": "A wide grey beach with thousands of pale eggs, each as big as a melon, lying in neat rows down to the sea. Driftwood, heaps of seaweed and grey rocks.",
"Egg-crusted wreck": "A big old wooden ship lying on its side on a grey beach, its hull crusted all over with white eggs like barnacles. Broken masts, torn sails and rusty anchor chains.",
"Dunes full of holes": "High pale sand dunes with long yellow grass, and round burrows in them big enough for an ox. Heaps of dug-out sand, bleached driftwood and broken fences.",
"Quiet egg bay": "A small calm bay where round rafts of shining black eggs float close to the shore. Low grey cliffs, smooth boulders and beds of reeds.",
"Eggshell huts": "A few round huts made out of giant speckled eggshells, with driftwood doors and crooked stovepipes. Fishing nets on poles, stacked firewood and an old rowing boat.",
"Egg-hung pier": "A long old wooden fishing pier in a grey sea, with strings of clear jelly eggs hanging from its posts like garlands. Lobster baskets, coils of rope and a small wooden crane.",
"White sea pillars": "Tall white chalk pillars standing in a shallow sea, with clusters of round eggs on their tops like caps. White cliffs, chalk arches and green seaweed.",
"Wet sand tunnel": ("A wide round tunnel dug through dark wet sand, held up by ribs of bleached driftwood. Shells and pebbles in its walls, and roots of beach grass.", "old ship's lanterns on the driftwood ribs"),
"Shell burrow": ("A round burrow whose walls and roof are covered all over with thousands of pink and white seashells. Shell-lined niches, big sea snail shells and round tunnel mouths.", "glowing pearls in the open shells"),
"Glowing egg cave": ("A low sea cave of dark wet rock around a green pool, with round eggs shining like lamps under the water. Mussels, hanging seaweed and dripping stone teeth.", "the shining eggs in the green pool"),
"Great egg chamber": ("A huge dome of damp brown sand, with pale eggs in a spiral all the way up its walls. Among them stands one egg as big as a house. Driftwood ribs and round tunnel mouths.", "a soft golden glow from inside the eggs"),
"Giant sand nest": "A ring of sand as high as a castle wall around a hollow full of big blue eggs, open to the sea at one side. Woven driftwood, dry seaweed and whale bones in the sand.",
}
C = {
"Cook in an egg": ("A huge orc man in a white cook's apron, stuck up to his chest in a giant cracked egg and struggling, with yolk in his hair.", "He stands laughing among the broken shells, wiping the yolk out of his hair.", 1.3),
"Egg thief": ("A sly woman in a yellow fisherman's coat, sitting beside a big open herring barrel and polishing a stolen blue egg as big as a pumpkin.", "She sits in the herring barrel, only her sour face and her roped hands looking out over its edge, a herring on her head.", 1.1),
"Egg-crusted sea chest": ("An old wooden sea chest, its lid glued shut by a thick crust of little white eggs. Gold coins trickle out of a hole in its side.", "The lid stands open, the crust of eggs broken. The sea chest is empty.", .65),
"Box among the eggs": ("A waist-high heap of round speckled eggs, a small iron box lying among them.", "The heap of speckled eggs is as high as before, with a square hole where the box was.", .6),
"Giant dragonfly wings": ("A dead blue dragonfly as long as a boat, its four wings standing up and sparkling like cut glass in every colour of the rainbow.", "Only the long blue body of the dead dragonfly is left, without its wings.", 1.2),
"Tub of black caviar": ("A wooden tub full of tiny, shining black fish eggs, with a silver spoon standing in it and slices of buttered bread along its edge.", "The wooden tub is empty except for a few black eggs on the silver spoon.", .6),
"Mermaid figurehead": ("A ship's figurehead standing in a heap of stones: a painted wooden mermaid who holds a gleaming golden trident.", "The wooden mermaid stands in her heap of stones with empty hands.", 1.6),
"Boat shelter": ("A small wooden rowing boat tipped on its side as a shelter, with a bed of dry blankets and a lit lantern under it.", "The lantern under the tipped boat is out, and the blankets lie in a heap.", 1.0),
"Cannon before a nest": ("An old iron ship's cannon on wheels, pointing straight at a big nest of giant insect eggs. The eggs are cracking, and thin black insect legs reach out of them.", "The cannon is smoking. Only a black heap of broken eggshells lies before it.", .9),
"Digging ant lion": ("An ant lion as big as a cow, a fat brown insect with huge curved jaws, half buried in sand and hurling a hail of stones with its flat head.", "The ant lion sits still in the sand and chews on a big smoked ham.", 1.0),
"Man sitting on egg": ("A pale man with insect feelers on his forehead, sitting on a giant egg like a hen. A huge clawed insect leg already breaks out of its shell.", "The pale man with feelers stands beside the giant egg and stretches his back. The clawed leg hangs out of the shell, limp and still.", 1.6),
"Crab in a boat": ("A giant red crab wearing an old wooden rowing boat upside down as its shell, snapping one huge claw low above the ground.", "The upturned boat sits flat on the ground, only the tips of the crab's legs showing under its edge.", 1.1),
"Wall of eggs": ("A high wall of grey eggs as big as barrels, piled up between two tall rocks.", "The grey eggs lie in two neat heaps at the two tall rocks, with a wide path between them.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Cook in an egg": ("A tall, strong orc woman with a thick black braid, in a shirt and white cook's apron, stuck up to her chest in a giant cracked egg and struggling, with yolk in her hair.", "A tall, strong orc woman in a shirt, trousers and white cook's apron stands laughing among the broken shells, wiping the yolk out of her thick black braid.", 1.3),
 "Egg thief": ("A sly, handsome man with black curls in a yellow fisherman's coat, sitting beside a big open herring barrel and polishing a stolen blue egg as big as a pumpkin.", 'A man with black curls sits in the herring barrel, only his sour face and his roped hands looking out over its edge, a herring on his head.', 1.1),
}
