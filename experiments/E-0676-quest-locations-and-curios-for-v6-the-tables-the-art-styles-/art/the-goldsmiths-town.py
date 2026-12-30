# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Golden key gate": "The stone gate of a rich hill town, a golden key as long as a cart hanging over its arch and smoking chimneys behind it. Red banners, iron lanterns and tiled roofs.",
"Street of glowing doors": "A steep narrow street of brick houses, a small furnace glowing behind every half-open door, under a forest of crooked chimneys. Iron lanterns, steps and coal buckets.",
"Lockmaker's smithy": "A brick smithy open to the street, with a big glowing forge and half-finished iron strongboxes stacked up to the roof. Giant keys on hooks, an anvil and files.",
"Red glass workshop": ("A round brick workshop around a furnace shaped like a beehive, with bowls and bottles of ruby-red glass on every shelf. Blowpipes, tongs and water buckets.", "the glowing furnace"),
"Jeweller's shop": ("A small elegant shop with black velvet walls, tall mirrors and glass cases full of rings and chains. Velvet stools, golden trim and jewelled crowns.", "small crystal lamps"),
"Engravers' arcade": "A covered stone walk along a street, with a workbench under every arch and golden plates with fine dragon pictures hanging above them. Little hammers, stools and lanterns.",
"Gem cutters' attic": ("A long wooden attic with a row of cutting wheels under slanted windows, and glass balls that throw rainbow spots on the walls. Trays of gems and high stools.", "bright lamps behind the glass balls"),
"Coal yard": "A back courtyard with hills of coal between high brick walls, and iron coal chutes leading down into the cellars. Handcarts, coal sacks and a wooden crane.",
"Dragon fountain market": "A town market square with a golden dragon fountain, and rows of stalls with red and gold awnings. Trays of jewels, golden pots and tall narrow houses.",
"Goldsmiths' tavern": ("A warm oak-panelled tavern with golden mugs hanging in rows over the bar, each locked to its hook with a tiny lock. Beer barrels, round tables and a stone hearth.", "the fire in the hearth"),
"Goldsmiths' guild hall": ("A high hall with carved golden beams, coloured banners and a round table with a giant golden ring laid into it. High-backed chairs and cases of golden cups.", "a great golden ring of candles"),
"Great melting house": ("A huge dark stone hall with a ring of roaring furnaces, melted gold running through stone channels like little rivers. Giant ladles on chains, moulds and bellows.", "the furnaces and the melted gold"),
}
C = {
"Honest appraiser": ("A dragonkin woman in a torn gilded coat, sitting on her trunk with a stiff, sad face, her small golden scales in her lap.", "She stands beside her trunk in her mended coat with an eyeglass in one eye, almost smiling.", None),
"Forger": ("An elf man in a fine waistcoat, sitting on the bench of open wooden stocks and painting grey lead coins with gold paint.", "He sits with his ankles and wrists locked in the stocks and golden paint on the tip of his nose, looking offended.", None),
"Barrel of gold sweepings": ("A wooden barrel full of grey dust, thousands of tiny specks of gold glittering in it, a small broom leaning on its side.", "The wooden barrel is full of dull grey dust without a single glitter.", .9),
"Sleeping courier": ("A wolfkin woman in a red courier's coat, asleep on a wooden bench with a small locked box chained to her wrist.", "She sleeps on with her mouth open, an empty chain dangling from her wrist.", None),
"Gem cutter's wheel": ("A gem cutter's wooden bench with a round grinding wheel, and a wide tray under it full of sparkling diamond dust.", "The grinding wheel on the bench stands still, and the wide tray is wiped clean.", 1.1),
"Door knocker seller": ("A catfolk woman beside a barrow full of shiny brass door knockers, shaped like dragons, lions and grumpy old men, holding one up for sale.", "She sits beside her empty barrow and happily shakes a small purse at her ear.", None),
"Ruby necklace": ("A black velvet bust on a small round table, a splendid ruby necklace sewn onto it with a hundred tiny stitches.", "The black velvet bust is bare, with a hundred short ends of thread around its neck.", 1.4),
"Rack of honey cakes": ("A baker's tall wooden rack full of round golden honey cakes, each stamped with a dragon like a big coin.", "The shelves of the wooden rack are empty except for crumbs.", 1.6),
"Chained guard drake": ("A lean red drake as big as a pony, chained to an iron post, tearing a guard's red cloak and boots to shreds.", "The drake sits beside the iron post without its chain, wide awake and eager, red shreds of cloak at its feet.", 1.3),
"Pounding hammer mill": ("Three iron hammers as big as barrels in a tall wooden frame, pounding down one after another, sparks flying.", "The three big iron hammers hang still, high up in their wooden frame.", 2.0),
"Golden rooster": ("A golden mechanical rooster on a post, its wings spread and its beak wide open to crow the alarm.", "The golden rooster stands on its post with folded wings and a shut beak.", 1.6),
"Angry glassblower": ("A furious bare-chested orc man in a leather apron, swinging a glowing ball of glass on a long pipe.", "He sits on an upturned bucket, breathing calmly, the long pipe across his knees and the glass on it cold.", None),
"Golden dragon on cart": ("A huge golden dragon statue on a wooden cart with a broken wheel, tilted and stuck fast.", "The cart with the golden dragon stands level on four good wheels, turned lengthwise, with plenty of room beside it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Honest appraiser": ('A stocky, broad-shouldered dragonkin man in a torn gilded coat over a plain white shirt, sitting on his trunk with a stiff, sad face, his small golden scales in his lap.', 'A stocky, broad-shouldered dragonkin man in a neatly mended gilded coat over a plain white shirt stands beside his trunk with an eyeglass in one eye, almost smiling.', None),
 "Forger": ('An elf woman with pinned-up auburn hair, in a fine waistcoat, blouse and long skirt, sitting on the bench of open wooden stocks and painting grey lead coins with gold paint.', 'An elf woman with pinned-up auburn hair, in a fine waistcoat, blouse and long skirt, sits with her ankles and wrists locked in wooden stocks and golden paint on the tip of her nose, looking offended.', None),
}
