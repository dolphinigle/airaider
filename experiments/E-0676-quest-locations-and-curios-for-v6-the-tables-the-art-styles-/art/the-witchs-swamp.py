# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Skull post shore": "The edge of a black swamp, with ox skulls on crooked posts and bare white birches in the mist. Dead reeds, black pools and a broken fence.",
"Road of coffin lids": "A narrow road of old wooden coffin lids laid across black mud, with dead reeds on both sides. Rusty handles, crooked posts and dark puddles.",
"Field of muddy hands": "A wide plain of black mud with hundreds of grey hands reaching out of it like plants. Dead reeds, a sunken cart wheel and thin mist.",
"Low willow tunnel": "A long green tunnel of old willows, their branches and grey moss hanging down to black water. Twisted roots, water lilies and pale mushrooms.",
"Drowned farm roofs": "The thatched roofs and stone chimneys of a sunken village, looking out of still black water. A church tower's tip, reeds and a floating door.",
"Peat diggers' pit": "A wide square pit cut into brown peat, with neat steps in its walls and rows of blocks laid out to dry. Long spades, wheelbarrows and brown puddles.",
"Green glowing pools": "Round pools that glow poison green between dark tufts of grass, with fat slow bubbles on them. Dead stumps, bones and curling green mist.",
"Sunken boat creek": "A black creek between twisted dead oaks, with a row of half-sunken wooden rowing boats along its far bank. Torn nets, broken oars and grey moss.",
"Skull lamp garden": "A garden of black and red flowers behind a high fence of bones, with a glowing skull on every post. Giant pumpkins, a crooked gate and thorny vines.",
"Witch's crooked room": ("A round, crooked wooden room with a black iron stove, a huge feather bed and bunches of roots and dried toads on every beam. Jars, a broom and a kettle.", "the fire in the black stove"),
"Drowned giant's hand": "A grey hand as high as a house, reaching out of a black lake, with willows growing between its fingers. Moss, hanging waterweed and an old iron ring.",
"Witch's sleeping hut": "A witch's crooked wooden hut sitting like a hen on a giant nest of branches, its two huge chicken legs folded under it. A smoking chimney and round windows.",
}
C = {
"Drowned tax collector": ("A zombie in a wide official's hat, sunk in a heap of mud up to his belt, holding a fat bag of gold coins high above his head.", "He salutes out of the heap of mud with an empty hand.", 1.2),
"Giant egg with box": ("A chicken egg as big as a barrel in a nest of straw, a small locked box showing through a hole in its shell.", "The two halves of the big eggshell lie in the straw, both of them empty.", .9),
"Man held by hands": ("A frightened elf man in fine riding clothes, sitting on a tree stump. Four muddy grey hands reach out of the ground and hold on tightly to his boots.", "He sits on the stump barefoot and laughing, while the muddy hands hold two empty boots.", None),
"Witch with giant stocking": ("A cackling woman in a witch's pointed hat on a stool, knitting a huge striped stocking. A grey zombie hand sticking out of the ground holds the wool for her.", "She sits stuck in the stocking up to her chest, her hands tied with wool. The zombie hand is gone.", None),
"Cart of witch's jars": ("A handcart with shelves full of glass jars: eyes, claws, glowing green moss and things that still wriggle.", "The shelves of the cart are empty except for one jar of pickled cucumbers.", 1.4),
"Peat sledge": ("A wooden sledge stacked high with dry brown blocks of peat.", "The sledge is empty except for a few brown crumbs.", .9),
"Dead lady's hand": ("A small grave mound, and reaching out of it a lady's slender grey hand with a gold ring and a big emerald on its finger.", "The grey hand rests softly on the mound, with no ring on its finger.", .7),
"Magic cauldron": ("A black cauldron on three iron chicken feet, full of steaming, glittering pink soup, a ladle in it and wooden bowls around it.", "The cauldron is empty, with a pink rim and used wooden bowls around it.", 1.1),
"Caged knight's ghost": ("The shining white ghost of a knight in an iron cage, shaking his sword through the bars. Two zombies duck away from him in fear.", "The cage stands open. The ghost leans on his sword before it, one foot on the two beaten zombies.", 1.9),
"Swollen toads": ("Six green toads on a mossy log, blown up like balloons and spitting long jets of purple poison.", "Six small flat toads sit on the mossy log and look relieved.", .9),
"Drowned bagpiper": ("A zombie hung with waterweed, blowing his bagpipes with fat round cheeks. Muddy grey hands already rise out of the ground around him.", "He looks down sadly at the flat, empty bagpipes in his arms, and the hands are gone.", None),
"Sticky sundew": ("A giant red sundew plant with long, curling arms full of sticky, shining drops, reaching out greedily in all directions.", "All the arms of the sundew are curled tightly around a big ham.", 1.6),
"Five-headed hydra": ("A big green swamp hydra lying there like a scaly wall, its five heads on long necks hissing in five directions.", "The hydra sits sulking, its five necks tied in one big knot, an open way beside it.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man held by hands": ('A frightened elf woman with a dark brown ponytail, in a fine riding jacket and trousers, sitting on a tree stump. Four muddy grey hands reach out of the ground and hold on tightly to her boots.', 'An elf woman with a dark brown ponytail, in a fine riding jacket and trousers, sits on a tree stump barefoot and laughing, while four muddy grey hands from the ground hold two empty boots.', None),
 "Witch with giant stocking": ("A cackling man with a pointed blond beard and a warlock's pointed hat, on a stool, knitting a huge striped stocking. A grey zombie hand sticking out of the ground holds the wool for him.", "A man with a pointed blond beard, a warlock's pointed hat over one eye, sits on a stool stuck in a huge striped stocking up to his chest, his hands tied with wool.", None),
}
