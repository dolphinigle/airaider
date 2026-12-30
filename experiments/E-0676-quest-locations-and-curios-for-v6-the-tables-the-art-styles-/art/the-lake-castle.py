# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Shore of tall reeds": "A shore of tall green reeds, with a small grey stone castle on its island far out in a clear blue lake. Bulrushes, water lilies and smooth stones.",
"Blue boat landing": "A long wooden landing with a row of blue rowing boats, each with a carved golden swan at its bow. Mooring posts, coiled ropes and lanterns over a clear lake.",
"Low arch bridge": "A long, low bridge of nine grey stone arches over clear water, with a tiny watch house in its middle. Blue flags, and reeds along the water.",
"Jousting boat bay": "A still bay with two long wooden boats, one red and one blue, each with a high platform at its end. Long padded lances, painted shields and strings of little flags.",
"Royal barge house": "A stone boathouse over dark water, with a royal barge under a torn golden canopy. Carved oars, mooring ropes, and ripples of light dancing on the vault.",
"Water gate": "A grey castle wall rising straight out of a lake, with a high arched gate standing half under water. A rusty portcullis, iron mooring rings and green weed on the stones.",
"Island castle yard": "A small castle yard with a round stone well, an old apple tree and ivy on its grey walls. A wooden stair, a small round tower and drying fishing nets.",
"Fish kitchen": ("A low whitewashed kitchen with deep stone sinks, nets hung up to dry and rows of silver fish on ice. Wicker baskets, knives and big copper pans.", "hanging oil lamps"),
"Room below the lake": ("A round stone room with one huge window full of green water and waving waterweed. Blue velvet benches, brass window frames and silver lamps.", "silver lamps, and green light through the window"),
"Blue lake chapel": ("A small grey stone chapel with tall windows of plain blue glass, ripples of light moving over its walls. Wooden benches, a simple altar and silver candlesticks.", "blue light through the windows, and altar candles"),
"Sword in the lake": "A stone terrace on a wide, still lake. Out of the water rises a pale hand, holding up a shining silver sword. Wide steps down into the water and a stone railing with carved swans.",
"Hall over the water": "A long feast hall of pale stone with open arches on a lake, and blue banners with white swans hanging between them. Long tables, silver dishes and carved chairs.",
}
C = {
"Lord fishing with gold": ("A rich lord in velvet, fishing from a golden folding chair, a gold coin on his hook. Beside him stands a bucket full of gold coins.", "He fishes on happily in his golden chair, a bucket of bread balls beside him.", None),
"Stone couple with box": ("A knight and his lady of grey stone, sitting on a stone bench and holding a small iron box together on their knees.", "The stone couple sit hand in hand on their bench, and the box is gone.", 1.3),
"Man with swan's wing": ("A handsome man in a white shirt, sitting sadly on a rock. One of his arms is still a big white swan's wing.", "He sits laughing on the rock and looks at his two good hands, white feathers all around him.", None),
"Royal swan counter": ("A stiff man in white velvet and a hat like a swan, peering haughtily through a spyglass, a long paper list in his other hand.", "He stands stiff and offended, his hands roped together, the swan hat pulled down over his eyes.", None),
"Crystal-covered anchor": ("An old iron anchor standing in a heap of lake stones, overgrown with sparkling, clear blue crystals as long as fingers.", "The bare, rusty anchor stands in its heap of stones without a single crystal.", 1.3),
"Sacks of swan down": ("A wooden handcart with three fat linen sacks, so full of white swan down that it bursts out at every seam.", "The handcart is empty except for a few white feathers.", 1.0),
"Goldfish with a ring": ("A big round glass bowl on a golden stand. In it swims a fat goldfish with a sparkling ruby ring around its tail.", "The goldfish swims in its bowl with a bare tail.", 1.3),
"Doctor with leeches": ("A cheerful dragonkin woman in a doctor's velvet robe, waving from behind a small table with rolls of clean bandages and a jar of fat leeches.", "She leans back with a proud smile. The bandages are gone from the table, and the leeches are still in their jar.", None),
"Lady of the lake": ("A beautiful woman of clear blue water in a flowing gown, rising from a round stone basin. Warm golden light streams from her open hands.", "The woman of clear blue water smiles in her basin with folded hands. Only a last golden glimmer lies on the water.", 1.9),
"Mage with a storm": ("A court mage in blue velvet and a pointed hat on a stool, a fierce woman with one arm flung out. Her black thundercloud pelts down fist-sized hailstones in a dense hail.", "She sits on the stool soaking wet and cross, one tiny white cloud above her hat.", 2.0),
"Dog with signal horn": ("A huge, shaggy, dripping wet dog, blowing with fat cheeks into a big brass signal horn.", "The dog lies there happily with a stick between its teeth, the brass horn beside it.", 1.0),
"Armour full of crayfish": ("A rusty suit of armour hung with waterweed. Giant red crayfish lunge out of its visor and gloves with wide open, snapping claws.", "The rusty armour stands empty, a wooden bucket full of crayfish beside it.", 1.2),
"Wall of rowing boats": ("Six wooden rowing boats piled up into a high wall between two stone posts, wound with a heavy iron chain.", "The boats lie in two heaps, one beside each stone post, with a wide open gap between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man with swan's wing": ("A beautiful woman with long black hair and a simple white dress, sitting sadly on a rock. One of her arms is still a big white swan's wing.", 'She sits laughing on the rock and looks at her two good hands, white feathers all around her.', None),
 "Royal swan counter": ('A stiff, elegant woman with pinned-up blonde hair, a white velvet gown and a hat like a swan, peering haughtily through a spyglass, a long paper list in her other hand.', 'She stands stiff and offended, her hands roped together, the swan hat pulled down over her eyes.', None),
}
