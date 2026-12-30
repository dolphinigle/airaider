# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Ferny cave mouth": "A wide low cave mouth behind a curtain of hanging ferns, a shallow stream running out of it. Mossy rocks and little clay bowls with flowers.",
"Cave of little offerings": ("A long cave with rows of rock ledges, crowded with little clay bowls, rice cakes, flowers and carved wooden animals. Moss, dried garlands and melted wax.", "hundreds of candles on the ledges"),
"Mossy water stairs": ("A broad old stairway cut into the rock of a cave, thick moss on every step and clear water running down over it. Ferns, small stone bowls and worn railings.", "small stone lanterns on the steps"),
"Pilgrims' warm pool": ("A low cave around a steaming, milky blue pool, with wooden tubs at its edge and towels on a row of pegs. Wooden sandals, ladles and smooth rocks.", "paper lanterns under the rock"),
"Potter's cave": ("A dry potter's cave with a small round clay oven, and shelves full of new little bowls from wall to wall. Lumps of wet clay, water jars and firewood.", "the fire in the clay oven"),
"Three springs": ("A round mossy cave where three thin springs fall from three holes in the wall into three stone basins. Wooden ladles, clay cups and prayer ribbons.", "candles around the basins"),
"White curtain cave": ("A narrow, very high cave of thin white dripstone curtains that glow like silk. Rippled white stone, slender columns and small still pools.", "candlelight shining through the stone curtains"),
"Floating stones cave": ("A dark round cave where a dozen mossy boulders float in the air, ferns hanging down from them like beards. Dangling roots and small stacks of pebbles.", "pale green light under the floating boulders"),
"Prayer crystal cave": ("A low round cave with one ring of clear crystals standing up like giant candles, a red prayer ribbon tied around each. Incense bowls and grey rock ledges.", "a soft glow inside the crystals"),
"Green moss cave": ("A low wide cave where bright green moss covers rocks, walls and roof in round, soft cushions. Tiny white flowers, small ferns and dripping water.", "glowing mushrooms in the moss"),
"Dripstone goddess": ("A high cavern with a giant kneeling woman grown out of white dripstone, water running from her open hands into a pool. White columns and bowls of flowers.", "candles around the pool"),
"Great blue spring": ("A vast cavern around a deep round spring of glowing blue water, with thousands of candles on the ledges above it. Mossy rocks and long dripstones.", "the blue glow of the spring"),
}
C = {
"Knight in a tub": ("A man in full knight's armour sitting proudly in a wooden tub of glowing holy water, brown rust running down his breastplate.", "He stands beside the tub and laughs, water running out of every joint of his armour, his helmet under his arm.", None),
"Cake thief": ("A catfolk man with full cheeks, sitting among little clay offering bowls and stuffing himself with rice cakes.", "He sits among the empty bowls with a sour face, his wrists roped together and a rice cake stuck in his mouth.", None),
"Toad on gold": ("A fat toad as big as a dog, sitting on a heap of gold coins with one more coin in its mouth.", "The fat toad sits flat on the ground with half-closed eyes, and not one coin is left.", .8),
"Tower of offering bowls": ("A tall, wobbly tower of little clay bowls, standing on top of a small locked box.", "The tall tower of clay bowls stands whole and wobbly on the bare ground.", 1.5),
"Bowl of moon water": ("A wide silver bowl on three lion's feet, full of water that sparkles like melted silver, a small bright moon floating in it.", "The silver bowl is full of plain dark water, and the little moon is gone.", .9),
"Potter's wheel": ("A wooden potter's wheel with a stool, a freshly turned bowl on it and a tall stack of finished bowls beside it.", "Only a lump of wet clay is left on the potter's wheel, and all the bowls are gone.", .9),
"Silver mirror in stone": ("A round silver mirror set with big blue jewels on a stone stand, half of it sparkling, half grown over with white dripstone.", "The stone stand is empty, with a few white crumbs at its foot.", 1.3),
"Holy spring basin": ("A round mossy stone basin with a spring bubbling up in it, its clear water full of golden light.", "The water in the mossy basin lies flat and plain, without a bubble or a light.", .8),
"White light in jar": ("A big glass jar, its lid wired shut, with a blazing ball of white light in it. Two moss spirits with wooden masks shrink back, their eyes covered.", "The jar is open, the white light blazing above it like a small sun. Two empty mossy masks lie before it.", 1.1),
"Slapping hands of water": ("Two giant hands made of water, rising out of a stone basin and slapping down with all their might, water splashing everywhere.", "The two hands of water rest folded on the edge of the stone basin.", 1.8),
"Echo stone": ("A mossy boulder with a wide stone mouth, bellowing so loudly that rings of sound burst out of it.", "The mossy boulder is silent, a thick cloth tied tightly over its stone mouth.", 1.2),
"Knocking stone": ("A round grey stone as big as a head, floating in the air by itself and banging hard to and fro.", "The round stone lies still on the ground, a small empty cup before it.", 1.2),
"Dripstone bars": ("A row of thick white dripstones between two rocks, grown together from top to bottom like the bars of a cage.", "The row of white dripstones between the two rocks has a wide gap, broken stumps above and below.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight in a tub": ("A woman with short dark hair, in full knight's armour, sitting proudly in a wooden tub of glowing holy water, brown rust running down her breastplate.", "The woman with short dark hair, in full knight's armour, stands beside the wooden tub and laughs, water running out of every joint of her armour, her helmet under her arm.", None),
 "Cake thief": ('A slender catfolk woman with full cheeks, in a wrapped blue tunic with a sash, sitting among little clay offering bowls and stuffing herself with rice cakes. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'The slender catfolk woman in a wrapped blue tunic sits among the empty clay bowls with a sour face, her wrists roped together and a rice cake stuck in her mouth. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', None),
}
