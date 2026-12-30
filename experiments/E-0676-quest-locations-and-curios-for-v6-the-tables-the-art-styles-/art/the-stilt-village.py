# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Zigzag fish fences": "A shallow lake bay with long zigzag fences of woven willow for catching fish, reed huts on tall stilts far behind. Fish baskets, tall reeds and mooring poles.",
"Village pier": "A long crooked pier with canoes tied along it, leading out to reed huts on tall stilts. Mooring posts with carved heads, nets and fish traps.",
"Under the huts": "The dim space below a stilt village, a forest of thick mossy stilts with nets and canoes hanging between them. Ladders, dripping weed and still green water.",
"Street on stilts": "A row of reed huts high on their stilts, joined by swaying plank bridges, washing hung between them. Painted masks, flower pots and rope ladders.",
"Canoe market": "A round basin between reed huts on stilts, crowded with canoes full of melons, clay pots and flowers. Woven sunshades, hanging fish and plank bridges.",
"Net menders' hut": "A long open reed hut with one giant unfinished net stretched across it like a spider's web. Strings of wooden floats, spools of cord and low stools.",
"Reed boat beach": "A flat lake shore with half-built boats made of thick golden bundles of reeds. Coils of grass rope, wooden mallets and stacks of cut reeds.",
"Duck village": "A fenced pond full of tiny reed duck houses on stilts, each with its own little ramp. Water lilies, a willow fence and feeding troughs.",
"Inside a reed hut": ("A small golden room of woven reeds, with hammocks and hanging gourds. Painted paddles, fish traps, clay pots and folded mats.", "the fire in the clay hearth"),
"Lake lookout": "A high wooden lookout platform with a railing of crooked branches, far above reed roofs and a wide blue lake. A shell horn, a drum and feathers.",
"Crocodile temple": "A wooden temple on thick stilts in a lake, built like a giant crocodile with its open jaws for a door. Painted scales, torches and strings of shells.",
"Chief's reed hall": "An enormous hall of golden reed arches, open to a lake at its end, a painted war canoe hung over a high seat. Woven banners, drums and carved paddles.",
}
C = {
"Hollow wooden duck": ("A painted wooden duck as big as a barrel, gold coins shining through a crack in its back.", "The back of the wooden duck is open, and it is hollow and empty inside.", .8),
"Little spirit house": ("A tiny reed spirit house on a post, a small locked box filling its open door, smoking incense sticks beside it.", "The open door of the tiny reed house is empty, the incense burned down to grey stubs.", 1.5),
"Knight who cannot swim": ("A big man in full knight's armour, sitting on the ground and hugging a wooden mooring post in fear, a puddle around him.", "He stands upright beside the post with a brave grin and one fist raised.", None),
"Thief in a basket": ("A sly catfolk woman hiding in a tall reed basket, its lid on her head like a hat, stolen silver cups in her arms.", "The lid is tied down on the reed basket, her angry eyes looking out below it, her roped hands hanging over the edge.", 1.1),
"Glowing waterweed": ("A wooden drying rack hung with long waterweed that glows blue and green like lamps.", "The weed on the wooden rack is brown and dry, without any glow.", 1.4),
"Canoe full of fish": ("A canoe pulled up onto two logs, heaped to the edge with shining silver fish.", "The canoe on its two logs is empty, a few silver scales inside.", .8),
"Net mender with pearl": ("An elf man in reed clothes sitting over a torn fishing net, a black pearl as big as a fist tied to it as a weight.", "He sits smiling over his net, a dull grey lump of lead tied to it as a weight.", None),
"Little fish foot bath": ("A long hollow log full of steaming warm water with a swarm of tiny silver fish, folded towels on its edge.", "The hollow log is half empty and muddy, the little fish at its bottom fat and round, wet towels on its edge.", .6),
"Guard on wobbly stilts": ("A man in a wooden mask and war paint with a spear on two tall, thin stilts, waving his arms wildly to keep his balance.", "He sits dazed on the ground, the broken stilts and his spear around him.", 2.0),
"Hut about to fall": ("A tiny reed hut on four cracked stilts, tilted far over, pots, stones and heavy boards raining out of it.", "The tiny hut stands straight on its stilts, propped up by a thick new post.", 2.1),
"Guard crane": ("A startled grey crane on one leg above a bronze bowl, a heavy stone just slipping out of its other foot.", "The crane dozes on one leg above the bronze bowl, which is full of soft green moss.", 1.2),
"Claws in a barrel": ("A big rain barrel with a giant crayfish in it, its two huge red claws reaching out over the edge and snapping.", "The two red claws hang limply over the edge of the barrel, tied shut with cord.", 1.3),
"Host with raw eel": ("A broad, smiling man in body paint before a closed reed gate between two posts, holding out a plate with a slimy raw eel.", "The reed gate between its posts stands wide open. He bows beside it with an empty plate.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight who cannot swim": ("A tall, beautiful woman with short red hair in full knight's armour, sitting on the ground and hugging a wooden mooring post in fear, a puddle around her.", "The tall, beautiful woman with short red hair in full knight's armour stands upright beside the wooden post with a brave grin and one fist raised.", None),
 "Thief in a basket": ('A sly catfolk man in a dark vest hiding in a tall reed basket, its lid on his head like a hat, stolen silver cups in his arms.', 'The lid is tied down on the reed basket with a catfolk man inside, his angry eyes looking out below it, his roped hands hanging over the edge.', 1.1),
}
