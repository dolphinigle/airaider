# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Line of stone stacks": "A bare, endless plain with one long line of stone stacks, each as high as a person, leading away to the horizon. Dry grass tufts, feathers and thorn bushes.",
"Totem pole field": "Dozens of tall carved wooden poles standing on an open plain, painted with the faces of bears, ravens, wolves and frogs. Hanging feathers and small stone heaps.",
"Bison skull ring": "A shallow hollow in a bare plain with a wide ring of bison skulls set on low posts, coloured feathers hanging from their horns. Leather drums and burnt herbs.",
"Painted tent camp": "An empty camp of tall pointed hide tents, painted with red horses and blue lightning, around a cold fire pit. Drying racks, clay pots and wooden sledges.",
"Totem carvers' yard": "A yard with whole tree trunks lying on wooden trestles, their animal faces half carved. Paint pots, heaps of wood chips, axes and a finished raven totem.",
"Chief's round tent": ("The inside of a big round tent, with striped rugs on its walls, carved posts and a smoke hole in its roof. Furs, painted shields and a small hearth.", "the fire in the hearth"),
"Stone spiral": "A flat white salt plain with a giant spiral laid out on it in dark stones, one tall feathered pole at its centre. Cracked salt and bleached bones.",
"Painted red rocks": "A group of round red rocks as high as houses, covered with old paintings of hunters, herds and spirits. Dry shrubs, red sand and small stone bowls.",
"Fallen old totems": "A dry gully full of old grey wooden totems, some leaning and some fallen, their paint gone and grass growing in their mouths. Cracked mud and thorn bushes.",
"Inside the stone heap": ("A low round chamber inside a huge heap of rough stones, with clay pots in its wall niches. Old beads, folded blankets and feathered spears.", "small clay oil lamps in the niches"),
"Great stone stack": "Seven gigantic boulders balanced on top of each other as high as a tower, ropes of feathers tied around them. Bare rock, small stone heaps and blowing grass.",
"Eagle totem": "A gigantic wooden totem of a painted eagle on a low bare hill, its spread wings as wide as a ship is long. Smaller totems, feathers and heaped offerings.",
}
C = {
"Lost barbarian": ("A huge, sweating woman in a barbarian's thick white bear fur, sitting on a snow sledge and wiping her forehead.", "She stands there laughing, one foot on the sledge, a big axe over her shoulder and the fur tied around her hips.", None),
"False voice of a totem": ("A man in a cloak of chicken feathers, crouching behind a small painted totem and speaking through a tube into its hollow mouth.", "He sits tied with his back against the small totem, his wrists roped before him and his face sour.", 1.2),
"Tumbleweed full of coins": ("A ball of tumbleweed as high as a person, gold coins and a few lost hats caught all through its dry twigs.", "The tumbleweed is a flat heap of dry twigs with an old hat on it, without a single coin.", 1.0),
"Box in a burrow": ("A big mound of earth with a round burrow in it, a small box stuck in the hole like a cork in a bottle.", "The round burrow in the mound of earth is open, dark and empty.", .8),
"Hoop of spirit threads": ("A wooden hoop on a stand, strung with glowing blue threads that sparkle like strings of diamonds, feathers hanging from its edge.", "The wooden hoop on its stand is empty, with only a few feathers hanging from its edge.", 1.3),
"Pole sledge of blankets": ("Two long poles tied together into a simple sledge, one end propped on a trestle, loaded high with bright striped blankets.", "The two bare poles rest on the trestle, with loose straps between them.", 1.1),
"Raven with a golden sun": ("A tall black totem carved like a raven, a round sun of pure gold held in its open beak.", "The tall black raven totem stands there, its beak wide open and empty.", 2.0),
"Sweat tent": ("A low round tent of hides with its flap open, a heap of red-hot stones inside and steam rolling out.", "The stones in the open hide tent are grey and cold, without any steam.", 1.2),
"Spirit wolf in runes": ("A standing stone carved with glowing runes, chains of golden light coming out of it and holding a snarling spirit wolf of blue light.", "The wolf lies flat at the foot of the standing stone, wrapped in golden light from nose to tail.", 1.6),
"Wobbling stone stack": ("A tall stack of heavy round stones, swaying wildly, one stone after the other crashing down from it.", "The tall stack stands straight and still, with thick wedges between its stones.", 2.0),
"Smoke signal shaman": ("A man with a grim painted face and a shaman's feathered cloak, waving a wet blanket over a fire. Big black puffs of smoke rise from it.", "He sits with folded arms beside wet black ashes, the soaked blanket lying on them.", None),
"Drumsticks without a drummer": ("Two enchanted drumsticks as long as arms, flying by themselves above a big burst drum and beating down wildly.", "The two drumsticks lie quietly on their big drum, which has a fine new skin.", 1.6),
"Row of stubborn totems": ("Four living wooden totems with grumpy painted animal faces, standing shoulder to shoulder like a wall.", "The four totems stand two and two, a wide gap between the pairs.", 1.8, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lost barbarian": ("A huge, sweating man with a braided red beard, in a barbarian's thick white bear fur, sitting on a snow sledge and wiping his forehead.", 'The huge man with the braided red beard stands there laughing, one foot on a snow sledge, a big axe over his shoulder, the white bear fur tied around his hips over trousers.', None),
 "False voice of a totem": ('A beautiful woman with long, loose blonde hair, in a cloak of chicken feathers, crouching behind a small painted totem and speaking through a tube into its hollow mouth.', 'The woman with long blonde hair and a cloak of chicken feathers sits tied with her back against a small painted totem, her wrists roped before her and her face sour.', 1.2),
}
