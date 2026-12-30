# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Dune of lost bags": "A high dune of yellow sand, a trail of dropped bags, boots and hats leading down it to a dark green thicket. Dry grass, a broken wagon wheel and camel bones.",
"Flytrap hedge": "A long hedge of giant flytraps growing out of desert sand, their red mouths wide open and rimmed with long teeth. Thick green stalks and broad thorny leaves.",
"Jug plant grove": "A grove of meat-eating plants like huge green jugs with lids, each as high as a house. Red-veined leaves, curling tendrils and lost boots.",
"Sticky dew field": "A wide field of tall red stalks in the desert, with sticky drops on them as big and clear as glass beads. Stuck birds' feathers, a caught hat and curled leaves.",
"Eaten caravan": "A desert caravan of wooden wagons and striped tents, stuck halfway inside huge closed green leaves with long teeth. Spilled carpets, water jars and broken wheels.",
"Spat-out heap": "A hill of dented armour, leather saddles, boots and cooking pots, all spat out by giant plants. Slimy green strings, bleached bones and a bent sword.",
"Plant keepers' huts": "Round mud huts with palm-leaf roofs and a row of big wooden feeding tubs before them. Long forks, meat hooks and a flytrap in a giant pot.",
"Old caravan inn": "The ruin of a caravan inn of yellow stone, the arches of its courtyard full of green creepers with small red mouths. A dry well, stone feeding troughs and broken jars.",
"Inside a closed leaf": ("The inside of a giant flytrap, with two glowing red walls and long thorns crossed like bars overhead. Fine veins, sticky drops and a half-melted shield.", "a red glow through the walls"),
"Blue oasis pool": "A clear blue desert pool with palm trees around it, every coconut on them grinning with small, sharp teeth. Reeds, bright flowers and smooth yellow rocks.",
"Feeding arena": "A round sandy pit with giant flytraps standing all around it, like the crowd of an arena. A wall of mud bricks, iron gates and scratched wooden shields.",
"Mother plant": "A plant as big as a castle in a green pool, its giant red mouth open to the sky. Long teeth, thick coiling stalks and broad leaves like roofs.",
}
C = {
"Plant with stomach ache": ("A fat jug-shaped plant with a pained green face, bent over with stomach ache, gold coins dribbling out of its mouth.", "The plant stands slim and upright with a happy face, its mouth clean and empty.", 1.4),
"Box on a sticky plant": ("A red plant with long arms full of glittering sticky drops, a small iron box stuck fast in them.", "The long red arms of the plant hang down dull and dry. The box is gone.", 1.3),
"Man in a jug plant": ("A giant green plant shaped like a jug, with a wet, worried man in it, only his head and arms above its edge.", "The jug plant lies on its side, and he stands beside it, dripping wet and grinning.", 1.5),
"Sunbathing plant keeper": ("A dragonkin man dozing on his back in warm sand between robbed travellers' bags, stolen necklaces around his neck and slices of cucumber on his eyes.", "Only his angry head sticks out of a firm heap of sand, one slice of cucumber still on his forehead.", .4),
"Flytrap with diamond teeth": ("A dead, dried-up flytrap on a brown stalk, its open mouth full of long teeth that sparkle like diamonds.", "The brown mouth of the dead flytrap hangs open without a single tooth.", 1.4),
"Jars of olives": ("Three big clay jars full of green olives in a wooden frame, a thin green vine already gripping one of them.", "The wooden frame is empty, with only the thin green vine curled around it.", 1.0),
"Flytrap with a sword": ("A sleeping flytrap on a thick green neck, a golden sword handle set with big rubies sticking out between its teeth.", "The flytrap sleeps on with its mouth shut. The sword is gone.", 1.3),
"Saddlebags of potions": ("A camel's leather saddle on a wooden stand, its open bags full of small bottles of glowing red healing potion.", "The saddle stands there with its leather bags hanging open and empty.", 1.2),
"Overfed flytrap": ("A huge walking flytrap, a monster on roots like legs, slumped on the ground, much too full to move. The shape of a whole wagon wheel bulges in its belly.", "The huge walking flytrap lies flat on its back and snores, its mouth tied shut with a rope.", 1.3),
"Slamming palm tree": ("A palm tree with a hungry grin in its trunk, bent far over, slamming its heavy crown down onto the ground.", "The palm tree stays bent like a bow, its crown tied to its foot with a thick cord.", 2.0),
"Feeding bell": ("A big brass dinner bell swinging on a wooden post, a thin green vine pulling at its rope. Three hungry flytraps lift their heads below it.", "The brass bell hangs there without its clapper, the vine pulling at the rope. The three flytraps doze.", 1.7),
"Cactus who wants hugs": ("A round green cactus with a friendly face, lunging forward with its two thorny arms wide open for a hug.", "The round cactus hugs a fat red cushion with its eyes closed, and smiles.", 1.2),
"Two-headed meat eater": ("A meat-eating plant with two thick necks growing far apart, its two huge open mouths full of teeth meeting between them.", "Both mouths of the meat-eating plant are shut tight, and the two necks lean far apart, with a wide gap between them.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a jug plant": ("A giant green plant shaped like a jug, with a wet, worried woman with short black curls in it, in a desert traveller's tunic, only her head and arms above its edge.", "The jug plant lies on its side, and she stands beside it in a desert traveller's tunic and trousers, dripping wet and grinning.", 1.5),
 "Sunbathing plant keeper": ("A dragonkin woman in a short linen top and skirt, dozing on her back in warm sand between robbed travellers' bags, stolen necklaces around her neck and slices of cucumber on her eyes.", 'Only her angry head sticks out of a firm heap of sand, one slice of cucumber still on her forehead.', 0.4),
}
