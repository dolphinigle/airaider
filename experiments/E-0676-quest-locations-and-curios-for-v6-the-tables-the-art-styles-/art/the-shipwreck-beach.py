# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Dunes with masts": "High pale sand dunes with long grass on them, the tips of three broken masts showing behind. Rags of sail, a crooked fence and a half-buried rowing boat.",
"Grey beach": "A long grey beach with slow dark waves, ribs and skulls half buried in the sand along the water. Driftwood, seaweed and torn nets.",
"Row of broken ships": "Three great wooden sailing ships lying broken on the sand side by side, their bare ribs open like cages. Snapped masts, hanging ropes and scattered planks.",
"Line of figureheads": "A long row of carved wooden ladies, lions and sea gods from the bows of lost ships, standing upright in the sand. Peeling paint, barnacles and garlands of seaweed.",
"Washed-up cargo": "A small round bay piled high with the barrels, crates, bales and sea chests of many lost ships. Spilled cloth, broken jars and grey rocks.",
"Field of anchors": "A flat, wet shore where dozens of giant rusty anchors stand crooked in the sand, hung with seaweed. Heavy chains, barnacles and shallow pools.",
"Ship in the cliff": "A dark gap between two high cliffs of black rock, a whole wooden ship stuck fast high up between them. Ropes and torn sails hanging down, and broken planks.",
"Room on its side": ("The inside of a wooden ship that lies on its side, with a door in the ceiling, and tables and hammocks sticking out of the wall. Fallen plates, bottles and sea chests.", "ship's lanterns hanging askew"),
"Forest of masts": "Dozens of tall ships' masts standing close together in the sand like a bare forest, ropes and torn sails between them. Rope ladders, crow's nests and wooden pulleys.",
"Captain's house": "The high carved wooden stern of a great ship, standing alone on a beach like a house with rows of windows. A big stern lantern, a crooked stovepipe and a rope ladder.",
"Stranded flagship": "The broad deck of a huge wrecked ship, with three broken masts and a skull carved over its cabin door. Torn black rigging, smashed railings and rusty cannons.",
"Sea serpent's bones": "The giant skeleton of a sea serpent stretched along a whole beach, with three crushed wooden ships in its coils. A skull as big as a house, and loose planks.",
}
C = {
"Cracked wooden mermaid": ("A painted wooden mermaid from the bow of a ship, standing upright in a mound of sand. Gold coins shine through a crack in her belly.", "The wooden mermaid has a big dark hole in her belly, and the coins are gone.", 1.6),
"Rowing skeleton": ("A skeleton rowing hard in a small wooden boat on dry sand. Behind its back lies a locked box with brass bands.", "The skeleton sits in the boat with resting oars and scratches its skull. The box is gone.", 1.0),
"Stranded pirate": ("A dragonkin woman in a pirate's hat and striped shirt, sitting on a keg and looking sadly at her broken wooden leg.", "She sits on the keg with a sound wooden leg stretched out, grinning widely, her hat waving in the air.", None),
"Wreck looter": ("An elf woman in wet trousers, kneeling beside an upright iron anchor and greedily pulling jewels and clothes out of a drowned passenger's suitcase.", "She kneels there hugging the anchor, her wrists chained together around it, and pouts.", 1.2),
"Purple sea snails": ("A waist-high rock covered with fat sea snails, shining purple dye running down its sides.", "The sea snails sit on a clean grey rock, and the purple dye is gone.", .6),
"Crate of ship's pulleys": ("An open wooden crate half sunk in a mound of sand, full of good wooden pulleys with brass hooks.", "The half-sunk crate is empty except for wet sand.", .6),
"Skeleton parrot": ("The skeleton of a parrot sitting on an upright oar, with three red feathers left and a big sparkling diamond in its beak.", "The skeleton parrot sits on the oar with its beak wide open, and the diamond is gone.", 1.4),
"Captain's washed-up bed": ("A ship captain's carved wooden bed with red curtains, thick soft pillows and warm blankets, a little seaweed on its feet.", "The pillows on the carved bed are flat, and the blankets lie in one untidy heap.", 1.5),
"Message in a bottle": ("A skeleton sailor with his arm stuck in a big green bottle, tugging helplessly at the letter inside. His cutlass lies dropped in the seaweed.", "The skeleton sailor sits in the seaweed and hugs the letter to his ribs, deeply touched. His cutlass lies broken beside the empty bottle.", None),
"Barrel of snapping fish bones": ("An open wooden barrel, fish skeletons leaping out of it in one thick stream, snapping their sharp teeth.", "The fish skeletons lie still in the open barrel with closed mouths.", 1.3),
"Skeleton digging up friends": ("A grim skeleton sailor with a shovel on a heap of sand. Two dead sailors, bare bones too, are already climbing out of it with raised cutlasses.", "The skeleton sailor sits alone on the smooth heap of sand, the shovel across his knees.", 1.2),
"Upside-down skeleton": ("A skeleton pirate stuck head first in a heap of sand, kicking wildly in the air with both heavy boots.", "The skeleton pirate sits beside a hole in the heap of sand and pours the sand out of his boots.", 1.0),
"Wall of driftwood": ("A wall of ships' beams, broken planks and tangled ropes, piled up twice as high as a person.", "The wall of driftwood has a wide gap in it, big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stranded pirate": ("A dragonkin man, broad and strong, in a pirate's hat and striped shirt, sitting on a keg and looking sadly at his broken wooden leg.", "A dragonkin man, broad and strong, in a striped shirt, sits on the keg with a sound wooden leg stretched out, grinning widely, his pirate's hat waving in the air.", None),
 "Wreck looter": ("An elf man with short silver-blond hair, in a loose shirt and wet trousers, kneeling beside an upright iron anchor and greedily pulling jewels and clothes out of a drowned passenger's suitcase.", 'An elf man with short silver-blond hair, in a loose shirt and wet trousers, kneels there hugging the upright iron anchor, his wrists chained together around it, and pouts.', 1.2),
}
