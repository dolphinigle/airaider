# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of the great bubble": ("A marble road that begins at a high clear wall of air, with the dark blue sea standing behind it. Bronze lamp posts, big stranded shells and wet seaweed.", "blue glowing corals and bronze lamps"),
"Street of drowned columns": ("A broad marble street between rows of broken columns, with seaweed in every window and a shimmering bubble of air high above. Fallen statues, dry fountains and barnacles.", "glowing jars on the broken columns"),
"Merfolk's shell market": ("A round market square with stalls made of giant upright shells, hung with nets, sponges and strings of dried fish. Coral counters, baskets and ruined marble houses.", "pearl lamps in the shell stalls"),
"Coral flower beds": ("An old town garden of a marble city, its trees dead and bare, corals in red, yellow and violet growing in the flower beds. Marble benches, urns and a low balustrade.", "the softly glowing corals"),
"Ship on the roofs": ("A street of marble houses with a whole wooden sailing ship lying across their broken roofs. Hanging ropes, torn sails, broken tiles and cracked balconies.", "old ship's lanterns hanging from the wreck"),
"Street of rain": ("A narrow stepped street between marble houses where it always rains, with patched sailcloth stretched from house to house. Overflowing jars, gutters and bright green moss.", "blue lamps under the sailcloth"),
"Room with a sea wall": ("A rich marble room with painted walls, its back wall gone, the open sea standing there like a huge blue window. Low couches, bronze tables and tall vases.", "the blue glow of the sea"),
"Jar storehouse": ("A long vaulted storehouse of pale stone, with hundreds of clay jars as tall as people, standing in rows and crusted with shells. Stone shelves, ladders and broken pots.", "oil lamps on the vault's pillars"),
"Trident hall": ("A high hall of green marble turned into a barracks, with racks of bronze tridents, wet hammocks and shields of turtle shell. Fish barrels and coral benches.", "green glass lamps on the pillars"),
"Sea king's stairs": ("The foot of a very broad marble stair, between two giant bronze mermen who blow on shells. Seaweed garlands, marble balustrades and bronze fire bowls.", "fires in the bronze bowls"),
"Sea king's throne room": ("A long hall of green marble pillars, with a golden throne on a hill of coral and the sea shining through its glass roof. Pearl garlands and golden tridents.", "a blue shine through the glass roof"),
"Shell that breathes air": ("A round marble temple around a gigantic silver shell, streams of bright bubbles and air pouring out of its mouth. White columns, bronze bells and rings of low steps.", "a silver glow out of the shell"),
}
C = {
"Collector of human things": ("A merfolk woman at a table, hugging an old leather boot and a fork like treasures, a big heap of gold coins in front of her.", "She holds a bent spoon up to the light like a jewel. Her table is bare of gold.", None),
"Thinker on a box": ("A marble statue of a bald old thinker with his chin in his hand, sitting on a small locked treasure chest with golden bands.", "The marble thinker sits flat on the ground, still thinking. The chest is gone.", 1.5),
"Man in a fish bowl": ("An elf man sitting unhappily in a giant round glass bowl, with sand and a tiny toy castle beside him.", "He stands in front of the open bowl, stretching with a happy laugh, the tiny castle under one arm.", 1.4),
"Greedy treasure diver": ("A wolfkin woman in a leather diving hood, kneeling and greedily stuffing golden plates into a big net.", "She sits wrapped up in her own net among the golden plates, her roped hands and her cross face sticking out.", None),
"Statue with coral hair": ("A statue of a white marble lady, a great tower of bright orange coral growing on her head like hair.", "The marble lady is completely bald, and looks surprised.", 1.8),
"Jars of fish sauce": ("A wooden stand with four tall clay jars, one of them open and full of golden-brown fish sauce, a long ladle in it.", "The four clay jars stand open and empty in their wooden stand, the ladle on the ground.", 1.1),
"Crown among sea urchins": ("A golden crown and a sceptre on a purple cushion on a marble stand, black sea urchins packed around them like a thorn hedge.", "The purple cushion lies empty on its marble stand, the black sea urchins still around it.", 1.2),
"Octopus with towels": ("A friendly pink octopus as big as a person beside a marble bench, holding warm white towels and bottles of golden oil in its arms.", "The pink octopus sits there content with folded arms, the used towels in a heap and the bottles empty.", 1.1),
"Hot bronze stove": ("A big bronze stove, glowing red with heat, and two merfolk men in guard's armour, limp and wrinkled before it like dried herrings.", "The stove roars with all its doors open. The two guards lie flat on their backs with their tongues out.", 1.5),
"Cracked sea pipe": ("A thick marble water pipe on two stone blocks, a hard white jet of water shooting out of a long crack in it.", "The marble pipe is wrapped up tightly all around the crack, and only one drop hangs from it.", 1.1),
"Water clock with a bell": ("A tall bronze machine with a glass tank, full of water almost to the top. A hammer is raised high over a big bronze bell.", "The glass tank is empty, and the hammer hangs down without touching the big bell.", 1.8),
"Hungry sharkman": ("A sharkfolk man with a napkin around his neck, leaning far over his plate of seaweed on a small table and snapping with wide open jaws.", "The sharkfolk man eats his seaweed obediently with a fork, his eyes on his plate.", 1.2),
"Whirlpool in an archway": ("A marble archway filled by a roaring blue whirlpool, which stands upright and spins like a wheel.", "The marble archway stands open and dripping wet, with nothing in it but air.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a fish bowl": ('An elf woman with a long red braid and a green dress, sitting unhappily in a giant round glass bowl, with sand and a tiny toy castle beside her.', 'She stands in front of the open glass bowl in her green dress, stretching with a happy laugh, the tiny castle under one arm.', 1.4),
 "Greedy treasure diver": ('A strong wolfkin man in a leather diving hood and leather diving suit, kneeling and greedily stuffing golden plates into a big net.', 'He sits wrapped up in his own net among the golden plates, his roped hands and his cross face sticking out.', None),
}
