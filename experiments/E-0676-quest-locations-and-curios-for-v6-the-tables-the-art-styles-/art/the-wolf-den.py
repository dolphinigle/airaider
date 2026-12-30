# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Den mouth": "A wide, low cave mouth under a grassy hill, its rock edges worn smooth by thousands of wolves. Torn bushes, tufts of fur and paw prints.",
"Bone tunnel": ("A long low tunnel of brown rock, with gnawed bones and horns pushed up against its back wall like driftwood. Hanging roots and claw marks.", "pale glowing mushrooms among the bones"),
"Bat cave": ("A narrow cave of grey rock as high as a tower, with thousands of small roosting holes in its streaked walls. Stone icicles and thin ledges.", "faint blue glowing crystals"),
"Wolves' drinking pool": ("A wide, low rock cave with a shallow pool, hundreds of old paw prints dried hard into its clay banks. Dripping stone and smooth pebbles.", "glowing blue-green water"),
"Wall of dens": ("A long earthen cave wall with round dens dug into it, one above another up to the roof, each lined with old fur. Gnawed bones and roots.", "clusters of glowing yellow mushrooms"),
"Rubbing pillars": ("A wide hall of thick white dripstone pillars, all brown and furry halfway up where wolves have rubbed their backs. Tufts of fur and pale pools.", "softly glowing white crystals"),
"Howling rock": "A round cave with a big hole in its roof, and a tall grey rock in the light below it, scratched by many paws. Fallen stones, dry leaves and tufts of fur.",
"Wolf trainer's camp": ("A dry rock cave with a hide tent, racks of heavy chains, a row of feeding tubs and a straw wolf for training. Leather collars and whips.", "a campfire and a lantern"),
"Stolen washing cave": ("A smooth cave of pale rock with a huge nest of shirts, trousers and bedsheets. Torn washing lines, wooden pegs and stray socks.", "a stolen lamp in the nest"),
"Root cave": ("A cramped earth cave where the roots of a great tree hang down through the roof like a thick curtain. Buried stones and a hollow full of dry leaves.", "glowing orange mushrooms on the roots"),
"Wolf king's hall": ("A cavern of black rock with the bones of a whole mammoth set up at its back like the pillars of a hall. Curved tusks, skulls and dark furs.", "cold blue glowing crystals"),
"Great wolf den": ("A huge cave of worn brown rock with one giant bed of furs, leaves and branches at its back, and bones heaped along all its walls.", "glowing amber-coloured mushrooms"),
}
C = {
"Heap of gnawed sheep collars": ("A heap of gnawed leather sheep collars, a little golden bell on every one of them.", "Only a heap of gnawed leather collars is left, without a single bell.", .6),
"Dead adventurer's pack": ("A mouldy backpack leaning against a rock, a rusty helmet on top and the corner of a small box sticking out.", "The mouldy backpack hangs open and flat against the rock, and the box is gone.", .9),
"Woman raised by wolves": ("A lonely, wild-haired woman in wolf furs, crouching on a low rock beside a gnawed bone and shyly stretching out a hand.", "She sits on the rock with a big grin, a travel bag over her shoulder and the bone in her belt.", None),
"Wolf trainer": ("A broad, scarred orc man in a studded leather coat, sitting on a bench and lacing a thick padded sleeve full of bite marks onto his arm.", "He sulks on the bench, both his arms laced up to the elbows in the one padded sleeve, like in a muff.", None),
"White wolf pelt": ("The snow-white pelt of a giant wolf, stretched with cords on a wooden frame.", "The wooden frame is empty, with a few cut cords hanging from it.", 1.6),
"Stolen farm cart": ("A farmer's wooden handcart with bite marks on its handles, piled high with round cheeses, thick woollen blankets and shining copper pots.", "The handcart is empty except for one bitten cheese rind.", 1.1),
"Wolf with a sceptre": ("A shaggy grey wolf lying on its belly, happily gnawing on a king's golden sceptre as if it were a bone.", "The grey wolf lies there just as happily, gnawing on a plain white bone.", .7),
"Pot of bone broth": ("A black iron pot of steaming bone broth over a small fire, with marrow bones sticking out and tin cups beside it.", "The iron pot is empty over cold ashes, the tin cups stacked inside it.", .9),
"Wolves at the wolfsbane": ("A bush of dark blue wolfsbane flowers. Beside it two huge wolves sneeze and sway, their paws over their noses.", "The bush is bare. The two wolves lie on their backs, quite dizzy and covered with blue petals.", 1.1),
"Bed full of fleas": ("A big heap of old fur and straw, a black cloud of fleas as big as mice jumping out of it.", "The heap of fur and straw lies still, without a single flea.", .9),
"Howling wolf": ("A black wolf sitting on a high rock with its nose in the air and its mouth open, howling.", "The black wolf sits on the rock with its mouth shut and its head tilted to one side.", 1.6),
"Wolf with a thorn": ("A huge brown wolf snapping and snarling in pain, a long thorn stuck in its lifted paw.", "The brown wolf lies there calmly and licks its paw, and the thorn is gone.", 1.1),
"Wolves tugging at a hide": ("Two big grey wolves with a long brown cow hide stretched tight between their teeth, both pulling and growling.", "The two wolves lie far apart, each chewing its own half of the hide, and the way between them is free.", .9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman raised by wolves": ('A lonely, handsome man with wild sandy-blond hair and a short blond beard, in wolf furs, crouching on a low rock beside a gnawed bone and shyly stretching out a hand.', 'He sits on the rock with a big grin, a travel bag over his shoulder and the bone in his belt.', None),
 "Wolf trainer": ('A strong, scarred orc woman with a high black ponytail and a studded leather coat, sitting on a bench. Her left arm wears a thick padded sleeve full of bite marks, and her right hand pulls its lace tight.', 'She sulks on the bench, both her arms laced up to the elbows in the one padded sleeve, like in a muff.', None),
}
