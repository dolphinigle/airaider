# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of horn lamps": ("A road of black rock between two rows of giant curved horns, a red lamp hanging from the tip of each. Black boulders and thorny black bushes. A burning red sky.", "the red lamps and the burning sky", "burning red sky"),
"Red tent street": ("A crooked street of red tents with golden tips, smoking lamps and jingling chains hanging over every entrance. Carpets, brass jugs and striped awnings. A burning red sky.", "smoking lamps and the burning sky", "burning red sky"),
"Strange money square": ("A small square where the money changers' tables are heaped with teeth, glass eyes, black pearls and gold. Brass scales, iron chests and velvet bags. A burning red sky.", "the burning sky", "burning red sky"),
"Demon food lane": ("A smoky lane of food stalls with lizards on sticks, purple soups and black pots as big as bathtubs. Glowing grills, strings of peppers and ragged red awnings. A burning red sky.", "glowing grills and the burning sky", "burning red sky"),
"Shop of bottles": ("A high red tent full of wooden shelves with glowing bottles, each with a little face, cloud or flame inside. Thick carpets, ladders and a brass counter.", "the glowing bottles"),
"Demon tailor's tent": ("A striped tent full of strange clothes: coats with four sleeves, trousers for tails, hats with holes for horns. Rolls of bright cloth and wooden dummies with wings.", "red paper lanterns"),
"Lava fountain": ("A round market square with a black stone fountain of glowing lava, falling from bowl to bowl. Black iron benches and red tents. A burning red sky.", "the glowing lava and the burning sky", "burning red sky"),
"Fire horse stables": ("A long open stable of black iron, with burning hay in its troughs and scorch marks on every post. Iron harness, glowing horseshoes and heaps of ash. A burning red sky.", "the burning hay and the burning sky", "burning red sky"),
"Contract writers' tent": ("A long dark tent with desks of black bone, burning feather pens and rolls of red paper up to its roof. Ink pots, wax seals and iron stools.", "the burning feather pens"),
"Terrace of golden cages": ("A terrace of polished black marble with golden cages big enough for people, a velvet cushion inside each. Carved railings, golden chains and black pillars. A burning red sky.", "the burning sky", "burning red sky"),
"Great auction tent": ("The inside of a red tent as big as a circus, with rings of seats, some tiny and some as big as houses. A black stage, golden ropes and iron cages.", "big bowls of red fire"),
"Silk palace above lava": ("A palace of black silk and golden poles, standing on a rock high above a burning sea of lava. Billowing curtains, golden tips and long silk flags. A burning red sky.", "the glowing lava and the burning sky", "burning red sky"),
}
C = {
"Demon's contract": ("A frightened orc woman at a small table, stretching one hand out for help. A long, glowing red paper contract winds itself around her other arm like a snake.", "She sits there laughing, the two halves of the torn, dull paper on the table before her.", None),
"Warlock with a list": ("A grinning warlock in a purple robe behind a small wooden stand, a long, trailing paper list in one hand, iron shackles in the other.", "He stands wrapped in his own paper list from his feet to his chin, his hands bound, with a very sour face.", None),
"Purse on four legs": ("A fat living leather purse on four short legs, as big as a sheep, gold coins spilling out of its wide, grinning mouth.", "The purse lies flat on its belly, empty and sleepy, its tongue hanging out.", .65),
"Three little boxes": ("A shining locked treasure box on a small black table, between two ugly little boxes that snarl with sharp teeth.", "Only the two boxes with teeth are left on the black table, an empty place between them.", .9),
"Roll of star cloth": ("A thick roll of black cloth on a wooden stand, real stars glittering in it.", "The wooden stand is bare, with one tiny star left on it.", 1.1),
"Stall of fire peppers": ("A small wooden stall with three baskets of red peppers that glow like hot coals.", "The three baskets on the stall are empty, with black scorch marks inside.", 1.3),
"Stolen halo": ("An angel's shining golden halo, floating above a black velvet cushion on a stand, tied down with a thin string.", "The black velvet cushion on its stand is empty, a cut string on it.", 1.3),
"Ice cream cart": ("A little white cart with a striped awning and three open tubs of coloured ice cream, already half melted and dripping.", "The three tubs in the little cart are scraped empty, a wooden spoon in one of them.", 1.5),
"Imp in a bottle": ("An angry little red imp with horns in a giant corked glass bottle, punching a straw doll to pieces with its fists. The doll is dressed as a slaver and holds a whip.", "The bottle is open. The imp sits on top of it, grinning, both fists raised.", 1.1),
"Crate of fire frogs": ("An open wooden crate of fat red frogs, all belching together, their flames shooting out in one long row.", "The red frogs sit in the crate with closed mouths and closed eyes, without a flame.", .7),
"Crier with three mouths": ("A fat red demon with horns and three big mouths in his face, all wide open, his chest swollen with breath for a shout.", "The red demon stands there with all three mouths shut tight and fat cheeks, and nods.", None),
"Living whip": ("A long black leather whip on an iron stand, alive like a snake, lashing out with its hissing tip.", "The whip hangs down from its iron stand, limp and dead.", 1.4, "figure"),
"Soul toll collector": ("A red-skinned demon woman with horns before a high, shut, red iron gate, holding out an empty glass jar.", "The red iron gate stands wide open, and the demon woman smiles at a small light in her jar.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Demon's contract": ('A frightened orc man with a black topknot at a small table, stretching one hand out for help. A long, glowing red paper contract winds itself around his other arm like a snake.', 'An orc man with a black topknot sits at a small table, laughing, the two halves of the torn, dull paper on the table before him.', None),
 "Warlock with a list": ('A grinning, beautiful witch with long black hair, in a purple robe behind a small wooden stand, a long, trailing paper list in one hand, iron shackles in the other.', 'A beautiful witch, a woman with long black hair, in a purple robe, stands wrapped in her own paper list from her feet to her chin, her hands bound, with a very sour face.', None),
}
