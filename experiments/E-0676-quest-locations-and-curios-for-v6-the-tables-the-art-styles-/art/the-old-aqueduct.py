# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Arches in the meadow": "A long line of high, ancient stone arches marching across a green valley, with red poppies at their feet. Round haystacks and a few slim cypress trees.",
"Cottages under the arches": "A row of whitewashed cottages, each one built snugly into its own giant arch of old stone. Smoking chimneys, painted shutters and flower pots.",
"Valley vineyard": "A slope with straight rows of green vines on wooden stakes, climbing up to a broken stone arch. Wicker baskets of purple grapes and low walls of loose stones.",
"Village fountain square": "A small village square with a round old stone fountain, stone benches and one broad plane tree. Plastered cottages with tiled roofs, water jugs and flower boxes.",
"Fallen arch": "A wide gap in a line of high stone arches, where one has come down. Its giant blocks lie in the grass under ivy, among wild flowers and thorn bushes.",
"Cowshed arch": "A deep arch of old stone used as a cowshed, with rows of big brass cow bells on its walls. Heaps of hay, wooden milk pails, stools and a feeding trough.",
"Old water channel": "The dry stone channel on top of a high aqueduct, with low broken walls and a whole green valley far below. Tufts of grass and small yellow flowers in the cracks.",
"Grape-treading yard": "A walled yard with a wide stone treading tub, everything in it stained purple up to the walls. High baskets of grapes, clay wine jars and wooden barrels.",
"Cottage kitchen": ("A low kitchen built around one giant ancient stone pillar. An open hearth, strings of onions, blue plates on a shelf and a scrubbed wooden table.", "the fire in the open hearth"),
"Washing place": "A long stone washing basin under a tiled roof, with lines of wet white shirts between ancient pillars. Wooden tubs, washboards and baskets of linen.",
"Old cistern": ("A huge, dim underground hall, rows of ancient stone pillars standing in still green water. One round hole in the roof, hanging roots and moss.", "light falling through the round hole"),
"Tower on the arches": "A square stone tower with blue flags, perched on top of the highest arches of an old aqueduct. A wooden stair zigzags up to it, past scaffolding and rope lifts.",
}
C = {
"Hen on gold coins": ("A fat brown hen in a straw basket, sitting on a big heap of gold coins like on eggs.", "The hen sits in her basket on bare straw and looks surprised.", .6),
"Water goddess with jug": ("An old, mossy stone statue of a water goddess tipping out a big jug. A small iron box is stuck in the jug's mouth, and only a few drops come out.", "Clear water runs from the goddess's jug, and the box is gone.", 1.7),
"Kneeling farmhand": ("A big orc farmhand in muddy boots, down on one knee with a hopeful face. A barrel lid is his shield, and he holds out his rake like a sword.", "He stands up straight with his chest out, his barrel lid held high and his rake on his shoulder.", None),
"Crooked tax collector": ("A smug woman in a velvet coat beside a grey donkey, which is loaded high with cooking pots, hams and candlesticks.", "She stands facing the donkey's tail, roped to its empty saddle by her waist and wrists, furious.", 1.2),
"Glowing grapevine": ("An ancient, crooked grapevine on a wooden post, its heavy grapes glowing purple like little lamps.", "The crooked vine has only its green leaves left, and nothing glows.", 1.5),
"Wine barrel on wheels": ("A fat oak wine barrel on a small two-wheeled cart, a wreath of vine leaves on its front.", "The cart is empty except for the wreath of vine leaves lying on it.", 1.2),
"Golden helmet flower pot": ("An ancient golden hero's helmet on a block of stone, turned upside down and used as a pot for red geraniums.", "The red geraniums stand on the block of stone in a plain clay pot.", 1.1),
"Grape pickers' lunch": ("An upturned barrel laid as a table with fresh bread, a wheel of cheese, olives and sausages.", "Only crumbs, olive stones and a rind of cheese are left on the barrel.", .95),
"Doctor with giant syringe": ("A tiny old woman in a doctor's coat, cheerfully holding up a gigantic brass syringe. Before her a huge knight in silver armour is just fainting, his knees giving way.", "She blows on her syringe with a pleased smile, two huge knights lying flat before her.", None),
"Hammering waterfall": ("One single tall stone pillar, narrow and standing alone, with a wide crack at its top. Water shoots out of it and crashes down so hard that stone splinters fly up.", "The pillar stands dry, the crack at its top closed.", 2.0),
"Alarm windmill": ("A tall wooden post with a spinning wind wheel, its little hammers beating on a tin pan. A red flag with a golden crown shoots up the post.", "The wheel on the post stands still, its little hammers hanging down. The red flag lies at the foot of the post.", 2.1),
"Farmer with rolling pin": ("A furious, broad-shouldered wolfkin woman in an apron at a floury table, swinging a huge wooden rolling pin with both hands.", "She rolls out her dough with a smile, a plate of fresh buns on the floury table.", None),
"Walled-up arch": ("An old stone arch, closed from side to side with fresh red bricks. A red wax seal with a crown sits on them, as big as a plate.", "The bricks in the stone arch have a hole big enough to walk through. The broken wax seal lies beside it.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Kneeling farmhand": ('An orc woman, a strong, fit farmhand in a work dress and muddy boots, down on one knee with a hopeful face. A barrel lid is her shield, and she holds out her rake like a sword.', 'She stands up straight with her chin high, her barrel lid held up and her rake on her shoulder.', None),
 "Crooked tax collector": ('A smug, handsome man with a neat dark beard and a velvet coat beside a grey donkey, which is loaded high with cooking pots, hams and candlesticks.', "He stands facing the donkey's tail, roped to its empty saddle by his waist and wrists, furious.", 1.2),
}
