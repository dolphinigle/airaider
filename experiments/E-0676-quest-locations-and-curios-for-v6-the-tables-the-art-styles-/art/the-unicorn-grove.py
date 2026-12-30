# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Horn-shaped stones": "A grassy path between two tall white stones, carved in a spiral like unicorn horns. Old oaks, daisies and low hawthorn bushes.",
"Hoof-print meadow": "A green meadow where white flowers have sprung up in every hoof print, in long winding lines. Big old oaks, tall grass and hazel bushes.",
"Great oak tunnel": "A green tunnel under huge old oaks whose branches meet overhead, with thick cushions of moss on every trunk. Ferns, bluebells and twisted roots.",
"Little moss shrine": "A small round stone shrine among red poppies, with a roof of moss and a carved horse's head over its door. Clay bowls, candles and flower wreaths.",
"Unicorns' drinking pool": "A round pool of clear water over white pebbles, with ferns and blue irises around it. Mossy rocks, old oaks and a thin spring.",
"Hollow oak stable": ("The inside of a giant hollow oak made into a stable, with fresh hay and silver feeding troughs. Rippled old wood, flower garlands and wooden pails.", "sunlight coming through a split"),
"Unicorn grooming room": ("A white wooden room with walls full of brushes, combs and ribbons, and one big round window. A wooden tub, a silver bucket and baskets of flowers.", "a white glass lamp on a hook"),
"Fallen stone unicorn": "A stone unicorn as big as a house, lying in the grass under a blanket of moss and daisies. Its broken horn, small birches and wild flowers.",
"Poachers' ditch": "A muddy ditch roofed with cut branches, with nets, empty iron cages and a cold fireplace hidden inside. Ropes, dirty blankets and a rack of snares.",
"Oak of rusty swords": "An old oak with dozens of rusty swords stuck in its trunk, their hilts grown over with moss. Fallen shields, thick roots and white flowers.",
"Rearing unicorn temple": "A ring of mossy marble columns under the open sky, around a white stone unicorn as high as a tower, rearing up. Flower garlands, stone bowls and old oaks.",
"Thousand-year oak": "An oak as wide as a castle in a flower meadow, with silver ribbons and garlands in all its branches. Huge mossy roots, and tiny shrines between them.",
}
C = {
"Hot golden horseshoes": ("An anvil on an oak block, with a row of horseshoes of pure gold on it, still glowing hot.", "The anvil on its oak block is bare.", 1.0),
"Licked salt block": ("A big white salt block, licked smooth and so thin that a small box shows through it.", "The salt block has a big hole in it, with nothing inside.", .9),
"Dragonkin with daisies": ("A scarred dragonkin man with a huge axe, sitting on his travel bag, a wreath of daisies on his horns. He waves shyly.", "He stands there grinning, the axe over his shoulder and the wreath of daisies still on his horns.", None),
"Poacher with a sack": ("A wolfkin woman in a hunter's coat, crouching and holding a big sack open behind a carrot, a greedy grin on her face.", "She sits in her own sack, which is tied shut around her neck, with a sour face and the carrot beside her.", None),
"Unicorn hair bush": ("A hawthorn bush with long silver-white hairs caught all over in its thorns, shining like moonlight.", "The hawthorn bush has only green leaves and thorns left.", 1.4),
"Stand of sugar cones": ("A wooden stand with a dozen tall white sugar cones, each wrapped in blue paper up to its tip.", "The wooden stand is empty, with a few white crumbs on it.", 1.2),
"Golden bridle": ("An old stone horse's head on a post, wearing a golden bridle set with pearls.", "The stone horse's head on the post wears nothing.", 1.6),
"Wounded unicorn": ("A white unicorn lying on the ground with an arrow in its leg, warm healing light shining from its horn.", "The unicorn lies there content, a clean white bandage on its leg and its horn glowing softly.", 1.2),
"Blessing stone unicorn": ("An ancient white stone unicorn rearing up on a mossy rock, golden light of blessing streaming down from its raised horn.", "The stone unicorn still rears up on its rock, its horn grey and without any light.", 2.0),
"Duelling unicorns": ("Two white unicorns fencing wildly with their long horns, sparks flying where they clash.", "The two unicorns stand side by side, their heads resting on each other's necks.", 1.5),
"Centaur warden": ("A centaur woman with the brown body of a horse and a wreath of leaves, lifting a curved hunting horn to her lips to blow the alarm.", "The centaur woman smiles and swishes her shining tail, the horn hanging from its cord at her side.", 1.35),
"Goat with false horn": ("A vain white billy goat with a carved wooden unicorn's horn strapped to its forehead, stabbing with it like a fencer.", "The white goat stands there proudly with its head high, its wooden horn pointing at the sky.", 1.0),
"Gate with spiral lock": ("A closed double gate of white stone between two posts. Its keyhole is a deep spiral, the shape of a unicorn's horn.", "Both halves of the white stone gate stand wide open between their posts.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dragonkin with daisies": ('A scarred, strong dragonkin woman with a huge axe, sitting on her travel bag, a wreath of daisies on her horns. She waves shyly.', 'She stands there grinning, the axe over her shoulder and the wreath of daisies still on her horns.', None),
 "Poacher with a sack": ("A wolfkin man in a hunter's coat, crouching and holding a big sack open behind a carrot, a greedy grin on his face.", 'He sits in his own sack, which is tied shut around his neck, with a sour face and the carrot beside him.', None),
}
