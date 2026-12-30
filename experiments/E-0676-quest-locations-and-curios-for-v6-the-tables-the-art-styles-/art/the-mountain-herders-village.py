# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Herders' path": "A steep green mountainside with a path climbing up it in many bends, between low walls of loose stones. Grassy ledges, small stone heaps and snowy peaks.",
"Goat pens": "Round pens of loose stone walls, one above another on a steep green slope, with hay racks and little wooden gates. Water troughs, salt stones and tufts of wool.",
"Round stone huts": "A row of round stone huts with grass growing on their roofs, close together on a high mountain ledge. Painted wooden doors, goat horns and stacked firewood.",
"Blanket ledge": "A wide mountain ledge full of bright striped blankets, hung on long ropes before snowy peaks. Wooden poles, baskets of wool and small stone walls.",
"Wool dyeing place": "A green mountain slope with big clay pots of dye boiling over small fires. Thick red, blue and yellow wool drying on poles, and stirring sticks.",
"Mountain terraces": "Narrow green and golden fields, stepped up a mountainside like a giant staircase. Low stone walls, little water channels and bundles of barley.",
"Cheese cave": ("A cool rock cave with hundreds of round yellow goat cheeses hanging from its roof in nets. Wooden shelves, milk jugs and salt tubs.", "small oil lamps between the cheeses"),
"Weavers' round house": ("A round stone room with wooden looms and half-woven striped carpets, balls of coloured wool piled up to the roof. Spindles, baskets and goat skins.", "a round iron stove"),
"Grass rope bridge": "A deep mountain gorge with a long bridge of plaited grass sagging across it to a few round stone huts. Thick grass ropes, wooden posts and a thin waterfall.",
"Pass of stone men": "A bare pass between two snowy peaks, with dozens of stone piles dressed up in striped woollen hats and scarves. Small offerings of cheese and coloured yarn.",
"Elders' horn hall": ("A big round stone hall, its roof held up by giant goat horns, with a ring of stone seats. Striped blankets on the walls, drums and carved staffs.", "the great fire between the seats"),
"Giant stone goat": "A high flowery meadow before a giant goat carved out of a mountain, its curled horns as big as towers. Striped banners, stone heaps and bowls of milk.",
}
C = {
"Bride's gold blanket": ("A striped woven bridal blanket on a wooden stand, gold coins hanging all along its edges like a fringe.", "The striped blanket hangs on its wooden stand without a single coin.", 1.3),
"Wooden goat with box": ("A painted wooden goat on a wide stand, a small box squeezed in between its two curled horns.", "The two horns of the wooden goat stand wide apart, with nothing between them.", 1.3),
"Unloved horn player": ("A big orc man sitting sadly beside a very long wooden mountain horn, a heap of thrown old boots all around him.", "He sits up beaming among the old boots, the long horn over his shoulder.", None),
"Goat thief in disguise": ("A wolfkin man with a white sheepskin over his head and back, squatting on the ground and chewing hay like a sheep.", "He sits there with a sour face, his hands and feet all tied together, hay in his mouth.", None),
"Bush of yeti hair": ("A thorn bush full of long, shining tufts of silver-white yeti hair.", "The thorn bush is bare, many of its twigs cut short.", 1.1),
"Cart on cheese wheels": ("A small wooden cart that has two big round yellow cheeses in place of wheels.", "The small wooden cart lies flat on its axle, without any wheels.", .9),
"Golden fleece": ("A sheepskin with shining golden wool, nailed to a thick wooden frame with big bronze nails.", "The thick wooden frame is bare, with only small nail holes along its edges.", 1.4),
"Steaming hay bath": ("A wide wooden tub heaped with warm, steaming mountain hay full of blue and yellow flowers.", "The hay in the wooden tub is cold and pressed flat, without any steam.", .8),
"Spitting llama": ("A big white llama tied to a post, spitting a man in a wooden mask right in the eyes. He stumbles back blindly, his spear on the ground.", "The llama stands free with its nose held high. The man sits before it, wiping his wet face, his mask on the ground.", 1.2),
"Cyclops shepherd": ("An angry giant cyclops man in a sheepskin, with one big eye in his forehead, swinging a shepherd's crook as long as a mast.", "The giant sits there snoring, his one big eye shut, the crook across his knees.", 2.2),
"Goat with iron horns": ("A woman in a striped poncho fastening long iron points on the horns of a giant goat, which lowers its head and snorts.", "The iron points lie on the ground, and the giant goat stands beside the woman and chews her poncho.", 1.3),
"Blanket tossers": ("Three laughing women with a striped blanket stretched between them, flinging a frightened man high into the air.", "The three women toss a fat straw doll into the air and laugh.", 2.0),
"Goat in a gate": ("A huge long-haired goat standing stubbornly in a narrow gate between two stone posts, its horns as wide as the gate.", "The gate between the stone posts is free, and the huge goat lies beside it, chewing.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unloved horn player": ('A big, beautiful orc woman with two long braids and a bright woven dress, sitting sadly beside a very long wooden mountain horn, a heap of thrown old boots all around her.', 'The big, beautiful orc woman with two long braids and a bright woven dress sits up beaming among the old boots, the long horn over her shoulder.', None),
 "Goat thief in disguise": ('A wolfkin woman in a leather top and trousers with a white sheepskin over her head and back, squatting on the ground and chewing hay like a sheep.', 'The wolfkin woman in a leather top and trousers sits there with a sour face, her hands and feet all tied together, hay in her mouth.', None),
}
