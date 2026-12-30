# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Split rock door": "A smooth red desert cliff that has split open from top to bottom like a door, with golden light in the crack. Drifts of sand and dry thorn bushes.",
"Cave of falling sand": ("A high cave of red rock where thin streams of golden sand run down from the roof like small waterfalls. Heaps of sand, half-buried pillars and old jars.", "a soft golden glow from the sand"),
"Forty thieves' camp": ("A round cave of red rock with forty sleeping mats in a ring, a cold cooking fire and a row of iron hooks for swords. Sacks, bundles and water skins.", "oil lamps in small niches"),
"Hall of giant jars": ("A long hall cut into red rock, with two rows of painted clay jars, each big enough to hide a man inside. Heavy wooden lids and carved pillars.", "brass lamps between the jars"),
"Silver vine tunnel": ("A low tunnel of pale stone overgrown with silver vines, blue sapphires hanging from them like bunches of grapes. Curling silver leaves.", "the blue glow of the sapphires"),
"Jewel orchard": ("A wide cave with rows of fruit trees with golden bark, their branches full of rubies, emeralds and yellow diamonds. Fallen jewels lie in the moss.", "the glowing jewels in the trees"),
"Liquid silver lake": ("A still lake of liquid silver that mirrors the whole roof of a dark cave, black rocks standing in it. Silver drops hang from the dripstones.", "a silver shimmer from the lake"),
"Cave of open geodes": ("Round grey rocks as big as houses in a dark cave, broken open like eggs, with violet and green crystals sparkling inside them.", "violet and green glow of the crystals"),
"White stone bridge gorge": ("A bottomless gorge in a cave of dark rock, with a thin white stone bridge across it. Broken white pillars stand at its ends.", "a golden glow from far below"),
"Cave palm pool": "A small blue pool with three palm trees under a hole in the roof of a red rock cave, a bright beam of light falling on it. Ferns and smooth stones.",
"Giant jewel tree": ("A vast cave filled by one golden tree as high as a castle, with jewels as big as pumpkins on it, red, blue and green. Twisting golden branches and leaves.", "the glowing jewels of the tree"),
"Rock of the lamp": ("A huge dark cavern with one high, narrow rock, stairs winding up it to a small old brass lamp. Heaps of gold and broken statues around its foot.", "one beam of light on the lamp"),
}
C = {
"Anthill of gold dust": ("A big anthill built out of pure, glittering gold dust, fat red ants as big as thumbs crowding all over it.", "Only a low bare mound of brown earth is left, without gold and without ants.", .55),
"Giant puzzle box": ("A big cube of coloured wooden sliding tiles, a small locked box showing through a gap in its middle.", "One side of the cube stands open like a cupboard, and the space inside it is empty.", .75),
"Trapped treasure hunter": ("A handsome man in a dusty leather jacket and hat, sitting on the ground with one leg caught under a heavy golden branch full of rubies.", "He sits on top of the golden branch with both legs free, laughing and swinging his hat.", None),
"Jewel tree robber": ("A masked orc woman hacking the emeralds off a small golden tree with a crowbar, stolen jewels spilling out of her full apron.", "She sits hugging the golden trunk with both arms, her wrists chained together around it, and glares at the emeralds.", 1.3),
"Cactus of green gems": ("A tall desert cactus made of glittering green gems with spines like glass, growing out of a grey rock.", "Only a short green stump is left on the grey rock.", 1.0),
"Bottomless bag": ("A small open leather bag, with a ladder, a rolled tent, a ham and an umbrella sticking out of it, far more than could fit.", "The leather bag has sunk down flat and wrinkled, with nothing in it but one old sock.", 1.0),
"Ruby pear tree": ("A slender silver tree with silver leaves, one single glowing ruby pear as big as a head at its top.", "The silver tree stands there with only its leaves, and the pear is gone from its top.", 2.0),
"Cushions with magic fans": ("A heap of silk cushions between two golden stands, whose big feather fans wave by themselves. A bowl of grapes stands beside it.", "The cushions are pressed flat, the feather fans hang still and the bowl is empty.", 1.3),
"Carpet around a guard": ("A red flying carpet, wrapped tightly around a struggling catfolk man, a guard. Only his cross face and pointed shoes stick out, his sword on the ground.", "The red carpet stands there as one thin, tight roll, its tassels raised in a wave, and only two pointed shoes look out.", 1.1),
"Whirl of sharp jewels": ("Hundreds of loose jewels, sharp as knives, flying in a wild, dense whirl like a small storm.", "Only a low heap of dull grey glass beads lies on the ground.", 1.8),
"Last of the forty thieves": ("An old man with a grey beard and a red turban, a curved knife in his belt, sitting on a cushion. His cheeks are puffed up and a great horn is at his lips.", "He sits quietly on his cushion with wide eyes and folded hands, the horn on the ground before him.", None),
"Thief in an oil jar": ("A tall clay jar with its lid lifted, a thief's eyes looking out and his long arm swinging a wooden cudgel.", "The jar's lid is shut, with a heavy stone on top.", 1.2),
"Listening stone door": ("A round stone door between two carved stone posts, shut tight, with a big carved stone ear in its middle.", "The round stone door has rolled to one side, and the way between the two posts is free.", 1.9, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Trapped treasure hunter": ('A beautiful woman with curly auburn hair, in a dusty leather jacket, trousers and hat, sitting on the ground with one leg caught under a heavy golden branch full of rubies.', 'A beautiful woman with curly auburn hair and a dusty leather jacket sits on top of a golden branch full of rubies, both legs free, laughing and swinging her hat.', None),
 "Jewel tree robber": ('A masked orc man, broad and strong with a black topknot, in a shirt and trousers, hacking the emeralds off a small golden tree with a crowbar, stolen jewels spilling out of his full apron.', 'A masked orc man with a black topknot sits hugging a small golden tree trunk with both arms, his wrists chained together around it, and glares at the emeralds.', 1.3),
}
