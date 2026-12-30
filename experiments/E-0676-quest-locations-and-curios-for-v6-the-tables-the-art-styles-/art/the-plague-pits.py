# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Row of yellow flags": "A long row of ragged yellow flags on tall poles at the edge of a bare grey plain. Broken fences, a warning skull on a stake and dead thorn bushes.",
"Road of broken carts": "A straight road across a bare grey plain, lined with broken two-wheeled wooden carts and lost wheels. Torn sacks, shovels and scraps of cloth.",
"White lime hills": "Round hills of white lime as high as houses, with wooden ramps leading up to them. Wheelbarrows, shovels and torn paper sacks.",
"Pit diggers' hut": ("A long, low plank hut with wooden bunk beds, a cold iron stove and a row of muddy boots. Shovels, black coats on nails and tin mugs.", "an oil lamp on the table"),
"Long open pit": "A long, deep burial trench in grey earth, with ladders down its sides and planks laid across it. Heaps of earth, ropes and white lime.",
"Field of wooden stakes": "Thousands of small wooden stakes in straight rows across a bare grey plain, up to the horizon. Faded ribbons, small stones and one leaning cross.",
"Black pyres": "Three burnt-out heaps of black beams, as high as towers, on a wide plain of ash. Iron chains, charred wheels and thin threads of smoke.",
"Lime burners' ovens": "Three fat stone ovens built into a slope, with glowing red mouths, white dust over everything. Ramps, stacks of firewood and broken white rock.",
"Bone pit": "The bottom of a deep round pit, its walls packed with layer upon layer of old bones and skulls. Wooden ladders, ropes and streaks of white lime.",
"Ghouls' tunnel": ("A low, crooked tunnel dug through dark earth, long claw marks on its walls and bones and roots sticking out of them. Scraps of cloth and gnawed skulls.", "pale glowing mushrooms"),
"Great stepped pit": "An enormous round pit that goes down in steps like a quarry, with rows of open graves on every step. Ladders, wooden cranes and heaps of white lime.",
"Giants' hoop forge": "An open-air forge with tall wooden cranes and iron hoops as big as gates. Glowing coal fires, chains, giant hammers and an anvil like a table.",
}
C = {
"Chest under lime": ("A money chest covered in a thick crust of hard white lime, gold coins shining through a crack.", "The chest stands open and empty, white crumbs all around it.", .7),
"Box under a cart": ("A broken wooden cart lying on its side, a small locked box trapped under its wheel.", "The broken cart lies on its side, with nothing left under its wheel.", 1.2),
"Paladin with a shovel": ("A tired, dusty dragonkin woman in a paladin's white and golden armour, leaning on a shovel and holding her aching back.", "She stands up straight with a brave smile, the shovel over her shoulder.", None),
"Thief with pliers": ("An orc woman with big iron pliers, sitting on the edge of a wheelbarrow and dropping gold teeth into a glass jar.", "She lies tied up in the wheelbarrow with her boots in the air, her wrists roped and her face furious.", None),
"Ghouls' scratching post": ("A thick wooden post, scratched to shreds. Dozens of long claws are stuck in it, glowing like violet crystal.", "The wooden post is full of holes, without a single claw in it.", 1.5),
"Rack of plague coats": ("A wooden rack with long black leather coats, thick gloves and leather masks with beaks.", "The wooden rack is bare.", 1.6),
"Offended dead duke": ("A zombie duke in torn velvet, sulking on a heap of earth with folded arms. A chain of gold and fist-sized rubies sparkles down to his knees.", "He sits proudly beside a fine new gravestone, and the chain is gone from his neck.", None),
"Little herb bed": ("A small raised garden bed of planks, full of fresh green herbs and yellow flowers.", "Only short green stalks are left in the garden bed.", .6),
"Holy salt cart": ("A handcart full of shining white salt with a crank at its side, throwing a white shower over two zombies. They crumble like dry biscuits.", "The cart is empty, and before it two old hats lie on a white heap.", 1.4),
"Leaking plague giant": ("An enormous zombie giant snoring on his back, his swollen belly held in by iron hoops. Thick green gas shoots out of a burst seam in it.", "He snores peacefully, a broad new leather belt tight around his belly. No gas comes out.", 1.8),
"Zombie with plague cart": ("A zombie in a black hood, ringing a big handbell beside a two-wheeled cart. Two dead men on it are already sitting up.", "He sits on the edge of the cart with his feet up, the bell beside him. The two dead men lie still.", 1.5),
"Zombie pit digger": ("A big zombie in a mound of earth up to his hips, slinging heavy stones through the air with his shovel.", "He sits on the mound of earth with a lunch tin on his knees, the shovel put aside.", 1.4),
"Fence of zombie arms": ("Dozens of long grey zombie arms growing up out of the ground in a high row, their hands clasped tightly into one fence.", "The grey arms hang down limply to both sides, with a wide open gap between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Paladin with a shovel": ("A tired, dusty dragonkin man, tall and broad-shouldered, in a paladin's white and golden armour, leaning on a shovel and holding his aching back.", "A tall, broad-shouldered dragonkin man in a paladin's white and golden armour stands up straight with a brave smile, a shovel over his shoulder.", None),
 "Thief with pliers": ('A lean, handsome orc man with a black topknot, a leather waistcoat and big iron pliers, sitting on the edge of a wheelbarrow and dropping gold teeth into a glass jar.', 'A lean orc man with a black topknot and a leather waistcoat lies tied up in a wheelbarrow with his boots in the air, his wrists roped and his face furious.', None),
}
