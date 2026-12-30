# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Poppy road": "A road between wide fields of red poppies, with a palace of thin coloured glass glittering like a jewel at its end. Slender glass lamp posts along its edge.",
"Butterfly gate": "A palace gate whose two doors of blue and orange glass are shaped like the wings of a giant butterfly. Walls of pale glass, golden frames and slim glass towers.",
"Court of coloured light": "A white marble courtyard under a high roof of coloured glass panes, great patches of red, blue and gold light on its walls. Slender columns and a small glass fountain.",
"Glass apple trees": "A small palace orchard where the trees, the leaves and the red apples are all made of glass. Glass baskets and a low garden wall of green glass.",
"Rainbow staircase": ("A high hall of milky white glass, with one clear glass stair winding upwards like a ribbon, every step in a different colour. Slim glass columns.", "glowing glass globes on the columns"),
"Glassblowers' workshop": ("A dark workshop of sooty brick, with a row of round glowing furnaces. Long iron pipes, buckets of sand and shelves of coloured glass bubbles.", "the glowing furnaces"),
"Wing wardrobe": ("A narrow room of violet glass with hundreds of pairs of butterfly wings on golden hangers, in rows up to the ceiling. A rolling golden ladder and velvet stools.", "small golden wall lamps"),
"Petal bedroom": ("A round bedroom like the inside of a pink glass flower, with a bed of giant petals. A little glass dressing table and silk cushions.", "lamps like glowing dewdrops"),
"Shattered wing": "A broken part of a coloured glass palace, open to the sky. Jagged glass walls, their holes hung with white bed sheets, and splinters swept into glittering heaps.",
"Green bottle cellar": ("A low cellar with thick walls built out of green glass bottles, a faint glow shining through them. Wine racks, small barrels and brick arches.", "a faint green glow through the bottles"),
"Glass ballroom": ("A vast round ballroom of coloured glass under a dome of glass petals, crystal lamps hanging down like drops of rain. Golden pillars and curved glass balconies.", "the hanging crystal lamps"),
"Butterfly throne": ("A tall hall of deep blue glass, with a small golden throne in front of two glass wings as high as a tower, in every colour there is.", "the glowing glass wings"),
}
C = {
"Glass lady full of gold": ("A hollow glass statue of a dancing lady, filled with gold coins right up to her neck.", "Only the two feet of the glass statue stand there, in a heap of splinters without a coin.", 1.0),
"Box in a glass vase": ("A small treasure box with a golden lock at the bottom of a tall glass vase, far too big for its narrow neck.", "The glass vase has a big round hole in its side, and the box is gone.", .9),
"Woman with one glass slipper": ("A woman in a patched grey dress sitting on a big orange pumpkin, one foot in a glass slipper and the other one bare.", "She sits on the pumpkin with a big grin, in sturdy boots, and holds the glass slipper up like a trophy.", None),
"Cruel glassblower": ("A fairy with wasp wings, a grown man with a cruel smile and a leather apron. Through a long iron pipe he blows a glass bubble big enough to lock somebody up in.", "He sits inside his own big glass bubble with roped wrists, his nose pressed flat against the glass.", None),
"Lump of rainbow glass": ("A big rough lump of clear glass with a whole rainbow caught inside it.", "Only a low grey stump of glass is left, without any colour.", .75),
"Cabinet of fine glass": ("A tall wooden cabinet full of sparkling goblets, jugs and bowls of costly coloured glass with golden rims.", "The tall cabinet is empty except for one cracked jug.", 1.3),
"Man with a cursed crown": ("A palace servant, a man in a neat waistcoat, pulling with both hands at a big golden crown full of rubies stuck on his head. His ears have turned to clear glass.", "He stands there without the crown, rubbing his soft pink ears and laughing.", None),
"Bowl of strawberries and cream": ("A crystal bowl as wide as a cartwheel on a glass foot, full of strawberries and cream.", "The crystal bowl is empty, with only pink streaks of cream in it.", .7),
"Half-melted glass knight": ("A giant knight made of clear glass, shaking his sword. His legs are red-hot and soft as honey, and bend under him.", "The glass knight is only a flat, cold lump of glass, his empty helmet and his bent sword sticking out of it.", 1.6),
"Razor-winged butterflies": ("A green flower bush from which a dense swarm of blue glass butterflies whirls, their wings as sharp as razors.", "The blue glass butterflies sit still all over the bush, their wings spread flat on its leaves.", 1.2),
"Maid with swaying glasses": ("A frightened catfolk woman in a maid's dress and apron, balancing a high tower of glasses on her tray. It sways and is about to fall.", "The tower of glasses stands safely on the ground, and she wipes her forehead with a smile.", 1.4),
"Fairy with glass marbles": ("A laughing fairy man in a red coat, kneeling on the ground and rolling out heaps of coloured glass marbles.", "He sits there wiping tears of laughter from his eyes, all his marbles in a glass bowl before him.", None),
"Invisible glass wall": ("A wall of clear glass between two golden posts, so clean that only the nose prints and hand prints on it and a faint gleam can be seen.", "There is an opening as high as a person in the glass between the posts, and the broken pieces lie below it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with one glass slipper": ('A handsome man with tousled dark hair, in a patched grey shirt and breeches, sitting on a big orange pumpkin, one foot in a glass slipper and the other one bare.', 'A man with tousled dark hair, in a patched grey shirt and breeches, sits on a big orange pumpkin with a big grin, in sturdy boots, and holds a glass slipper up like a trophy.', None),
 "Cruel glassblower": ('A fairy woman with wasp wings, grown up and beautiful, with a cruel smile, a black bun and a leather apron over a work dress. Through a long iron pipe she blows a glass bubble big enough to lock somebody up in.', 'A fairy woman with wasp wings, a black bun and a leather apron over a work dress sits inside her own big glass bubble with roped wrists, her nose pressed flat against the glass.', None),
}
