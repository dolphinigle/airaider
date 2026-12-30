# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Striped barrier road": "A straight sandy road between tall pines, closed by a striped barrier pole. A striped sentry box, a row of white painted stones and an army's blue flag.",
"Obstacle course": "A sandy clearing in a pine forest with an army's obstacle course in one straight line. Climbing walls of logs, rope nets, balance beams and hanging ropes.",
"Row of toilet huts": "Twelve little wooden toilet huts in a perfect row before tall pines, each with a heart cut into its door. Tin buckets and a neat fence of birch poles.",
"Straight tent street": "Two rows of white army tents as straight as a ruler, a pair of black boots standing before each one. Taut ropes, lanterns on poles and tall pines beyond.",
"Shirt-drying pines": "Long ropes between tall pines, hung with hundreds of white shirts and long underpants, all the same. Wash tubs, wicker baskets and wooden pegs.",
"Army saddle shed": "A long open shed of fresh pine logs, with leather saddles, bridles and feed bags hanging in exact rows. Hay bales, water troughs and polished stirrups.",
"Kettle row": "A long canvas roof over a trench of fire, with ten black kettles hanging above it on chains. Giant ladles, sacks of beans and chopped firewood.",
"Army band's clearing": "A round pine clearing with a half circle of log benches and iron music stands. Big brass horns, drums on wooden racks and a small conductor's stand.",
"Supply tent": ("A high canvas tent with crates, barrels and sacks stacked up to its roof in perfectly straight towers. Wooden ladders, scales and coils of rope.", "lanterns on the tent poles"),
"Uniform tent": ("A long white tent with endless rails of blue soldiers' coats and shelves of black boots. A row of tailor's dummies, brass buttons and stacked hats.", "bright lamps along the tent poles"),
"Parade ground": "A huge square of raked yellow sand between straight rows of white tents and tall pines. A flagpole as high as a ship's mast and a wooden grandstand with blue bunting.",
"Colonel's great tent": ("A blue and gold tent as big as a church, with a whole wall of army flags. A carved desk, a camp bed with curtains and a rack of polished sabres.", "golden candle stands"),
}
C = {
"Tuba full of coins": ("A big brass tuba in a wooden stand, its wide mouth filled to the edge with gold coins.", "The brass tuba stands in its wooden stand, its wide mouth dark and empty.", 1.1),
"Toilet hut with box": ("A little wooden toilet hut buzzing with flies, a heart cut into its half open door. A small locked box stands on the seat.", "The door of the little hut stands wide open, and the seat is empty.", 1.4),
"Pine cone painter": ("A big orc woman in a soldier's shirt before a mountain of pine cones, half of them painted white. She holds a dripping brush and looks up pleadingly.", "She sits before the pine cones with a wide grin, an army pack on her back and the brush behind her ear.", None),
"Army cook": ("A proud catfolk man in a cook's apron over a blue uniform, leaning on a thick wooden post and tasting soup from a ladle.", "He stands tied to the wooden post with thick rope, his hands behind it, his face sour and the ladle in his belt.", None),
"Amber pine stump": ("The wide stump of a very old pine, with lumps of glowing golden amber as big as fists in its cracks.", "The cracks of the old stump are dark and empty.", .6),
"Cart of rolled-up tents": ("A wooden handcart stacked high with neatly rolled white tents and bundles of new wooden pegs.", "The handcart is empty except for one wooden peg.", 1.0),
"Goat with a medal": ("A white goat in a little blue army coat, standing proudly on a wooden box, a golden medal with a big diamond on its chest.", "The goat stands on its box and chews, its little blue coat bare of any medal.", 1.0),
"Kettle of bean stew": ("A fat black kettle of steaming bean stew hanging from three poles over a low fire, a stack of tin plates beside it.", "The kettle hangs scraped clean over grey ashes, dirty tin plates beside it.", 1.1),
"Bathing soldier": ("A man singing with closed eyes in a small wooden tub, up to his neck in foam. A soldier's blue uniform and a sword lie on a stool beside him.", "He stares out of the foam with wide eyes and a red face, the stool beside him empty.", .8),
"Careless tree fellers": ("Two men in soldiers' blue coats swinging axes without looking up, a tall pine crashing down beside them, others already lying on the ground.", "The two men sit on a felled trunk and rest, their hands empty, stumps all around them.", 2.1),
"Bugler on a stump": ("An elf man in a blue coat, sitting on a tree stump with a brass bugle at his lips, his cheeks already puffed up.", "He sits on the stump with his lips pressed together, the bugle on the ground before him.", None),
"Tangled war horse": ("A huge black war horse tangled up in a fallen white tent and its ropes, rearing and kicking wildly.", "The black war horse stands there calmly beside a heap of white canvas and ropes.", 1.5),
"Drill sergeant": ("A huge dragonkin woman in a blue coat, her hands on her hips, shouting before a closed camp gate of pine logs between two posts.", "The gate between its two posts stands wide open. She salutes beside it with a straight back.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Pine cone painter": ("A big, muscular orc man in a soldier's shirt before a mountain of pine cones, half of them painted white. He holds a dripping brush and looks up pleadingly.", 'He sits before the pine cones with a wide grin, an army pack on his back and the brush behind his ear.', None),
 "Army cook": ("A proud catfolk woman in a cook's apron over a blue uniform, leaning on a thick wooden post and tasting soup from a ladle.", 'She stands tied to the wooden post with thick rope, her hands behind it, her face sour and the ladle in her belt.', None),
}
