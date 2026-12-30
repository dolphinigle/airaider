# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Long cliff stairs": "Long stone stairs running in zigzags up a sheer grey cliff, to a small red temple far above. Iron chains for a railing, crooked pines and little stone lanterns.",
"Gate of bronze fists": "A heavy red temple gate with a curved tile roof, its two wooden doors studded with rows of bronze fists. Red walls, stone lions and a big bronze bowl for incense.",
"Stone training yard": "A wide yard between red temple halls, with long rows of wooden training dummies along its back. Stone weights, racks of staffs and a great drum under the eaves.",
"Field of posts": "Dozens of tall wooden posts rising out of a deep gap in the mountain, their flat tops worn smooth by fighting feet. Grey cliffs, mist and a few bent pines.",
"Water carriers' spring": "A mountain spring pouring into a long stone trough, with a hundred wooden buckets standing in rows beside it. Carrying poles, wet moss and grey rocks.",
"Monks' waterfall": "A thin waterfall crashing down from a great height onto a row of round stones, sat smooth over hundreds of years. Wet black cliffs, ferns and a small stone shrine.",
"Iron hand room": ("A dark, hot room with black iron pots of sand on glowing stoves. Heavy leather sandbags hang from the sooty beams, over clay jars and rolls of bandage.", "the glowing stoves"),
"Long weapon hall": ("A long red wooden hall with staffs, hooked swords, spears and iron fans standing in racks along its wall. Carved beams, round shields and silk tassels.", "red paper lanterns"),
"Wall of fist holes": "A high grey cliff wall, covered with thousands of dents and handprints beaten into the rock. Fallen stone chips, a few pines and a worn wooden bench.",
"Room of painted fighters": ("A hall whose white walls are painted all over with hundreds of small fighting monks, who show every kick and blow. Dark wooden beams and a low altar with a bronze bowl.", "brass oil lamps along the walls"),
"Hall of bronze fighters": ("A dark, high hall with two rows of giant bronze monks, each in a different fighting pose. Massive red pillars, hanging chains and a carved ceiling.", "iron fire bowls between the bronze monks"),
"Ring above the clouds": "The bare round top of a lonely rock needle, high above a sea of clouds. A red chain hangs around its rim from stone posts with small bronze lions, and behind it are only clouds and the tips of other rock needles.",
}
C = {
"Old fist champion": ("A strong old woman with a silver braid, bandaged fists and a champion's broad golden belt, sitting on a stool. She waves eagerly with a hopeful smile.", "She stands in front of the stool, laughing, the champion's belt around her waist and a bag over her shoulder.", None),
"Cheating fighter": ("A boastful wolfkin man on a bench, tucking a horseshoe into the bandage of his fist. A square wooden neck yoke leans beside him.", "He sits with his neck in the wide wooden yoke and his wrists roped. A steamed bun lies on it, too far away to bite.", None),
"Pot of hot sand": ("An iron pot on a small glowing stove, full of steaming hot sand with gold coins glittering in it.", "The sand in the iron pot is dug over, without one coin.", 1.1),
"Box in brick stack": ("A neat stack of grey bricks, the corner of a small iron box looking out of its middle.", "The bricks lie there in two broken heaps, without any box.", .6),
"Giant ginseng root": ("A golden ginseng root shaped like a fat little man, with fine root hairs and a tuft of leaves. It sits up to its hips in a wooden tub of earth.", "The wooden tub has only a deep hole left in its earth.", 1.0),
"Rack of monks' robes": ("A long bamboo rack hung with freshly washed orange monks' robes.", "The long bamboo rack is bare.", 1.6),
"Bronze master's hand": ("A bronze statue of a monk sitting with crossed legs. A big green jewel lies on his open palm, his fingers bent like a trap about to snap shut.", "The bronze monk's hand is closed into a fist, without any jewel.", 1.3),
"Pot of tiger ointment": ("A big clay pot with a roaring tiger painted on it, full to the edge with thick red ointment.", "The clay pot is scraped clean, a wooden spoon standing in it.", .7),
"Dummy that hits back": ("A wooden training dummy with six whirling arms, beating up two eastern palace guards. They reel with crossed eyes, their helmets crooked.", "The dummy stands still. The two palace guards lie at its foot in a heap, fast asleep, their spears broken.", 1.2),
"Monk chopping stone slabs": ("A huge bare-chested monk, chopping stone slabs on two blocks with his bare hand. Sharp pieces of stone fly off in all directions.", "He sits smiling beside his broken slabs, a steaming bowl in his hands.", None),
"Sleeping gong monk": ("A thin monk in an orange robe, asleep on one leg beside a big bronze gong. He is tipping over, his lifted stick only a finger away from the gong.", "He is still asleep on one leg beside the gong, a long white radish lifted in his hand.", None),
"Monkey with a staff": ("A big golden monkey in a red waistcoat, squatting on a wooden post and whirling a long staff wildly around itself.", "The golden monkey squats on the post and scratches its head, the long staff lying on the ground.", 1.7),
"Stone lifting gate": ("A closed gate between two stone posts, its door one heavy slab of grey stone with two iron handles low down.", "The stone slab is raised high between its posts on two stone blocks, the way under it wide open.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Old fist champion": ("A strong, handsome old man with a silver topknot and short beard, bandaged fists and a champion's broad golden belt, sitting on a stool. He waves eagerly with a hopeful smile.", "A strong old man with a silver topknot and short beard stands in front of a stool, laughing, the champion's golden belt around his waist and a bag over his shoulder.", None),
 "Cheating fighter": ('A boastful, athletic wolfkin woman in a sleeveless training jacket and trousers on a bench, tucking a horseshoe into the bandage of her fist. A square wooden neck yoke leans beside her.', 'An athletic wolfkin woman in a training jacket and trousers sits with her neck in a wide wooden yoke and her wrists roped. A steamed bun lies on it, too far away to bite.', None),
}
