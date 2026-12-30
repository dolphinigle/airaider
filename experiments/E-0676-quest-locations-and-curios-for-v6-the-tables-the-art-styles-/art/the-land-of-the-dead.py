# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
S = "a black, empty sky"
R = {
"White flower meadow": ("An endless pale meadow of tall white flowers under a black, empty sky, with low round hills far away. Silver grass and a few pale standing stones.", "the pale glow of the white flowers", S),
"Lantern road": ("A winding road between two endless lines of iron lanterns on posts, climbing over dark hills under a black, empty sky. Pale grass and grey boulders.", "the long lines of lanterns", S),
"River of stone faces": ("A wide, silent black river under a black, empty sky. A row of huge round grey stepping stones crosses it, each carved with a sleeping face. Pale reeds and thin mist.", "a pale shimmer on the water", S),
"Ticket hall": ("A white marble hall of tall pillars, open to a black, empty sky, with a long row of little ticket windows. Brass railings, stone benches and a pale lamp in every window.", "the pale lamps in the ticket windows", S),
"Hill of left things": ("A hill heaped with all that the dead leave behind: golden crowns, wooden crutches, suitcases, hats, boots and walking sticks. A black, empty sky.", "a few pale lanterns in the heap", S),
"Black fruit orchard": ("Rows of bone-white trees with shining black fruit on their bare branches, under a black, empty sky. White ladders and baskets of black fruit.", "the pale glow of the white trees", S),
"Moon pool": ("A round pool of silver water with a full moon shining in it, although the sky above is black and empty. A low rim of white stones and silver grass.", "the silver glow of the pool", S),
"Bridge of light": ("A slender bridge of pale light, crossing a deep dark valley between two black cliffs under a black, empty sky. White flowers on the ledges, thin mist in the depth.", "the pale glow of the bridge", S),
"Hall of names": ("A gigantic grey stone hall with thousands of small names cut into its walls, from the floor up into the dark. Square pillars, tall ladders and bunches of white flowers.", "small lamps along the walls"),
"Cave of soul jars": ("A low cave of dark earth with shelves cut into its walls, crowded with glass jars, a small pale light in each. Hanging roots and dusty jar lids.", "the pale lights in the jars"),
"Last stairs to heaven": ("A long stair of pale stone climbing from a dark hill up into a black, empty sky, to two shining golden doors as high as mountains. Stone urns and stone lanterns.", "the golden shine of the doors", S),
"Hill of the great scales": ("A round hill with white stone steps and a pair of golden scales as high as a tower, under a black, empty sky. White pillars and bowls of pale fire.", "bowls of pale fire", S),
}
C = {
"Ghost with too much gold": ("A see-through ghost, a man in a rich fur coat, desperately hugging a big open chest of gold coins with both arms.", "He floats a little above the ground beside his empty chest, light and smiling.", None),
"Ghost slime with a box": ("A big lump of see-through blue slime with a gloomy face, a small locked box floating inside it.", "The slime has shrunk to a low, wrinkled heap. The box is gone.", 1.1),
"Woman who is not dead": ("A rosy, very lively wolfkin woman in travel leathers, sitting on a white bench. She shakes a small pale ticket in her fist, furious.", "She sits there laughing with her arms wide open, the torn ticket at her feet.", None),
"Soul catcher": ("A grinning elf woman in a dark veil, kneeling beside a heap of lantern strings. She stuffs small wailing ghosts, thin as smoke, into glass jars.", "She kneels there sulking, her arms and wrists bound by a string of shining lanterns. The glass jars are open and empty.", None),
"Piece of the black sky": ("A jagged piece of black night sky as high as a person's chest, sparkling like a giant gem with hundreds of golden stars.", "Only a low grey splinter without any stars is left.", .8),
"Burial boat": ("A small painted wooden boat on two stones, loaded with rolls of fine cloth, wine jars and bronze tools.", "The boat on its two stones is empty except for one white flower.", 1.0),
"Golden apple tree": ("A small white tree full of long, sharp thorns, one shining golden apple caught in the thick of them.", "The white tree stands there with all its thorns. The golden apple is gone.", 1.7),
"Fountain of forgetting": ("A small white marble fountain of softly glowing silver water. Silver cups stand on its edge, soft cushions lie around it.", "The white fountain is dry, the cups on its edge empty.", 1.3),
"Soul in a jar": ("A tall glass jar with a lead seal. A little see-through ghost knight, a man in full armour, stands inside it and salutes with a shining sword.", "The jar is open and empty. The see-through knight stands beside it, now as big as a person, his shining sword raised.", .9),
"Banshee": ("A see-through ghost woman with long white hair, standing on a stone and screaming with wide open mouth. Rings of sound burst from it, and stones shatter before her.", "She sits on her stone with her eyes closed and hums softly.", 1.4),
"Angel with a trumpet": ("A stone angel with puffed-up cheeks, blowing a long stone trumpet. Two armed ghosts, see-through men, rise before it like smoke.", "The trumpet is stuffed full of white flowers, and the stone angel looks surprised. The two ghosts are gone.", 1.8),
"Angry ghost": ("A roaring, see-through ghost warrior, a broad man in torn mail before a big stone. He lashes out wildly with the torn iron chains on his wrists.", "He sits on the stone with his chin in his hands, tired and calm.", None),
"Gate of names": ("A closed white stone gate between two white posts, covered with hundreds of small carved names, one empty line at the bottom.", "The white gate stands wide open between its posts. All the names on it glow softly.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman who is not dead": ('A rosy, very lively wolfkin man in his prime, in travel leathers, sitting on a white bench. He shakes a small pale ticket in his fist, furious.', 'A rosy wolfkin man in his prime, in travel leathers, sits on a white bench laughing with his arms wide open, a torn pale ticket at his feet.', None),
 "Soul catcher": ('A grinning, slender elf man in a dark hooded cloak, kneeling beside a heap of lantern strings. He stuffs small wailing ghosts, thin as smoke, into glass jars.', 'A slender elf man in a dark hooded cloak kneels there sulking, his arms and wrists bound by a string of shining lanterns. The glass jars beside him are open and empty.', None),
}
