# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
S = "black sky full of stars"
R = {
"White crater plain": ("The bare white surface of the moon, with round craters and sharp hills under a black sky full of stars. White boulders, cracked ground and fine dust.", "cold white starlight", S),
"Green jade road": ("A straight road of green jade with silver lanterns along it, leading over the white moon to a far green palace. White hills under a black sky full of stars.", "the silver lanterns", S),
"Silver crater lake": ("A round crater filled to its edge with still silver water, in which all the stars are mirrored. White rocks, silver reeds and a black sky full of stars.", "the shine of the silver water", S),
"Moon hares' village": ("A white slope with dozens of little round wooden doors in it and small smoking chimneys on top. Stone mortars, baskets of herbs and a black sky full of stars.", "little lanterns beside the round doors", S),
"Golden flower wood": ("A wood of slender silver-grey trees, with thick bunches of tiny golden flowers in their branches. White dust, golden petals and a black sky full of stars.", "the soft glow of the golden flowers", S),
"Round jade gate": ("A high wall of green jade with an open, perfectly round gateway in it, white hares carved all around. Silver lamps on the wall and a black sky full of stars.", "silver lamps on the wall", S),
"Corridor of moon windows": ("A long corridor of green jade with a row of windows, each shaped like a different moon, from a thin crescent to a full circle. Carved pillars and tall white vases.", "silver lamps between the windows"),
"Elixir kitchen": ("A round jade room with a giant bronze cauldron on a blue fire. Jade mortars, silver ladles, and shelves of gourd-shaped bottles in every colour.", "the blue fire under the cauldron"),
"Star watchers' terrace": ("A palace terrace of green jade with giant bronze measuring rings, higher than houses. Carved railings, a bronze telescope, and the blue earth in a black sky full of stars.", "the blue light of the earth", S),
"Moon silk weaving room": ("A high white room with a row of silver looms, the shining cloth floating up from them to the ceiling like smoke. Baskets of silver thread and spinning wheels.", "the glow of the moon silk"),
"Floating banquet hall": ("A great jade hall without a roof, where round tables, lanterns and silver dishes float in the air. Tall green pillars and a black sky full of stars.", "the floating lanterns", S),
"Throne before the earth": ("A white jade throne on high steps, in front of a giant round window filled by the blue earth. Green jade pillars, silver banners and stone hares.", "the blue shine of the earth"),
}
C = {
"Moon woodcutter": ("An exhausted bare-chested man with an axe beside a little golden tree. The cuts in its trunk close again with a golden glow, and his eyes beg for help.", "Only a stump is left of the little golden tree. He sits on it laughing, the axe over his shoulder.", 1.3),
"Spy with a telescope": ("A woman in silver eastern silk, a court spy, sitting on a jade chair and peering down through a long brass telescope. She scribbles eagerly in a notebook.", "She sits tied to the jade chair, her hands behind it, her notebook stuck in her sour mouth.", None),
"Giant moon cakes": ("Three golden-brown moon cakes as big as cartwheels, stacked on a low table. The top one is cut open and full of gold coins.", "Only crusts and crumbs are left on the low table.", 1.0),
"Jade puzzle ball": ("A big hollow ball of finely carved green jade on a wooden stand. More jade balls turn inside it, and in the innermost one is a small box.", "The round openings of all the jade balls stand in line, with nothing inside the innermost one.", 1.4),
"Moon water bowl": ("A jade bowl carried by three stone hares, shining silver water rising out of it in slow round drops.", "The jade bowl on its three stone hares is dry and dull.", 1.1),
"Rack of floating silk": ("A low rack with thick rolls of shining silver silk, their loose ends floating upwards. Tight ropes hold them down.", "The rack is empty, its loose ropes hanging down to the ground.", 1.3),
"Jade dragon with pearl": ("A green jade dragon curled around the top of a stone pillar, holding a pearl as big as a melon that shines like the moon.", "The jade dragon's claws are empty.", 1.9),
"Moon hare with mortar": ("A white hare as tall as a person, in a blue apron, pounding glowing medicine in a stone mortar with a long wooden pestle.", "The white hare stands there contentedly with folded paws beside the empty mortar.", 1.0),
"Guard in an hourglass": ("A giant hourglass with a furious eastern palace guard trapped inside, up to his chest in silver dust. More dust pours down on his helmet.", "All the silver dust has run down. The guard sleeps peacefully in it, buried up to his chin.", 2.1),
"Whirling moon rocks": ("A tall post of green jade with a dozen sharp white rocks whirling around it through the air.", "The white rocks lie in a ring around the foot of the jade post.", 1.8),
"Moon lady waking a statue": ("A beautiful pale lady in floating white silk, pouring liquid moonlight from a silver jug over a stone warrior. His sword arm is already alive and lifts the sword.", "She laughs behind her long sleeve, the silver jug empty on the ground. The warrior is plain grey stone.", None),
"Whirling star globe": ("A big star globe on a stand, its sharp bronze rings spinning wildly around it like blades.", "The bronze rings of the star globe stand still.", 1.4),
"Gate with five moons": ("A closed white double gate in a round frame of green jade. Five silver moons on it, thin, half and full, hang in a muddle.", "The white gate stands open in its jade frame. Its silver moons run in order from thin to full.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Moon woodcutter": ('An exhausted, strong woman with a black braid, a short linen top and trousers, holding an axe beside a little golden tree. The cuts in its trunk close again with a golden glow, and her eyes beg for help.', 'Only a stump is left of the little golden tree. A strong woman with a black braid, a short linen top and trousers sits on it laughing, the axe over her shoulder.', 1.3),
 "Spy with a telescope": ('A handsome man with a neat black topknot, a court spy in silver eastern silk, sitting on a jade chair and peering down through a long brass telescope. He scribbles eagerly in a notebook.', 'A handsome man with a neat black topknot and silver eastern silk sits tied to a jade chair, his hands behind it, his notebook stuck in his sour mouth.', None),
}
