# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Bare beacon hill": "A bare grassy hill with a path winding up to a round tower of rough stones, a tall blue spirit flame burning on its top. Mossy boulders and leaning old stakes.",
"Grassy earth walls": "Two high rings of steep grassy earth around a hill, with a narrow gap cut through them. Old wooden stakes on top, and carved totem posts beside the gap.",
"Walls of firewood": "A yard between long stacks of split firewood, as high as houses, each with its own little roof of turf. Chopping blocks, axes and big wicker baskets.",
"Low tower door": "The foot of a huge round tower of rough mossy stones, with one small low doorway under a stone as big as a cart. Iron bowls with small blue flames.",
"Passage in the wall": ("A narrow, curving passage between two walls of rough stones, with great stone slabs for a roof. Dry moss in the joints, old spears and clay jars.", "small blue flames in the wall"),
"Guards' round room": ("A cosy round room of rough stone with stone beds full of heather and furs, stone cupboards and a square fire pit. Spears, clay pots and woollen cloaks.", "the fire in the fire pit"),
"Firewood hoist": ("The hollow inside of a very high round stone tower, baskets of firewood hanging in it on long ropes. A big wooden winch, stacked logs and iron hooks.", "blue flames in iron baskets"),
"Winding wall stairs": ("A stone stairway climbing along the inside of a round tower wall of rough stones, past narrow slits. Rope railings, stone ledges and old shields.", "thin stripes of daylight through the slits"),
"Room of old helmets": ("A round stone room with hundreds of small niches in its wall, an old bronze or iron helmet in each one. Dried flowers and small clay bowls.", "a little blue light in every niche"),
"Sooty loft": ("A low loft of thick beams under the top of a tower, everything black with soot. Heaps of ash, long rakes and brushes, and cracks between the roof boards.", "blue firelight through the roof cracks"),
"Hall of ancestors": ("A high round stone hall with a ring of heavy carved stone seats along its wall, iron bowls of blue fire burning between them. Old shields, furs and hanging banners.", "the blue fire in the iron bowls"),
"Tower top": "The open top of a round stone tower with a giant stone bowl, from which a blue flame as high as a house rises. A rough stone parapet and stacked logs.",
}
C = {
"Weary chimney sweep": ("A strong dragonkin woman, black with soot from head to foot, sitting tired beside a heap of soot with a worn-out chimney brush.", "She stands there with a clean face and a big smile, the chimney brush over her shoulder.", None),
"Sleeping tower guard": ("A big orc woman in a long thick cloak, asleep on a stool with her chin on her chest, a spear in her arm.", "She sits on the stool awake and grumpy, stuck in her closed cloak like a sack, only her head and her roped hands looking out.", None),
"Ancestor who loves stories": ("A see-through old man of blue light in a warrior's ceremonial dress, sitting on the edge of an open chest that overflows with gold coins, one hand held to his ear.", "He sits on the edge of the empty chest, laughing and wiping a tear from his eye.", None),
"Box in the ashes": ("A big heap of pale ashes with blue embers still glowing in it, the corner of a small iron box sticking out.", "The heap of ashes is grey and cold, with an empty hollow in its side.", .7),
"Crystal fire basket": ("An old iron fire basket on three legs, its bars turned to clear, glittering crystal, little blue flames frozen inside them.", "Only the three black iron legs and the bottom ring of the basket are left.", 1.2),
"Guards' endless scarf": ("A stool with two knitting needles on it, joined to a striped wool scarf so long that it lies there in a big heap.", "The stool stands there with the two bare needles and one short thread of wool.", .7),
"Golden candle snuffer": ("A candle snuffer of pure gold, as long as a spear and set with blue jewels, held on a wooden stand by two iron hooks.", "The wooden stand is empty, its two iron hooks open.", 1.2),
"Eternal flame": ("A big blue flame in a stone bowl on a short pillar, burning without any wood and giving off a soft, kind light.", "Only a tiny blue spark is left in the stone bowl on its pillar.", 1.6),
"Signal fire": ("A tall stack of dry logs with a small red flame at its foot, two big ghostly blue wolves shrinking back from it in fear.", "The whole stack burns high and bright. The two blue wolves beside it are as small as mice.", 1.6),
"Burning moths": ("An iron lantern on a post, a thick swarm of moths with burning blue wings pouring out of it.", "The lantern on its post is dark, and grey moths sit on it quietly with folded wings.", 1.8),
"Flame with two warriors": ("A big blue flame with an angry face, shouting in an iron basket. Two small warriors made of flame leap out of it with burning spears.", "The blue flame is small and low in its basket, its eyes and mouth closed. The two warriors are gone.", 1.7),
"Blue fire hound": ("A big hound made of blue flames, crouching to leap and snapping with burning teeth.", "The hound lies there wagging its burning tail, a thick piece of firewood between its teeth.", 1.0),
"Doorway full of firewood": ("A rough stone doorway, two posts and a beam, stuffed with split firewood from the bottom to the top.", "The stone doorway is open, with a heap of firewood beside each post.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Weary chimney sweep": ('A strong dragonkin man in a work shirt with rolled-up sleeves, black with soot from head to foot, sitting tired beside a heap of soot with a worn-out chimney brush.', 'The strong dragonkin man in a work shirt with rolled-up sleeves stands there with a clean face and a big smile, the chimney brush over his shoulder.', None),
 "Sleeping tower guard": ('A big orc man with a black topknot and a long thick cloak, asleep on a stool with his chin on his chest, a spear in his arm.', 'The big orc man with a black topknot sits on the stool awake and grumpy, stuck in his closed cloak like a sack, only his head and his roped hands looking out.', None),
}
