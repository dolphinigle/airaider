# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Edge of the mushrooms": "A dark grassy plain where the first giant mushrooms stand alone like trees, their caps glowing softly. Curled ferns, small shining mushrooms and a crooked goblin fence.",
"Giant mushroom forest": "A thick forest of mushrooms as tall as trees, with glowing blue gills, shining dust floating between their pale stalks. Hanging moss, ferns and curled roots.",
"Village on the caps": "Crooked wooden goblin huts on top of broad giant mushroom caps, joined by rope bridges and reached by long ladders. Lanterns, washing lines and tin chimneys.",
"Glowing brook": "A winding brook of bright turquoise water, small round mushrooms shining like lamps along its far side. Mossy stones, ferns and a bridge made of a mushroom stalk.",
"Field of puffballs": "A wide open field of white puffball mushrooms, some as big as houses, like hills of snow. Clouds of pale dust and a few burst, wrinkled ones.",
"Mushroom shelf cliff": "A high, wet rock wall covered with flat brown mushrooms like giant shelves, water dripping from one to the next. Hanging moss and goblin ladders.",
"Under the giant cap": "The dim space under one single mushroom cap as wide as a market square, its glowing gills like roof beams. A stalk as thick as a tower, hanging lanterns and goblin stalls.",
"Hollow stalk house": ("A small round goblin room inside a pale mushroom stalk, with a curved wooden ladder, tiny windows and shelves of jars. A bed of moss and a tin stove.", "a jar of glowing mushrooms"),
"Goblin brewery": ("A low hall under thick roots, with hollow mushrooms as brewing tubs, foaming over and joined by bent copper pipes. Kegs, ladles and sacks of grain.", "glowing mushrooms between the roots"),
"Snail shell lane": "A lane of giant empty snail shells used as houses, with little wooden doors, crooked chimneys and lit windows. Mushroom fences, lanterns and buckets.",
"Red mushroom ring": "A wide clearing inside a perfect ring of red mushrooms with white spots, each as high as a tower. Thick moss, snail shells and pale grass.",
"Highest mushroom cap": "The broad, flat top of a giant mushroom, high above a sea of glowing caps. A goblin shaman's hut of bones and hides, skulls on poles and a smoking kettle.",
}
C = {
"Hedgehog full of coins": ("A giant hedgehog as big as a pony, hundreds of gold coins stuck on its spikes.", "The hedgehog sits there with clean spikes and a content smile, without a single coin.", 1.0),
"Goblins' pack snail": ("A giant snail with a leather saddle on its shell, a small locked box strapped on top.", "The snail munches on a big green leaf. The saddle on its shell is empty.", 1.4),
"Woman with red spots": ("An elf woman in green travel clothes with bright red spots all over her face and arms, sitting miserably on a small mushroom, a herb basket beside her.", "She sits there with clear skin and a happy smile, her full herb basket on her back.", None),
"Witch in a hammock": ("A human witch, a woman in a pointed hat and dark dress, asleep in a hammock between two wooden posts, bottles of glowing green goblin drink beside her.", "Only her cross face and her hat look out of the hammock, which is tied shut around her from neck to feet.", 1.3),
"Giant silver moth": ("A moth as big as a horse, resting on a tree stump, thick silver dust shining on its open wings.", "The moth rests quietly on its stump, its wings plain soft grey without any dust.", 1.4),
"Mushroom beer tub": ("A fat hollow mushroom used as a beer barrel, a wooden tap in its stalk, its red cap tipped open like a lid, foam running over.", "The hollow mushroom is empty, and the last drop hangs from its open tap.", 1.2),
"Swing on pearl necklaces": ("A wooden swing between two thick mushroom stalks, its seat hanging on two long strings of real, shining pearls.", "The swing hangs between the mushroom stalks on two plain ropes.", 1.7),
"White milk mushroom": ("A fat white mushroom as high as a person, softly shining milk dripping from its cap into a full wooden bowl.", "The mushroom is shrivelled and dry, and the wooden bowl is empty.", 1.0),
"Giggling goblin guards": ("Two goblin guards, small green men around a bowl of spotted mushrooms, giggling with crossed eyes and full mouths. Their spears lie broken on the ground.", "The two goblins lie on top of each other beside the empty bowl, fast asleep, with silly smiles.", .7),
"Dripping poison mushrooms": ("Three tall, leaning purple mushrooms with spots like skulls, a rain of smoking green poison dripping from their caps.", "All three mushrooms hang their brown, wrinkled caps, dry, without a drop of poison.", 1.9),
"Screaming mushroom": ("A tall pale mushroom with a face on its stalk, screaming in alarm at the top of its voice, its mouth wide open, its cap shaking.", "The mushroom stands there silently, its mouth shut tight, its eyes looking to the side.", 1.4),
"Springy mushroom": ("A very wide, flat red mushroom, its cap as tight as a drum, flinging a screaming green goblin man high into the air.", "The cap of the red mushroom hangs down soft and wrinkled like an old hat, a dizzy goblin sitting on it.", 1.8),
"Wall of mushrooms": ("A row of thick brown mushrooms grown together into one solid wall, twice as high as a person.", "The wall of mushrooms has a wide, clean gap in it, big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with red spots": ('An elf man in green travel clothes with bright red spots all over his face and arms, sitting miserably on a small mushroom, a herb basket beside him.', 'An elf man in green travel clothes sits on a small mushroom with clear skin and a happy smile, his full herb basket on his back.', None),
 "Witch in a hammock": ('A human man, a handsome warlock with a short black beard, a pointed hat and a dark robe, asleep in a hammock between two wooden posts, bottles of glowing green goblin drink beside him.', 'A human man, a warlock with a short black beard and a pointed hat, lies in a hammock that is tied shut around him from neck to feet. Only his cross face and his hat look out.', 1.3),
}
