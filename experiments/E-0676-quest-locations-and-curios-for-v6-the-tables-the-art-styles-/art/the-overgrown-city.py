# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Ivy city gate": "A tall city gate of pale old stone, with ivy and blue flowers hanging through it like a curtain. Broken towers, roots between the stones and a fallen stone lion.",
"Street of green houses": "A wide street where ivy has covered the houses so thickly that they look like a row of round green hills with chimneys. Small windows, lamp posts and wild flowers.",
"Root stairway": "A wide stone stairway split apart by roots as thick as barrels, with ferns on every step. Broken balustrades, cracked stone urns and leaning trees.",
"Overgrown market hall": "A long market hall of stone arches, its empty wooden stalls buried under purple hanging flowers. Twisted vines, broken jars and an old well.",
"Tree theatre": "A half-round stone theatre with a young tree standing in every seat, like an audience. Worn steps, broken columns and marble masks.",
"Mossy library": "A high stone library with a broken roof, green moss on all its books and ferns growing out of the shelves. Rusty spiral stairs, reading desks and hanging creepers.",
"Flowering dining room": ("A dining room with its table still set, daisies and ferns growing out of every plate, cup and soup bowl. Carved chairs, a cracked sideboard and faded wallpaper.", "a silver candelabrum on the table"),
"Square of mossy kings": "A round city square with a ring of stone kings, all wearing coats of green moss and birds' nests for crowns. Narrow old houses, a dry fountain and stone benches.",
"Rooftop meadow": "A meadow of wild flowers grown over flat city roofs. Stone chimneys and small roof doors stand in the middle of the flowers, and only the tops of other overgrown towers show behind, far below. Climbing roses.",
"Flower bridge": "A long stone bridge lined with little houses, wrapped in so many yellow flowers that it hangs over the river like a garland. Crooked chimneys, little balconies and birds' nests.",
"Flowering palace hall": "A roofless palace hall of white marble, with pink flowering trees between its pillars and red roses all over its throne. Cracked steps, torn banners and fallen statues.",
"Ivy cathedral": "A cathedral made only of green ivy, towers, arches and all, its stones long crumbled away inside the leaves. White flowers, empty pointed windows and heaps of pale rubble.",
}
C = {
"Theatre ticket booth": ("A small round wooden ticket booth covered with ivy, heaps of gold coins behind the iron bars of its little window.", "The little window of the booth stands open without its bars. The booth is empty.", 1.8),
"Bed full of flowers": ("An old iron bed with white daisies growing thickly out of it, a small locked box peeping out between them.", "The iron bed is still full of daisies, with a square hole among them where the box was.", 1.0),
"Treasure hunter": ("A dragonkin woman with rope and shovel on her back, sitting dismayed on a broken column. A fat snail eats the last corner of her map.", "She sits there grinning, a new map rolled up under her arm and the shovel over her shoulder.", None),
"Statue head thief": ("A sly wolfkin woman, bending deep into a big wicker basket and hiding the marble heads of statues in it, one more under her arm.", "The lid of the wicker basket is tied down with thick rope, her two angry eyes looking out from under it.", 1.2),
"Silver birch": ("A young birch tree growing out of a broken marble tub, its bark of real shining silver peeling off in rolls.", "The birch stands in its broken tub bare and brown, without any silver on it.", 2.0),
"Flower seller's cart": ("A small green handcart full of baskets, overflowing with fresh wild flowers in every colour.", "The green handcart is empty except for a few petals.", 1.1),
"Stag with a chandelier": ("A big stag with a golden chandelier tangled up in its antlers, crystals dangling over its unhappy face.", "The stag stands there at ease, its head high and its antlers bare.", 1.7),
"Grapes on a street lamp": ("An old iron street lamp wrapped in a green vine, heavy blue grapes hanging down all around it.", "Only the bare, twisted vine is left on the iron street lamp.", 1.9),
"Three hungry goats": ("Three goats tied to a wooden post, greedily chewing the leafy arms off a walking bush monster, which struggles to get away.", "Only bare twigs are left of the bush monster. The three goats lie beside them with fat, round bellies.", 1.2),
"Vine slingshot": ("A thick living vine stretched between two tree stumps like a slingshot, hurling one grey paving stone after another through the air.", "The vine hangs limp from its stump, the grey paving stones in a heap below.", 1.2),
"Dryad with a dandelion": ("A woman of bark and leaves, blowing on a giant white dandelion. Where its flying seeds land, prickly thistle warriors are already growing.", "She sits there smiling with the white dandelion in her lap. The thistle warriors are gone.", None),
"Statue moved by ivy": ("A stone statue of a knight, living ivy wound around his arms like puppet strings, swinging his stone sword in a wide sweep.", "The stone knight stands still with his sword lowered, the ivy in a heap at his feet.", 1.4, "figure"),
"Fallen street tree": ("A huge fallen tree lying there like a wall, half a stone balcony and a garden bench caught in its branches.", "The trunk of the fallen tree has a wide gap in it, a neat stack of logs beside it.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Treasure hunter": ('A strong dragonkin man in a leather vest, with rope and shovel on his back, sitting dismayed on a broken column. A fat snail eats the last corner of his map.', 'He sits on the broken column grinning, a new map rolled up under his arm and the shovel over his shoulder.', None),
 "Statue head thief": ('A sly, lean wolfkin man in a dark waistcoat and trousers, bending deep into a big wicker basket and hiding the marble heads of statues in it, one more under his arm.', 'The lid of the wicker basket is tied down with thick rope, his two angry eyes looking out from under it.', 1.2),
}
