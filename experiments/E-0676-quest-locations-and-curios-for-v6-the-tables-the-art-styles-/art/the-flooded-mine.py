# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Mine yard": "A bare rocky hillside with a high wooden lifting tower and a black tunnel mouth, into which rusty rails run. Tipped ore carts, heaps of broken stone and coils of rope.",
"Rail tunnel": ("A long, low rock tunnel with rusty rails and leaning wooden props. A line of old brass lamps, a dropped shovel and puddles of black water.", "the lamps' pale blue flames"),
"Hanging clothes room": ("A high brick room where the coats, trousers and boots of a hundred miners hang from the roof on long chains. Wooden benches and tin washbowls.", "oil lamps on iron hooks"),
"Collapsed tunnel": ("A wide rock tunnel that ends in a slope of fallen rock, snapped beams sticking out of it. Bent rails, a crushed ore cart and lost pickaxes.", "one lantern on a snapped beam"),
"Ladder shaft": ("A deep square shaft in the rock with rotten wooden ladders climbing from landing to landing, up to a tiny spot of daylight. Hanging ropes, wet beams and an old bucket.", "miners' lamps on the landings"),
"Pump tunnel": ("A straight brick tunnel with a long row of rusty iron hand pumps, black water running off in a wooden channel below them. Dripping pipes and leather buckets.", "small miners' lamps along the bricks"),
"Flooded hall": ("A wide mined-out hall of rock standing in black water, with thick rock pillars and ladders that lead down under the water. Small rowing boats and rusty chains.", "lanterns on the rock pillars"),
"Great water wheel": ("A tall dark cave filled by a wooden water wheel as high as a house, standing still, green moss hanging from its paddles. Dripping wooden channels and iron cogs.", "lanterns on the wheel's wooden frame"),
"Miners' chapel": ("A small chapel cut into white rock, with a stone saint, burning candles and dead miners' lamps in a row. Rough stone benches and hung-up helmets.", "the candles at the saint's feet"),
"Silver vein cave": ("A high cave of black rock with a vein of bright silver running across its wall like lightning. Wooden scaffolding, ladders and baskets of ore.", "lamps on the scaffolding"),
"Black lake": ("A huge rock cave with a still black lake, on which dozens of small lanterns float without any boats. Hanging stone spikes and a rotten jetty.", "the small floating lanterns"),
"Glowing pit": ("An enormous round pit in dark rock, with ropes, buckets and ladders hanging down into the pale blue glow at its bottom. Wooden cranes and winches.", "the pale blue glow from below"),
}
C = {
"Rusty ore crusher": ("A rusty iron ore crusher with a big wheel on its side. A fat lump of gold is stuck between its toothed jaws.", "The crusher's iron jaws stand wide open and empty.", 1.3),
"Ghost miner at lunch": ("A see-through ghost miner in a helmet, eating a sandwich. He sits on a small locked iron box, which shines right through him.", "He sits eating on an old wooden barrel. The iron box is gone.", None),
"Woman on a well winch": ("A round stone well, full to the brim with black water. A soaking wet catfolk woman clings to the wooden winch above it with arms and legs.", "She stands beside the well, laughing and pouring the water out of her boot.", 1.6),
"Greedy mine boss": ("A big, fat orc man in a fine waistcoat with a gold watch chain, sitting on a keg. With a greedy smile he makes notes in a thick account book.", "He sits on the keg with a sour face, his wrists in irons, a dented miner's helmet jammed down to his eyebrows.", None),
"Crystal mine cart": ("A rusty iron mine cart, overgrown from its wheels to its rim with long, gleaming turquoise crystals.", "The mine cart is bare and rusty, with only a few pale stumps on it.", 1.0),
"Heap of coal": ("A shining black heap of coal as high as a person, with a broad shovel stuck in it.", "Only a flat layer of black dust is left, with the shovel lying on it.", 1.0),
"Pump with a ruby": ("An old brass water pump with a long handle and a big wheel. A ruby as big as a fist sits in the middle of the wheel.", "The brass pump has only a round, empty hole in the middle of its wheel.", 1.3),
"Miners' shower": ("A wooden shower with a tin bucket full of holes at the top, a pull chain and a tank of hot, steaming water. Warm water sprinkles down.", "The last drops fall from the tin bucket. The tank has stopped steaming.", 1.9),
"Ghost stuck in rock": ("A raging, see-through ghost guard with a raised pickaxe, stuck up to his hips in a big grey boulder.", "Only his sulking, see-through head looks out of the boulder. His pickaxe lies on the ground.", 1.5),
"Cracked water gate": ("A high gate of thick planks between two wooden posts, bulging and cracked. Black water shoots out between the boards in hard jets.", "Two thick beams press against the planks between the posts. The gate is dry, not one drop comes through.", 1.9),
"Ghost canary": ("A see-through yellow canary in a cage on a tall wooden post, shrieking in alarm with its beak wide open and its wings spread.", "A thick cloth covers the whole cage on its post.", 1.6),
"Ghost with a hammer": ("A big, see-through ghost miner, swinging a great hammer in wild, wide circles. A chisel stands in the rock beside him, untouched.", "He leans on his hammer and wipes his forehead. The chisel is deep inside the rock.", None),
"Cave-in with a hand cart": ("A heap of fallen rocks as high as two people, with snapped beams in it. An empty wooden hand cart stands at its foot.", "An open path leads through the middle of the rocks. The hand cart is full of stones.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman on a well winch": ('A round stone well, full to the brim with black water. A soaking wet catfolk man, tall and athletic, in shirt and trousers, clings to the wooden winch above it with arms and legs.', 'A tall, athletic catfolk man in a wet shirt and trousers stands beside a round stone well, laughing and pouring the water out of his boot.', 1.6),
 "Greedy mine boss": ('A big, strong orc woman, beautiful, with long loose black hair, in a blouse and fine waistcoat with a gold watch chain, sitting on a keg. With a greedy smile she makes notes in a thick account book.', "A big, strong orc woman with long loose black hair, in a blouse and fine waistcoat with a gold watch chain, sits on a keg with a sour face, her wrists in irons, a dented miner's helmet jammed down to her eyebrows.", None),
}
