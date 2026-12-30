# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Snowed-in coach yard": "A wide inn yard where only the roofs and brass lamps of the parked coaches look out of the deep snow. Log stables, icicles and a buried well.",
"Buried inn front": "A big wooden inn, buried in snow up to its windows, its front door broken in and one lantern still burning. Carved balconies, painted shutters and snowy mountains.",
"Inn reception": ("A small wood-panelled entrance hall with a wall of brass room keys, a row of coat hooks and snow blown up the stairs. A counter, suitcases and antlers.", "a brass lamp on the counter"),
"Barricaded taproom": ("A log tavern with a long bar and antlers on every beam, its tables and beer barrels piled up before the broken door. Beer mugs, benches and snow in the cracks.", "lanterns on the antlers"),
"Cold inn kitchen": ("A kitchen with a huge cold iron stove, rows of copper pans and a snowdrift coming in through the window. Frozen hams, icicles and a chopping table.", "a lantern on the chopping table"),
"Ski room": ("A narrow plank room with hundreds of wooden skis, snowshoes and small sledges along its walls. Woollen scarves, poles and tins of wax.", "one lantern on a nail"),
"Guests' corridor": ("A long wood-panelled corridor of bedroom doors, all broken open from the inside, a pair of boots beside each one. Splintered wood, antlers and a dropped breakfast tray.", "small wall lamps between the doors"),
"Snowy attic": "A long attic with rows of narrow wooden beds under a steep roof, and a high heap of snow below a great hole in it. Icicles, frozen washing and old trunks.",
"Tunnel in the snow": ("A round tunnel dug through deep snow, its walls glowing softly blue. Shovels, wooden props and a broken ski.", "little lanterns in niches"),
"Inn stable": ("A timber stable with empty horse stalls, two painted sleighs and rows of brass harness bells on the wall. Straw, blankets and buckets of ice.", "a lantern on a post"),
"Frozen wedding hall": ("A wooden dance hall hung with frozen garlands, its long tables and tall wedding cake covered in frost. Icy glasses, a small stage and white ribbons.", "icy chandeliers with a few candles"),
"Cellar of empty ice": ("A vast stone ice cellar with rows of tall ice blocks, each with an empty hollow in the shape of a person. Iron tongs, chains and frost.", "cold blue lanterns"),
}
C = {
"Frozen cash box": ("An iron cash box standing open on a wooden stool, its gold coins frozen into one thick block of clear ice.", "The cash box stands open and empty, and water drips from the stool.", .9),
"Zombie bellboy": ("A polite zombie man in a hotel porter's red jacket and round cap, holding out a small locked box. His other hand is open for a tip.", "He bows politely, and the box is gone from his hand.", None),
"Last living guest": ("A wolfkin woman in a bathrobe and fur boots behind a barricade of mattresses, waving a white towel with a hopeful face.", "The mattresses are pushed aside, and she stands there laughing with a packed travel bag.", 1.1),
"Greedy innkeeper": ("A smug woman under a thick quilt in an armchair by a small iron stove, a heap of fat purses in her lap.", "She sits scowling in the armchair, rolled up in her quilt with rope, her tied hands sticking out at the top.", 1.3),
"Stuffed yeti": ("A huge stuffed yeti with raised arms on a wooden stand, its long silver fur glowing softly blue and glittering like fresh snow.", "Only a bare figure of straw and wire is left on the stand, its arms still raised.", 2.0),
"Schnapps cabinet": ("A tall wooden cabinet with open glass doors, full of bottles of schnapps in every colour.", "The cabinet is empty except for one broken bottle.", 1.6),
"Zombie bride": ("A zombie bride in a torn white dress and veil, sitting on a chair. On her outstretched hand sparkles a diamond ring as big as a walnut.", "She sits on her chair with a happy smile, and the ring is gone from her finger.", None),
"Campfire of chair legs": ("A crackling campfire of broken chair legs in a ring of stones, a pile of thick woollen blankets beside it.", "Only ashes and one burnt chair leg are left in the ring of stones, beside the rumpled blankets.", .7),
"Snowman with a broom": ("A big living snowman with a carrot nose, whacking a zombie over the head with his broom. A second zombie already lies flat.", "The snowman stands on two flat zombies, his broom over his shoulder, and grins with all his coal teeth.", 1.5),
"Zombies on skis": ("Three zombies on wooden skis, hopelessly tangled up and hitting out wildly in all directions with their long ski poles.", "The three zombies lie in one big knot, their skis pointing up and their poles broken.", 1.2),
"Zombie receptionist": ("A zombie in a neat black suit behind a small wooden desk with a thick guest book, his hand raised above a brass bell.", "He bows behind the desk and holds out a room key, his hand far away from the bell.", None),
"Angry roast goose": ("A burnt brown roast goose, back from the dead, standing on a small table with glowing eyes. It lunges far out with its long neck and snapping beak.", "The goose lies on the table, tied up with string, an onion in its beak.", 1.4),
"Breakfast queue": ("Six zombies in nightshirts and nightcaps, standing shoulder to shoulder in one tight row, each holding out an empty plate.", "The zombies stand in two neat queues, with a wide free gap between them.", 1.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last living guest": ('A wolfkin man, strong and in his prime, in a tied bathrobe and fur boots behind a barricade of mattresses, waving a white towel with a hopeful face.', 'Mattresses are pushed aside, and a wolfkin man, strong and in his prime, stands there in a tied bathrobe and fur boots, laughing, with a packed travel bag.', 1.1),
 "Greedy innkeeper": ('A smug, handsome man with a curled auburn moustache, under a thick quilt in an armchair by a small iron stove, a heap of fat purses in his lap.', 'A handsome man with a curled auburn moustache sits scowling in an armchair, rolled up in his quilt with rope, his tied hands sticking out at the top.', 1.3),
}
