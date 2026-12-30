# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Steaming gully": "A narrow gully between high black rocks with caps of snow, white steam puffing out of every crack. Yellow crusts on the stone and small bubbling puddles.",
"Blue hot spring": "A wide round pool of steaming, bright blue water among snowy black rocks. Pale crusts of salt, stepping stones and a wooden bench.",
"Warm stream valley": "A shallow, steaming stream winding through deep snow, with bright green moss along both its banks. Small ferns, black stones and a plank bridge.",
"Row of sweat huts": "A snowy slope with a row of small log huts dug into it, smoke curling up from their grass roofs. Stacked firewood, water buckets and bundles of birch twigs.",
"Axe cloakroom": ("A low log room with axes, helmets and painted shields hanging above long rows of boots. Benches, thick cloaks and folded towels.", "a lantern on a hook"),
"Bathhouse": ("A long, steamy log bathhouse with a row of wooden tubs as big as boats. Small round windows, wooden buckets, brushes and towels.", "lanterns in the steam"),
"Great sauna": ("A dark, hot room of pine wood, its wide benches rising like stairs up to the roof around a heap of glowing stones. Water buckets, ladles and birch twigs.", "the glowing stones"),
"Cold plunge pond": "A frozen pond with a big square hole sawn into its thick ice, a wooden ladder leading down into the black water. Sawn ice blocks, towels on a rail and snowy firs.",
"Cave pool": "A low cave of black rock around a glowing blue pool, with long icicles hanging across its mouth. Smooth stone ledges, moss and wisps of steam.",
"Rest house": ("A quiet log hall with two rows of wide wooden couches under white furs. A long low hearth, clay cups and sheepskin slippers.", "the long low fire"),
"Steaming waterfall": "A hot waterfall thundering down a snowy black cliff in clouds of steam, between high walls of ice. Dripping icicles and green moss.",
"Jarl's bath hall": ("A high log hall with carved pillars around a square blue pool, wooden dragon heads pouring steaming water into it. Painted shields, white furs and golden jugs.", "fire bowls between the pillars"),
}
C = {
"Sweating bather": ("A broad, red-faced woman wrapped in a towel, sweating on a steaming hot stone. An open purse full of gold lies beside her, and she waves everybody closer.", "She sits there, laughs and fans herself with both hands. The purse is gone.", None),
"Box in a soap block": ("A big block of yellow bath soap with a small locked wooden box stuck fast in it, one half showing.", "The block of yellow soap has a deep, square, empty hole in it.", .6),
"Shivering barbarian": ("A huge, muscular orc man in nothing but a leather loincloth and sandals, sitting on a rock and shivering, his arms around himself.", "He sits on the rock with a huge grin, wrapped up to the chin in a thick patchwork coat.", None),
"Thief in a wet jumper": ("A grinning woman, a shieldmaiden in a huge, dripping wet woollen jumper, pulling purses and rings out of a heap of clothes on a bench.", "She stands fuming in the jumper, now shrunk tightly around her. Her arms are inside, its sleeves knotted in front of her.", None),
"Ever-warm stone": ("A round stone glowing orange like an ember in a heap of snow, green grass and flowers growing in a ring around it.", "There is only an empty hollow in the heap of snow, with a ring of green grass and flowers.", .6),
"Drying bearskins": ("A wooden rail with four whole brown bearskins hung over it, their heads still on.", "The wooden rail stands there bare.", 1.3),
"Golden bath duck": ("An iron kettle of bubbling, boiling water on a log fire, a bath duck of solid gold floating in it.", "The water goes on bubbling in the iron kettle, and nothing floats in it.", .9),
"Bath tub in a boat": ("An old wooden rowing boat on two blocks, filled to the edge with steaming blue water, clean white towels over its side.", "The boat stands empty on its blocks, wet towels hanging over its side.", .9),
"Raiders in the tub": ("Two big bearded men dozing up to their necks in a steaming wooden tub. Their axes, armour and trousers lie in a heap beside it.", "The two men stare helplessly over the edge of the tub. The ground beside it is bare.", 1.2),
"Red-hot sauna stove": ("An iron sauna stove glowing bright red, its door burst open, a huge jet of scalding white steam roaring out of it.", "The iron stove is black and quiet, its door shut.", 1.4),
"Bath keeper with axes": ("A stern woman with a big bunch of keys at her belt, handing two axes to two huge, dripping raider men in towels, who glare angrily.", "She stands there with both axes under her arm. The two men sit on the ground in their towels and sulk.", None),
"Bather with birch twigs": ("A steaming, red-faced man in a towel, whipping wildly all around him with a thick bundle of birch twigs.", "He sits there as red as a crab with a blissful smile, the birch twigs in his lap.", None),
"Swollen door": ("A thick wooden door, swollen until it bulges out of its log frame, wet and stuck fast.", "The door stands wide open in its log frame.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Shivering barbarian": ('A tall, strong, fit orc woman in a short leather top, a short leather skirt and sandals, sitting on a rock and shivering, her arms around herself.', 'She sits on the rock with a huge grin, wrapped up to the chin in a thick patchwork coat.', None),
 "Thief in a wet jumper": ('A grinning man, a handsome Viking warrior with a short blond beard, in a huge, dripping wet woollen jumper and trousers, pulling purses and rings out of a heap of clothes on a bench.', 'He stands fuming in the jumper, now shrunk tightly around him. His arms are inside, its sleeves knotted in front of him.', None),
}
