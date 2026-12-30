# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of four colours": "The edge of a forest whose treetops are pink, green, red and white, in four great stripes side by side. Blossom, leaves, toadstools and snow under the trees.",
"Blossom slope": "A gentle slope of cherry trees in full pink blossom, with yellow daffodils below them. Young grass, mossy stones and a little wooden fence.",
"Thawing brook": "A brook breaking out of thick ice, with deep snow on its far bank and snowdrops along the near one. Floating ice, wet stones and willow twigs with buds.",
"Sunflower clearing": "A hot clearing ringed by sunflowers as high as houses, under deep green trees. Dry grass, red poppies and a few warm flat stones.",
"Warm forest pool": "A warm green pool with water lilies, a small wooden jetty and a rope swing on a big lime tree. Reeds, ferns and smooth stones.",
"Red maple road": "A straight forest road between tall red maples, whose branches meet overhead like a burning roof. Drifts of red leaves, mossy roots and old milestones.",
"Autumn mushroom wood": "Old golden oaks in thin mist, with brown mushrooms as big as stools between their roots. Acorns, brown ferns and fallen branches.",
"Snowed-in fir wood": "Dark fir trees bent under thick snow, with icicles on every branch and blue shadows between them. Snowed-over rocks and a frozen little stream.",
"Hut with four windows": ("A round log room with four windows, one full of blossom, one of sunshine, one of red leaves and one of snow. A round table, a stove and a patchwork bed.", "the fire in the stove"),
"Half-snowy path": "A straight path with bare snowy trees all along one side and green flowering trees all along the other. Icicles and snowdrifts here, bluebells and ferns there.",
"Tree of four seasons": "A giant tree with four sides, one in pink blossom, one in green leaves, one in red leaves and one bare and snowy. Mighty roots with flowers, wheat, mushrooms and ice.",
"Four season thrones": "A round clearing with four high stone chairs, one overgrown with blossom, one with wheat, one with red leaves and one with ice. Tall old trees and mossy steps.",
}
C = {
"Sheaf of golden wheat": ("A tall sheaf of wheat standing upright, tied with straw, its ears of real shining gold.", "Only a bundle of plain yellow straw is left standing, without any ears.", 1.1),
"Box in snow globe": ("A big glass ball on a carved wooden foot, with snow falling around a small locked box inside.", "The glass ball has a round hole in it, and only a little heap of snow is left inside.", .9),
"Bride in the leaves": ("An orc woman in a white lace wedding dress and veil, hiding up to her waist in a heap of red leaves. She peers around anxiously.", "She stands laughing on the scattered leaves with fists on her hips, her wedding dress short and the veil thrown off.", None),
"Dancer at ribbon pole": ("An elf woman in leaf-green leather, a sword dancer, whirling around a pole of coloured ribbons. Her two swords slash a straw soldier to pieces.", "She stands tied to the pole in coloured ribbons from her shoulders to her knees, wrists too, and sulks.", 2.0),
"Herb of four seasons": ("A knee-high herb on a small mound of moss, with one white leaf, one pink, one green and one red, all glowing softly.", "The small mound of moss has only a short cut stem on it.", .6),
"Coat stand": ("A big wooden coat stand hung with straw hats, raincoats, woollen scarves and fur coats.", "The wooden coat stand is bare.", 1.7),
"Hourglass of seasons": ("A golden hourglass on a mossy tree stump, with petals, red leaves and snowflakes trickling through it in place of sand.", "The mossy stump is bare, with a few petals and a little snow on it.", 1.2),
"Tree of all fruits": ("A small tree with cherries, pears, oranges and plums all ripe on it at once.", "The tree has only green leaves left, with a heap of peels and stones at its foot.", 1.8),
"Warden in a snowman": ("A cursing elf man frozen fast in a snowman up to his chin. A longbow and a quiver of arrows hang on its stick arm.", "He sits twice as deep in thick, icy snow, only his cross eyes and nose looking out. The bow and arrows are gone.", 1.2),
"Popping corn plant": ("A tall corn plant shimmering with heat, its cobs bursting one after another and shooting out a hail of hot popcorn.", "The corn plant stands wet and cool, with a heap of popcorn around its foot.", 2.1),
"Druid with ice flute": ("An elf man in white furs on a block of ice, playing a flute of ice. Three armed warriors of snow rise from the ground around him.", "He sits there with a red nose, the ice flute in pieces at his feet. His warriors are only three heaps of snow.", None),
"Swinging pumpkin": ("A giant pumpkin on a thick vine, swinging like an iron ball from a bent tree.", "The pumpkin lies under the bent tree, burst into two halves, a cut end of vine hanging above it.", 2.3),
"Snowdrift in blossom": ("A high snowdrift between two cherry trees in pink blossom, filling the whole gap like a wall.", "A wide path runs right through the snow between the two cherry trees.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bride in the leaves": ('An orc man in a white top hat and a white wedding suit with lace cuffs and long lace-trimmed coat-tails, hiding up to his waist in a heap of red leaves. The coat-tails trail out over the leaves behind him. He peers around anxiously.', 'He stands laughing on the scattered leaves with fists on his hips, his white wedding coat cut short and his white top hat thrown off.', None),
 "Dancer at ribbon pole": ('An elf man in leaf-green leather, a lean sword dancer with a black ponytail, whirling around a pole of coloured ribbons. His two swords slash a straw soldier to pieces.', 'He stands tied to the pole in coloured ribbons from his shoulders to his knees, wrists too, and sulks.', 2.0),
}
