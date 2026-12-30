# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Poster gate": "A stout stone town gate, plastered from bottom to top with hundreds of pictures of witches, tiled roofs behind it. Iron lanterns, torn paper and a glue bucket.",
"Street of spy holes": "A narrow street of tall timber houses, a little round spy hole cut into every door and every closed shutter. Crooked gables, dead flower boxes and iron lanterns.",
"Stocks square": "A little town square around an old lime tree, with three wooden stocks on a platform and rotten vegetables all about it. Timbered houses and tipped baskets.",
"Empty market hall": "An open market hall on thick wooden pillars under a high roof, all its stalls empty and covered with cloth. Hanging scales, stacked baskets and an old handcart.",
"Wall of iron ears": "A covered brick passage with a long wall of iron letterboxes shaped like big ears. Folded notes sticking out, hanging lanterns and thick arches.",
"Hat maker's shop": ("A cosy wooden shop with shelves of felt hats up to the roof, all their points cut off flat. Wooden heads, big scissors and rolls of felt.", "oil lamps over the counter"),
"Betting tavern": ("A low, smoky timber tavern with big slates full of chalk marks on its walls, and long tables with beer mugs. Barrels, stools and heaps of coins.", "smoky hanging lamps"),
"Evidence room": ("A stone storeroom with rows of brooms, cauldrons, cat baskets and pointed hats on shelves, a paper tag on each. Crates and a ladder.", "a lantern on a shelf"),
"Court corridor": ("A long corridor panelled in dark wood, with a row of tall doors, hard benches between them and stern marble busts of judges above.", "brass wall lamps"),
"Firewood yard": "A brick yard with firewood stacked as high as the houses, new wooden stakes leaning in a row. Saws, axes, chopping blocks and a cart.",
"Courtroom": ("A dark oak courtroom with a judge's bench as high as a house, a small dock and tight rows of seats. Black curtains, brass scales and heaps of papers.", "candles on the judge's bench"),
"Judgement square": "A great town square with one giant wooden stake on a stone platform, wooden seats for a crowd and a tall clock tower. Stacked firewood, white banners and gabled houses.",
}
C = {
"Betting man": ("A grinning man in a checked suit at a small table, an open chest of gold coins on it, holding out a pair of coins to take a bet.", "He sits at the table with an empty chest, turning his pockets inside out.", None),
"Evidence cupboard": ("A glass cupboard with a broom, a black pointed hat and a small locked box in it, closed with big red wax seals.", "The glass door stands open, the broom and the hat still inside. The box is gone.", 1.8),
"Woman in the stocks": ("A catfolk woman sitting with both feet locked in wooden stocks, a squashed tomato in her hair, defiantly sticking out her tongue.", "She sits on top of the open stocks, swinging her feet and laughing.", None),
"Corrupt judge": ("A dragonkin man in a judge's black robe and a curly white wig, sitting in a high carved chair and greedily counting coins from a bulging bag.", "He sits sourly in his high chair, his hands tied with a red bell rope, his wig back to front over his eyes.", 1.4),
"Stake that will not burn": ("A tall stake of rare red wood, glowing and glittering like a ruby, standing unburnt in a heap of grey ashes.", "Only a short red stump looks out of the grey ashes.", 1.9),
"Cart of tomatoes": ("A wooden market cart heaped with tomatoes, half of them rotten and squashed, half red and shining.", "Only the squashed, rotten tomatoes are left on the cart.", 1.1),
"Silver in a flower pot": ("A big clay pot with a little orange tree, the spout of a silver teapot looking out of its loose earth.", "The little orange tree stands beside an empty hole in the earth of its pot.", 1.4),
"Last meal": ("A small table laid with a roast goose, a golden pie and a bottle of wine, all untouched.", "Only bare bones, an empty pie dish and an empty bottle are left on the table.", .9),
"Landlady and inquisitor": ("An angry, stout woman in an apron with a raised rolling pin, holding a frightened inquisitor, a man in black, by the ear. His sword lies broken on the ground.", "She stands there proudly in his tall black hat. He sits at her feet, tied up with her apron strings.", None),
"Bed of hot coals": ("A long, knee-high heap of red-hot coals, flames dancing all over it.", "The long heap of coals is grey and cold, a wet plank lying across it.", .7),
"Accusing lady": ("A fine lady, a woman in black lace, pointing an accusing finger, her mouth wide open to scream. A black cat hides behind her skirt.", "She stands there with one hand over her own mouth, the black cat sitting beside her.", None),
"Goat on trial": ("An angry black goat in a broken wooden dock, ramming out with its big horns, splinters flying.", "The goat lies in what is left of the dock with half-closed eyes, chewing calmly.", 1.2),
"Heap of brooms": ("A huge heap of brooms, black cauldrons and pointed hats, tangled together.", "The heap of brooms and cauldrons is parted in two, with a clean path between.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman in the stocks": ('A catfolk man, lean and strong, in a patched shirt and trousers, sitting with both feet locked in wooden stocks, a squashed tomato on his head, defiantly sticking out his tongue.', 'He sits on top of the open stocks, swinging his feet and laughing.', None),
 "Corrupt judge": ("A dragonkin woman in a judge's black robe and a curly white wig, elegant, sitting in a high carved chair and greedily counting coins from a bulging bag.", 'She sits sourly in her high chair, her hands tied with a red bell rope, her wig back to front over her eyes.', 1.4),
}
