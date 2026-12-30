# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Crooked lamp street": ("A straight street of broken houses and crooked green lamp posts that runs on until it is too small to see. Hanging shutters, dustbins and smashed windows. A sickly green sky.", "sickly green light", "sickly green sky"),
"Leaning house lane": ("A narrow lane of tall thin houses that lean over so far that their chimneys touch. Crooked windows, washing lines with grey rags and iron balconies. A sickly green sky.", "sickly green light", "sickly green sky"),
"Dead butcher's shop": ("A shop tiled in red and white, with rows of empty iron hooks, a giant chopping block and a broken window. Cleavers, a rusty scale and a torn striped awning.", "a green hanging lamp"),
"Row of black hearses": ("A row of black wooden hearses with glass sides and dusty feather plumes, waiting without horses before dark houses. Silver lanterns, withered wreaths and iron railings. A sickly green sky.", "sickly green light", "sickly green sky"),
"Low street tunnel": ("A long brick tunnel where a street runs on under the houses, with a green lamp every few steps. Damp walls, old doors and rusty pipes. A sickly green sky.", "the green lamps", "sickly green sky"),
"Corridor of front doors": ("An endless corridor with nothing but front doors in faded colours, each with its own doorstep, doorbell and letterbox. Peeling wallpaper, umbrella stands and dead pot plants.", "small green lamps over the doors"),
"Office of the dead": ("A huge gloomy office with rows of wooden desks, towers of yellow paper and ropes for a very long queue. Rubber stamps, ink pots and filing cabinets.", "green glass desk lamps"),
"Green lamp tavern": ("A crooked tavern with green lamps over its long wooden bar, dusty bottles and seven clocks that all show another time. Wobbly stools and cobwebs.", "the green lamps over the bar"),
"Broken-off street": ("A place where a street breaks off, its cobbles, lamp posts and half a house floating away into the sky. Torn pipes, loose bricks and a hanging staircase. A sickly green sky.", "sickly green light", "sickly green sky"),
"Withered street market": ("A row of crooked wooden market stalls with torn awnings, grey cabbages and dead flowers. Broken crates, rusty scales and empty baskets. A sickly green sky.", "sickly green light", "sickly green sky"),
"Great green lamp": ("A round square with an iron lamp post as high as a tower, its green light shining on hundreds of empty windows. Tall broken houses and iron benches. A sickly green sky.", "the green light of the giant lamp", "sickly green sky"),
"Street in the sky": ("A place where a street bends up like a wave and runs on overhead, its broken houses hanging upside down. Crooked lamp posts and dangling chimneys. A sickly green sky.", "sickly green light", "sickly green sky"),
}
C = {
"Zombie street fiddler": ("A zombie in a patched coat, scratching wildly on his fiddle with a blissful smile, a hat full of gold coins at his feet.", "He bows happily with his fiddle under his arm, and the hat is empty.", None),
"Zombie in a dustbin": ("A grumpy zombie looking out of a round tin dustbin, the lid on his head and a small locked box in his arms.", "He sits in his dustbin and hugs an old fish. The box is gone.", 1.2),
"Postman with worn boots": ("A wolfkin man in a postman's blue coat, sitting sadly on his full letter bag, his toes looking out of his worn-out boots.", "He sits on the letter bag with a big grin and holds up his mended boots.", None),
"Green lamp lighter": ("A giggling man in a corpse-caller's black robe and skull hat, on a short ladder, filling a crooked street lamp with glowing green oil.", "He stands tied to the lamp post with rope, his wrists bound and the oil can on his head like a hat.", 2.1),
"Fallen green lamp": ("The big iron head of a street lamp lying on a heap of cobbles, its thick glass glowing green.", "Only the dark, empty iron frame of the lamp is left on the heap of cobbles.", .9),
"Butcher's ham stand": ("An iron stand with hooks, hung all over with smoked hams and long strings of sausages.", "The iron hooks of the stand are bare.", 1.6),
"Zombie waiting for coach": ("A zombie gentleman in a dusty top hat with a suitcase on a small bench, staring at a golden pocket watch as big as a plate, sparkling with jewels.", "He sits on the bench smiling, a paper ticket in his hand, and the watch is gone.", None),
"Fat black cat": ("A black cat as big as a sofa, curled up on a heap of soft cushions with a friendly smile.", "The cat lies on its back on the cushions, smiling, with all four paws in the air.", .9),
"Zombies at a brain tub": ("Three zombies kneeling around a wooden tub of pink brains, their heads deep in it. Their axes lie forgotten behind them.", "The three zombies lie asleep around the empty tub with fat round bellies.", .9),
"Flock of zombie pigeons": ("An iron park bench, and shooting up from it a dense flock of bald, ragged zombie pigeons with red eyes and sharp open beaks.", "The park bench is empty except for a few grey feathers.", 1.7),
"Squad's wanted posters": ("A zombie town crier in a feathered hat before a wooden notice board full of drawn faces on paper. He already lifts his trumpet to his lips.", "All the faces on the board have thick black beards and big noses. The town crier scratches his head, his trumpet lowered.", 1.7),
"Ghoul at dinner": ("A thin, hairless ghoul with long claws and a white napkin around his neck, leaping up from a small laid table, his mouth wide open.", "He sits tied to his chair with white cloth, a bare bone stuck between his teeth.", 1.2),
"Zombie street guard": ("A zombie guard in rusty armour, as broad as a barn door, filling the whole gap between two iron lamp posts. He holds his halberd across it.", "He sleeps leaning against one of the lamp posts, his halberd beside him. The gap between the posts is open.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Postman with worn boots": ("A wolfkin woman of about forty, tall and broad-hipped with a full figure, a mature face and long dark hair in a bun, in a postwoman's buttoned blue coat, sitting sadly on her full letter bag, her toes looking out of her worn-out boots.", "The wolfkin woman of about forty, with a mature face and long dark hair in a bun, in her postwoman's buttoned blue coat, sits on the letter bag with a big grin and holds up her mended boots.", None),
 "Green lamp lighter": ("A giggling, petite woman with wild blonde curls, in a corpse-caller's black robe and skull hat, on a short ladder, filling a crooked street lamp with glowing green oil.", 'A petite woman with wild blonde curls, in a black robe, stands tied to the lamp post with rope, her wrists bound and the oil can on her head like a hat.', 2.1),
}
