# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Skull post dunes": "High yellow sand dunes with a row of tall wooden posts leading through them, a camel skull and a red rag on each. Half-buried bones and a broken cart wheel.",
"Thorn camel yard": "A round yard fenced with dry thorn branches, with long wooden feeding troughs and bright camel saddles on rails. Heaps of hay, tasselled bridles and water skins.",
"Palm grove": "A thick grove of tall date palms with crossing trunks, ropes and baskets hanging from their crowns. Clusters of ripe dates and fallen palm leaves.",
"Oasis pool": "A clear blue pool under leaning palms, with reeds, flat stones and a few colourful tents on its far side. Water lilies and clay water jars.",
"Striped tents": "A camp lane between big red and white striped tents, their flaps tied open. Brass lamps on poles, woven rugs and low tables.",
"Mud hut lane": "A narrow lane between round mud huts, with crooked ladders, small dark doorways and tall clay jars. Woven baskets and coloured door cloths.",
"Clay oven kitchen": ("A smoky round mud house with three big clay ovens. Hanging copper pans, strings of red peppers and flat round loaves.", "the glow of the clay ovens"),
"Loot hill": "The loot of a hundred caravans piled up like a hill in the open desert: carved chests, marble statues, painted vases and golden birdcages.",
"Cloth-roofed market": "A thieves' market under huge sheets of orange and blue cloth, with wooden stalls of stolen lamps, shoes and curved swords. Heaps of spices and rolled carpets.",
"Camel head spring": "A red rock wall with a row of old stone camel heads, water running from their mouths into a long stone trough. Green ferns and worn carvings.",
"Raider chief's tent": ("An enormous silk tent on golden poles, with a throne made of piled-up cushions. Rich hangings, silver trays of fruit and chests of jewels.", "hundreds of small brass lamps"),
"Half-buried lion": "A giant stone lion with a king's head, half buried in the desert sand, with raiders' tents and red flags between its paws. Cooking pots and wind-worn stone.",
}
C = {
"Saddle full of coins": ("A richly stitched leather camel saddle on a wooden stand, so stuffed with gold coins that they shine through its splitting seams.", "The saddle hangs flat over its wooden stand, its seams open and nothing inside.", 1.1),
"Box in a cactus": ("A tall green cactus with a small iron box stuck between its spiny arms.", "The cactus stands there with its spiny arms up, and the box is gone.", 1.4),
"Woman buried in sand": ("A catfolk woman buried up to her neck in a high heap of sand, only her very annoyed face showing.", "She stands laughing on the flattened heap in dusty travelling clothes and shakes the sand out of her hair.", .7),
"Buyer of stolen goods": ("A sly dragonkin man in a big turban and silk robe, sitting on a red carpet. He weighs stolen jewels on a small brass scale.", "He lies rolled up in the red carpet with a rope around it, only his turban, his cross face and his slippers sticking out.", None),
"Giant snake skin": ("The shed skin of a giant snake, with scales like gold coins, draped in loops over a flat rock.", "The flat rock is bare except for a few loose golden scales.", .9),
"Loaded camel": ("A kneeling camel under a mountain of bundles, pots and rolled cloth, so big that only its head and feet can be seen.", "The camel kneels there with a bare hump and a happy face, without a single bundle.", 1.7),
"Hooded falcon": ("A hunting falcon on a wooden perch, wearing a small golden hood with a big ruby on it.", "The falcon sits bare-headed on its perch and blinks. The golden hood is gone.", 1.2),
"Mint tea table": ("A low brass table with a tall steaming silver teapot, small coloured glasses of mint tea and a plate of honey cakes.", "The coloured glasses are empty, the plate has only crumbs on it, and the teapot has stopped steaming.", .7),
"Raider stuck in a jar": ("A raider in a headscarf stuck bottom first in a big clay jar, arms and legs in the air, red with rage. His sabre lies on the ground.", "He sulks deep in the clay jar, his hands and boots tied together in the air. The sabre is gone.", 1.3),
"Angry stone sun": ("A stone sun with an angry face on a thick stone foot, glowing red-hot and shooting out long flames.", "The stone sun on its foot is grey and cool, its eyes peacefully closed.", 1.7),
"Sleeping guard with hyenas": ("A wolfkin woman in raider's clothes asleep on a stool, a sabre at her belt. The leashes of two snarling hyenas are just slipping out of her hand.", "She sleeps on. The two hyenas lie fastened to her stool by their leashes, their chins on their paws.", None),
"Boastful melon slicer": ("A boastful raider in a headscarf, slicing flying melons with wild strokes of his sabre. Red pieces of melon fly in all directions.", "He sits on the ground eating a red slice of melon, his sabre stuck in the earth beside him.", None),
"Gate with a cobra bolt": ("A wooden gate between two palm trunks, held shut by a live, hissing cobra that is wound through both its handles.", "The gate stands wide open between the palm trunks. The cobra sits swaying in a basket beside it.", 1.9, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman buried in sand": ('A catfolk man buried up to his neck in a high heap of sand, only his very annoyed face showing.', 'He stands laughing on the flattened heap in dusty travelling clothes and shakes the sand out of his hair.', 0.7),
 "Buyer of stolen goods": ('A sly dragonkin woman in a big turban with a jewelled pin and a long silk dress, sitting on a red carpet. She weighs stolen jewels on a small brass scale.', 'She lies rolled up in the red carpet with a rope around it, only her turban, her cross face and her slippers sticking out.', None),
}
