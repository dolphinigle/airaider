# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Causeway through the surf": "A narrow stone causeway running out through white surf to a big round stone fort on the rocks. Iron chains between low posts, seaweed and wave-breaking boulders.",
"Flooded sea gate": "A huge arched gate in a round fort wall of grey stone, the sea crashing in and out through it. A raised rusty portcullis, iron rings and barnacles.",
"Round inner harbour": "A round basin of green water inside a stone fort, ringed by high walls. Iron rings, a few soldiers' rowing boats, wet stairs and a small crane.",
"Fort courtyard": "A small round courtyard inside a stone fort, with an old fig tree and three floors of little windows around it. A line of wet blue uniforms, a stone well and wooden benches.",
"Mussel-crusted barracks": ("A long vaulted barracks room with rows of soldiers' bunks, all of them grown over with blue mussels, barnacles and green weed. Rusty helmets, soaked blankets and iron stoves.", "ship's lanterns between the bunks"),
"Round cannon gallery": ("A curved stone vault with overturned black cannons along its back, long seaweed hanging in its arched openings and white surf close outside. Stacked cannonballs and gunpowder barrels.", "storm lanterns hanging in the arches"),
"Spiral cannon ramp": ("A wide brick ramp winding upwards inside a round tower, narrow slits of light in its thick wall. Iron rails, thick ropes, pulleys and a cannon on wheels.", "torches along the brick wall"),
"Fort water cistern": ("A dark brick vault on many thick pillars standing in still green water. Buckets on long chains, a wooden walkway and stone arches.", "lanterns mirrored in the green water"),
"Shark pool": "A deep round pool with an iron railing in a brick hall with an open roof, feeding hooks on ropes above it and long scratches all over its walls. Fish buckets and gnawed bones.",
"Fort roof": "The flat top of a round stone fort: a battlement bends around it in a half circle, a big black cannon in every gap, and behind it only the sea. A tall signal mast, wooden buckets and coloured flags.",
"Commander's round hall": ("A round stone hall with a chandelier made of a ship's wheel, painted sea battles, and a throne of coral and shells on top of the commander's long table. Swords and blue curtains.", "candles on the ship's wheel chandelier"),
"Great hole in the wall": "The seaward side of a stone fort, its wall torn open from top to bottom, waves rolling in through the gap. Broken floors, hanging beams, huge claw marks and toppled cannons.",
}
C = {
"Diving bird with a bucket": ("A black cormorant on a wooden perch, its wings spread to dry, guarding a bucket full of gold coins.", "The black cormorant dozes contentedly on its perch with folded wings, the bucket empty.", 1.2),
"Box in a mussel lump": ("A big round lump of blue mussels and barnacles, grown together as hard as rock, the corner of a small iron box looking out.", "Only a heap of loose blue mussels is left.", .8),
"Last guard on watch": ("A soaked orc woman in a soldier's blue uniform, blue mussels growing on her boots, leaning tiredly on her halberd with a hopeful smile.", "She salutes with a wide smile, her halberd over her shoulder and her feet in dry new boots.", None),
"Traitor with pearls": ("A sly dragonkin man in an officer's coat, sitting on a barrel and counting a handful of big pearls, a large iron gate key at his belt.", "He sits on the barrel with a sour face, a small but very heavy iron anchor chained to both his wrists.", None),
"Kraken's beak": ("A kraken's huge curved beak of glittering black pearl, stuck fast in a thick old wooden post.", "The thick wooden post has a big ragged hole in it. The beak is gone.", 1.3),
"Boat full of cabbages": ("An old rowing boat on two wooden blocks, filled with earth, in which rows of fat green cabbages grow.", "The rowing boat holds only dark earth with a row of empty holes.", .8),
"Admiral with a telescope": ("A green bronze statue of an admiral on a stone block, holding a telescope of real, shining gold to his eye.", "The bronze admiral still looks out to sea, through an empty hand.", 1.8),
"Sailors' saint": ("A painted wooden statue of a saint with a warm golden halo. Soft blankets, fresh bread and a steaming pot of soup are laid out at her feet.", "The pot and the bread plate are empty, the blankets crumpled. The wooden saint seems to smile.", 1.5),
"Cannon on a turntable": ("A heavy black cannon on a round iron track, turned almost all the way towards a guard tower of pink coral.", "The cannon points straight ahead and smokes. The guard tower is a heap of broken pink coral.", 1.3),
"Octopus throwing cannonballs": ("A red octopus as big as a person, sitting on a heap of iron cannonballs and hurling them around with all its arms.", "The octopus sits on its heap and turns a closed jar round and round with all its arms.", 1.3),
"Crab with iron claws": ("A merfolk man in a smith's apron, screwing long iron blades onto the claws of a giant crab, which already snaps them like two huge scissors.", "The iron blades lie on the ground, the crab has plain claws, and the smith scratches his head.", 1.3),
"Fencer with a swordfish": ("A merfolk man in a lace collar, lunging and slashing with a live swordfish, which he holds by its tail like a sword.", "He bows deeply with a hand on his heart. The swordfish hangs over his arm and rolls its eyes.", None),
"Rusty sea portcullis": ("A lowered portcullis of rusty iron between two stone posts, hung with seaweed, a rusty winch at its side.", "The portcullis is pulled up high between its stone posts, only its points showing at the top.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last guard on watch": ("A soaked, tall orc man with short hair in a soldier's blue uniform, blue mussels growing on his boots, leaning tiredly on his halberd with a hopeful smile.", 'He salutes in his blue uniform with a wide smile, his halberd over his shoulder and his feet in dry new boots.', None),
 "Traitor with pearls": ("A sly, slender dragonkin woman in an officer's coat, sitting on a barrel and counting a handful of big pearls, a large iron gate key at her belt.", "She sits on the barrel in her officer's coat with a sour face, a small but very heavy iron anchor chained to both her wrists.", None),
}
