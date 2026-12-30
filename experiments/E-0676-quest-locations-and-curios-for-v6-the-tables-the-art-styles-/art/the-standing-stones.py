# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Heather path": "A wide path through purple heather, with a line of small white stones along it that fades into the mist. Low grey boulders and gorse bushes with yellow flowers.",
"Stone avenue": "Two long rows of rough grey standing stones, as high as a man, leading across a misty heath like a street. Moss, lichen and purple heather.",
"Peat field": "A flat black field where blocks of peat are stacked up in round towers, like a village of dark beehives. Long ditches of black water, spades and a wooden barrow.",
"Sheepfold": "A ring of low dry stone walls around a small stone hut with grass growing on its roof. A wooden gate, a water trough and tufts of wool.",
"Birch bog": "A still black pond with dead white birches standing in it, and a row of flat stones leading out to a small black altar. Reeds, cotton grass and mist.",
"Red tent camp": "A circle of round red tents with smoke rising from their tops, and strings of bone charms between them. Cooking pots, firewood and carved goat skulls on poles.",
"Priests' tent": ("The inside of a big round red tent, with rows of hooded red robes on stands and carved goat masks above them. Wooden chests, fur cushions and bronze bowls.", "bronze oil lamps"),
"Burial mound": "A round grassy hill with a low stone doorway in its side, a burning torch to the left and right of it. Spirals carved into the stones, and heather.",
"Mound chamber": ("A low round room of stacked stone slabs, with spirals carved into them and old skulls in small niches. Clay urns, bronze rings and a stone bench.", "small oil lamps in the niches"),
"Hill of poles": "A low hill covered with tall crooked poles, each hung with red ribbons, goat skulls and little bells. Heather, boulders and burnt-out candles.",
"Great carved stone": "One single grey stone as high as a tower, an old bearded god's face carved into it, with hundreds of burning candles at its foot. Moss, wax and wreaths of heather.",
"Great stone circle": "A huge ring of old grey standing stones with heavy slabs across their tops, and a black altar stone at its far side. A few fallen stones and iron fire bowls.",
}
C = {
"Barrel of bog butter": ("An ancient black oak barrel full of yellow butter, thick old gold coins sticking out of it all over.", "The barrel is full of butter slices, without a single coin between them.", .75),
"Box under a slab": ("A flat grey stone slab lying on two upright stones like a low table, a small locked box squeezed under it.", "The slab lies on its two stones, with nothing but a dark gap under it.", .6),
"Cultist who wants out": ("A thin, nervous man in a red hooded robe, sitting on a packed suitcase and biting his nails.", "He sits on the suitcase in a plain shirt and laughs, the red robe thrown on the ground.", None),
"Sign painter": ("A wolfkin woman in a red hooded robe, painting red spirals on a waist-high stone with a thick brush. A pot of red paint stands beside her.", "She kneels beside the stone, her wrists roped together and her own hood tied down over her face.", None),
"Peat with swamp lights": ("A stack of black peat bricks, small magic flames dancing over it and sparkling like blue diamonds.", "The stack of black peat bricks is dark, without a single flame on it.", 1.0),
"Cart of heather brooms": ("A small wooden handcart stuffed full of new brooms, all made of purple heather.", "The handcart is empty except for a few purple flowers.", 1.0),
"Magic staff": ("A staff of pure gold with a ruby as big as a fist on its top, stuck deep in a heap of grey stones and shining.", "Only the heap of grey stones is left, with a smoking hole in its top.", 1.4),
"Shepherdess with wool fat": ("A strong red-haired shepherdess on a stool, holding out a tub of golden, glowing ointment. A bandage roll and a shorn fleece lie at her feet.", "She sits on her stool with shining hands and a satisfied smile, the tub beside her empty.", None),
"Cauldron of strong arms": ("A big black cauldron of glowing red brew. Two men in red robes drink from it, swelling up into giants with huge muscles that burst their sleeves.", "The brew in the black cauldron is grey and dull. The two men stand there as thin as sticks in far too big red robes.", 1.3),
"Stamping stones": ("Two short, fat standing stones, jumping and stamping so hard that the ground cracks and splinters fly around them.", "The two fat stones stand still, sunk halfway into the ground.", 1.3),
"Skull among candles": ("A horned skull on a flat stone in a ring of burning black candles. Their smoke rises and takes the shape of a big clawed demon.", "All the black candles are out. The horned skull lies on its stone without any smoke.", 1.7),
"Angry wicker man": ("A giant man woven out of willow rods, scowling and swinging his thick woven arms.", "Only a heap of loose willow rods is left, with his woven head on top.", 2.1),
"Bonfire stack": ("A high stack of heavy logs and brushwood, built up like a wall for a great fire, with dry straw stuffed between.", "The wood lies in two heaps, with a wide path between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Cultist who wants out": ('A slender, nervous woman with freckles and short copper hair, in a red hooded robe, sitting on a packed suitcase and biting her nails.', 'The slender woman with freckles and short copper hair sits on the suitcase in a plain blouse and long skirt and laughs, the red robe thrown on the ground.', None),
 "Sign painter": ('A tall, strong wolfkin man in a red hooded robe, painting red spirals on a waist-high stone with a thick brush. A pot of red paint stands beside him.', 'The tall, strong wolfkin man in the red hooded robe kneels beside the waist-high stone with red spirals on it, his wrists roped together and his own hood tied down over his face.', None),
}
