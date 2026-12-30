# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Nailed-up church front": "A big old stone church with planks nailed over its doors and windows, long scratches on every one of them. A square bell tower, leaning gravestones and barrels of nails.",
"Barricaded church porch": "A deep stone porch with carved saints, half closed by a wall of gravestones and sharpened poles. Sandbags, iron chains and broken church doors.",
"Church of piled benches": ("A high stone church with all its wooden benches piled up against the doors, thin beams of light falling between the planks on its windows. Pillars, hymn books and torn curtains.", "thin beams of light between the planks"),
"Survivors' beds": ("A side aisle with rows of straw beds between thick stone pillars, and washing lines with shirts and blankets. Bundles, wooden bowls and pairs of boots.", "many little candles"),
"Kitchen in the chapel": ("A round stone chapel turned into a kitchen, with onions, pans and hams hanging from its stone angels. A big iron cooking pot, a chopping table and stacks of bowls.", "the cooking fire"),
"Survivors' weapon room": ("A narrow wood-panelled room full of homemade weapons: sharpened brass candlesticks, shields cut from doors and clubs from chair legs. A grindstone and a workbench.", "oil lanterns on the workbench"),
"Coloured light chapel": ("A narrow chapel of pale stone with coloured glass windows behind nailed planks, thin red and blue stripes of light on its walls. A stone altar and candle stands.", "red and blue light through the boarded windows"),
"Bell tower foot": ("The bottom of a square stone tower, with thick ropes hanging down and ladders going up past broken wooden landings. Fallen beams, dust and a cracked bronze bell.", "a lantern on a hook"),
"Church roof walk": "A flat walk between a steep tiled church roof and a row of weathered stone saints, with heaps of roof tiles for throwing. Stone gutters, chimneys and lookout stools.",
"Blocked crypt stairs": ("A vaulted stone landing above dark stairs that are stuffed with coffins, doors and iron fences. Ropes, chains and scratched walls.", "torches on the walls"),
"Great open crypt": ("A low, endless crypt of thick stone pillars, all its stone coffins pushed open from the inside. Cracked lids, cobwebs and old bones.", "candle stumps on the coffins"),
"Altar of last candles": ("A golden altar at the top of wide marble steps, with hundreds of burning candles and a ring of sharpened wooden benches around it. Tall pillars and white cloths.", "hundreds of burning candles"),
}
C = {
"Nailed-up offering box": ("A wooden offering box on a thick post, gold coins shining in its slot, its lid nailed shut with far too many nails.", "The lid of the box stands open and the box is empty. Nails lie all around the post.", 1.2),
"Brass eagle with box": ("A brass reading stand in the shape of an eagle with spread wings, a small locked box held tight in its claws.", "The brass eagle stands there with open, empty claws.", 1.4),
"Priestess who lost faith": ("A strong woman in a torn white priest's robe, slumped on a wooden bench in despair. Her golden sun pendant lies on the ground.", "She sits up straight with a smile, the pendant around her neck and golden light shining from her hands.", None),
"Traitor with a crowbar": ("A grinning woman in a corpse-caller's black robe, prying planks off a small wooden barricade with a crowbar. Grey zombie hands already reach through the gaps.", "She sits slumped before the mended barricade, her hands roped in her lap and a black hood over her head.", 1.4),
"Giant altar candle": ("A giant burning candle of clear golden wax, glowing from inside like amber and glittering with gold dust.", "Only a low golden stump with a black wick is left.", 2.0),
"Survivors' bean sacks": ("Six fat linen sacks of dried beans and peas on a low wooden stand, one of them open.", "The wooden stand is empty except for a handful of beans.", .9),
"Zombie bishop": ("A vain old zombie bishop in rotten golden robes on a carved chair, showing off a huge golden staff that glitters with jewels as big as eggs.", "He sits on his chair just as proudly, holding a broom in place of the golden staff.", 1.7),
"Soup in the font": ("A stone church font full of steaming vegetable soup, a ladle in it and clean wooden bowls around its foot.", "The stone font is scraped empty, with used bowls around its foot.", 1.1),
"Holy bell": ("A bronze bell in a low wooden frame, golden light streaming from it. Two zombies cower before it with their hands over their ears.", "The bell hangs still. The two zombies lie flat before it with closed eyes and folded hands.", 1.3),
"Swinging bench of nails": ("A heavy church bench spiked with long nails, sweeping wildly to and fro on ropes from a high wooden frame.", "The bench lies on the ground under its wooden frame, and the ropes hang loose.", 2.0),
"Zombie organist": ("A zombie in a black tailcoat, playing a small pipe organ with both hands and great passion. Beside him two dead men sit up in open coffins.", "He sits at the organ with closed eyes and his hands in his lap. Both coffins are shut.", 1.6),
"Frying pan trap": ("A springy wooden pole on a thick block, held by strings, whipping round with a heavy iron frying pan tied to its end.", "The pole stands up straight and still on its block, and the frying pan lies on the ground.", 1.5),
"Nailed-up church door": ("A heavy oak church door in its stone frame, closed with a dozen thick planks nailed across it.", "The church door stands wide open in its stone frame, the broken planks on the ground.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Priestess who lost faith": ("A strong, broad-shouldered man with a short dark beard, in a torn white priest's robe, slumped on a wooden bench in despair. His golden sun pendant lies on the ground.", "A strong, broad-shouldered man with a short dark beard, in a torn white priest's robe, sits up straight on a wooden bench with a smile, his golden sun pendant around his neck and golden light shining from his hands.", None),
 "Traitor with a crowbar": ("A grinning, lean man with slicked-back black hair, in a corpse-caller's black robe, prying planks off a small wooden barricade with a crowbar. Grey zombie hands already reach through the gaps.", 'A lean man in a black robe sits slumped before the mended barricade, his hands roped in his lap and a black hood over his head.', 1.4),
}
