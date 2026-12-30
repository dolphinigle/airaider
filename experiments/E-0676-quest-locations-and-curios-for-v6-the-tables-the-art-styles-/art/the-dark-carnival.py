# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red lamp archway": "An iron archway with hundreds of little red lamps between two dead trees, the tips of black and red tents behind it. A ticket booth, curly iron gates and paper flags.",
"Black circus wagons": "A half circle of black wooden wagons with golden wheels and crooked chimneys, under dead oaks hung with striped washing. Wooden steps, buckets and a campfire.",
"Fairground": "A wide open place between crooked striped game stalls, a great wheel of swinging seats behind them. Striped poles, nut barrows and a wooden swing boat.",
"Lane of prize stalls": "A narrow lane of wooden stalls hung to the top with stuffed devils, tin trumpets and red paper lamps. Striped awnings, throwing balls and towers of tin cans.",
"Slow carousel": "A big old carousel with black horses, bats and snakes to ride on, under a red roof like a giant umbrella. Golden poles, carved devils and little lamps.",
"Wax museum": ("A long dim hall with wax kings, brides and robbers in red niches, a burning candle on each of their heads. Velvet ropes, melted wax and black curtains.", "the candles on the wax heads"),
"Circus stable tent": ("A long striped canvas tent with heaps of straw, water tubs and big painted hoops for the circus animals. Feathered harness, wooden pens and drums.", "red lanterns on the tent poles"),
"Tunnel of horrors": "The front of a painted wooden castle, little carts on rails before it and a giant wooden hand reaching over its dark entrance. Plywood ghosts, bats and red lamps.",
"Inside a circus wagon": ("The inside of a long narrow wooden wagon, with folding beds, bright costumes on hooks and a mirror ringed with little lamps. Hat boxes, juggling clubs and a tiny stove.", "the little lamps around the mirror"),
"Rope walkers' clearing": "A forest clearing where ropes and ladders run from one dead tree to the next, with little wooden platforms high up in the branches. Balancing poles, nets and red flags.",
"Great circus tent": ("An enormous round circus tent, striped black and red, with a high swing and a giant golden devil's mouth for the performers' entrance. Wooden benches, ropes and drums.", "a ring of red lamps"),
"Giant carnival organ": "A carnival organ as big as a house, with golden pipes, a row of wooden devil musicians and a glowing red mouth in its middle. Painted scrolls, drums and little bells.",
}
C = {
"Scary clown": ("A clown with a white face and far too many pointed teeth, pulling one clown with an axe after another out of a small box.", "He sits on the closed box, all alone, and smiles shyly with his mouth shut.", None),
"Acrobat on chairs": ("A catfolk woman in an acrobat's silver suit, sitting on top of three stacked chairs, clinging to them and not daring to look down.", "She stands beside the three stacked chairs with both arms thrown up and a beaming smile.", 2.2),
"Carnival swindler": ("A grinning man in a straw hat, stuffing stolen purses into his jacket, beside a painted board of a ballerina in a pink skirt with a hole for the face.", "His sour face is stuck in the hole above the painted ballerina's body, his wrists roped to the edges of the board.", 1.2),
"Fortune-telling machine": ("A red wooden cabinet with a carved devil behind glass, gold coins heaped up to his chest and a coin slot below.", "The wooden devil stares out of the red cabinet with an open mouth, not one coin left around him.", 1.7),
"Carousel horse with a box": ("A black wooden carousel horse come alive on its golden pole, stamping and snorting, a small locked box strapped to its saddle.", "The black wooden horse stands stiff and still on its golden pole, and its saddle is empty.", 1.8),
"Glowing amber block": ("A big block of deep red amber on a low wooden stand, clear as wine and glowing from the inside like a lamp.", "The low wooden stand is bare, with a few glowing red crumbs on it.", 1.1),
"Toffee apple cart": ("A little red cart heaped with shining red toffee apples on sticks, a small white skull painted on just three of them.", "Only three toffee apples with little white skulls are left on the red cart.", 1.1),
"Pig with a golden crown": ("A pink circus pig in a white frilled collar, sitting on a painted stand with a crown of real gold on its head.", "The pig sits on its painted stand and grins, its head bare, and the crown is gone.", 1.2),
"Acrobats' safety net": ("A wide rope net on four short wooden posts, like a giant hammock, with a heap of soft blankets in it.", "The rope net sags low between its posts, the crumpled blankets hanging over its edge.", .9),
"Boxing hare": ("A circus hare as tall as a person, in red boxing gloves and on a chain, a horned red devil guard knocked flat before it.", "The hare stands free with one foot on the flat devil guard, both gloves raised like a champion.", 1.2),
"Clowns with giant hammers": ("Three clowns with painted grins and ruffled collars, charging and swinging giant wooden hammers.", "The three clowns bow in a row, their giant hammers on the ground behind them.", None),
"Circus ostrich": ("An ostrich with a tall red feather on its head and a spangled harness, kicking out hard with one long leg.", "The ostrich stands calmly on both legs with a striped sock over its head.", 1.4),
"Circus strongman": ("A huge man with a curled moustache in a leopard skin, holding a long iron barbell like a barrier between two striped posts.", "He proudly holds the iron barbell high above his head, and the way between the two striped posts is free.", 1.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Acrobat on chairs": ("A catfolk man, lean and athletic, in an acrobat's silver suit, sitting on top of three stacked chairs, clinging to them and not daring to look down.", "A catfolk man, lean and athletic, in an acrobat's silver suit, stands beside three stacked chairs with both arms thrown up and a beaming smile.", 2.2),
 "Carnival swindler": ('A grinning human woman with auburn curls and a straw hat, stuffing stolen purses into her jacket, beside a painted board of a fat strongman in a striped suit with a hole for the face.', "A human woman with auburn curls, her sour face stuck in the hole above a painted fat strongman's body in a striped suit, her wrists roped to the edges of the board.", 1.2),
}
