# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Bamboo gate road": "A dirt road leading through an open gate of thick bamboo poles with a little straw roof, the first tall bamboos rising behind it. A low woven fence, ferns and mossy stones.",
"Green bamboo path": "A stone path winding away into a forest of giant bamboo, its smooth green stems as high as towers. Ferns, mossy boulders and drifts of dry leaves.",
"Three-bridge brook": "A clear brook winding through the bamboo, crossed by three small round wooden bridges, one behind another. Wet pebbles, ferns and little waterfalls.",
"Bamboo cutters' yard": "A wide clearing with high stacks of cut bamboo poles and an open shed with a straw roof. Half-finished fences, sawhorses and bundles of thin canes.",
"Bamboo water pipes": "A mossy rock slope where water runs down through dozens of split bamboo pipes, from one stone basin into the next. Ferns, dripping moss and wooden ladles.",
"Pandas' hollow": "A round grassy hollow with chewed bamboo stumps and broad beds of leaves. A smooth grey rock worn down like a slide, and a ring of tall bamboo around it.",
"Low bamboo tunnel": ("A long dark tunnel of bent bamboos that have grown together overhead. Small yellow paper lanterns hang along it, between tangled stems and dry leaves.", "small yellow lanterns"),
"Basket maker's hut": ("A small hut made all of bamboo, its walls and roof beams hung full of baskets, trays and straw hats. Bundles of split cane, a low work bench and one half-woven basket.", "a paper lantern on the roof beam"),
"Teahouse garden": "A small quiet garden before a dark wooden teahouse with a round window. Round clipped bushes, mossy rocks, a stone water basin and a little pine.",
"Plain tea room": ("A low, nearly empty tea room with sliding paper doors and a round window full of green bamboo. An iron kettle over a small sunken hearth, and a single vase with one twig.", "the coals in the small hearth"),
"Sword-cut clearing": "A round clearing where a hundred giant bamboos have all been cut off at the same height by one clean stroke. Smooth hollow stumps, fallen trunks and the uncut green forest around them.",
"Empress's summer house": "A graceful two-storey wooden house with green tiled roofs, golden lattice windows and long yellow silk banners, hidden in the deepest bamboo. Red pillars, a broad porch and potted peonies.",
}
C = {
"Masterless swordsman": ("A handsome man in a worn eastern robe and a wide straw hat, kneeling. He holds out his two swords on open hands with a hopeful look.", "He sits up straight with a broad smile, his straw hat pushed back and both swords in his belt.", None),
"Sorceress on a mat": ("A court sorceress in purple eastern silk, kneeling on a big bamboo mat. She swings two open paper fans, sparks of magic whirling around them.", "She lies rolled up in the bamboo mat and tied with string, only her sour face and her roped hands looking out.", None),
"Umbrella full of coins": ("A big red paper umbrella standing upside down in a bamboo stand, filled with gold coins like a bowl.", "The umbrella still stands upside down in its stand, with a big hole in its paper and not one coin in it.", 1.3),
"Panda with a box": ("A fat panda sitting on its bottom, hugging a small locked wooden box like a pillow.", "The panda sits there hugging and chewing a bundle of green bamboo, without any box.", 1.0),
"Hundred-year flower": ("An old grey bamboo stem with one huge, softly glowing white flower on it.", "The old grey bamboo stem ends in a clean cut, without any flower.", 1.8),
"Cart of bamboo shoots": ("A two-wheeled wooden handcart piled high with fat, fresh bamboo shoots in brown husks.", "The handcart is empty except for a heap of brown husks.", 1.1),
"Glowing bamboo": ("A thick bamboo stem shining golden from inside, the dark shape of a little statue showing through it.", "A little door stands open in the bamboo stem, with nothing but darkness behind it.", 2.0),
"Green tea table": ("A low table of black lacquer with a big bowl of foaming green tea, a bamboo whisk and a plate of rice cakes.", "The bowl on the table is empty with the whisk lying in it, and the plate holds only crumbs.", .55),
"Caged tiger": ("A huge tiger in a bamboo cage, stretching one begging paw out between the bars. Under it lies an eastern palace guard's torn yellow coat.", "The cage stands open. The tiger sits outside, purring, with a palace guard's helmet between its paws.", 1.5),
"Bamboo dart trap": ("A wooden stand of thick bamboo tubes, shooting a stream of poisoned darts into a board that is already full of darts.", "The bamboo tubes are still. The old darts stick in the board.", 1.5),
"Spy with a flute": ("A spy in a dark eastern robe with a tall straw basket over his whole head, blowing a shrill alarm on a bamboo flute. One arm waves the guards closer.", "He has pushed the basket up from his face and peers into his silent flute with one eye.", None),
"Spinning spiked log": ("A log full of long iron spikes between two posts, whirled round and round by a bamboo water wheel.", "The spiked log stands still between its posts, a thick bamboo stuck between the spokes of the wheel.", 1.7),
"Fallen bamboo": ("Dozens of broken giant bamboo trunks lying criss-cross over each other in one high, tangled wall.", "The bamboo trunks lie in two heaps, with a wide clear gap between them.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Masterless swordsman": ('A beautiful woman with a long black ponytail, in a worn eastern robe and a wide straw hat, kneeling. She holds out her two swords on open hands with a hopeful look.', 'A beautiful woman with a long black ponytail and a worn eastern robe sits up straight with a broad smile, her straw hat pushed back and both swords in her belt.', None),
 "Sorceress on a mat": ('A handsome man, a court sorcerer with a thin black moustache and purple eastern silk robes, kneeling on a big bamboo mat. He swings two open paper fans, sparks of magic whirling around them.', 'A handsome man with a thin black moustache lies rolled up in a bamboo mat and tied with string, only his sour face and his roped hands looking out.', None),
}
