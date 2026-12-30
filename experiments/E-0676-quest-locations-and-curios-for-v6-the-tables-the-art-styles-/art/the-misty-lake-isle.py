# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Black jetty": "A long jetty of black wood running out into a pale, misty lake, with a lantern on every post. Coiled ropes and an iron ferry bell.",
"Reed shore": "A pale lake beach with reeds as high as a person, old wooden rowing boats lying upside down before them. Broken oars and thin mist over the water.",
"Boathouse": "A long wooden boathouse on a misty lake, with an elegant black boat, shaped like a coffin, lying in the water. Oars on the walls, ropes and hanging lanterns.",
"Willow shore": "A row of huge old willows whose branches hang into a misty lake like green curtains. Thick mossy roots and pale water lilies.",
"Sunken chapel": "A little chapel of pale stone standing in a misty lake up to its windows, water lilies around its door. A crooked little bell tower and reeds.",
"Hedge maze": "High dark hedges cut as straight as walls, with narrow openings on all sides and pale mist between them. Stone urns and a mossy statue of a swan.",
"Swan garden": "A wide garden with dark green bushes cut into the shape of swans, around a white marble fountain of three swans. White benches and thin mist.",
"Pale manor front": "The front of a pale stone manor with white columns, a long balcony and tall dark windows with drawn curtains. Withered climbing roses and two stone swans.",
"Night flower house": ("A high glasshouse of black iron with its panes painted black, full of pale white flowers, wide open and faintly glowing. Dark leaves and iron plant tables.", "the pale glow of the flowers"),
"Parlour of turned mirrors": ("A silent grey parlour with a dozen tall golden mirrors, every one of them turned to face the wall. Grey silk sofas and dusty little tables.", "a few grey candles"),
"Black wedding hall": ("A long white hall made ready for a wedding, with black roses, black ribbons and rows of white chairs. A high wedding cake stands at its end.", "tall white candles"),
"Crypt under the lake": ("A round marble crypt with a glass dome under the green water of a lake, a great white coffin below it. Marble swans and thin pillars.", "white candles around the coffin"),
}
C = {
"Boat full of mud": ("An old wooden rowing boat filled to the edge with dried mud, gold coins shining in it.", "The old boat is empty, with only a little wet mud on its floor.", .5),
"Box in a net": ("A big fishing net hanging on a wooden drying frame, a small locked box tangled up in it.", "The net hangs on its frame with a big hole in it, and the box is gone.", 1.2),
"Runaway bride": ("A dragonkin woman in a white wedding dress and muddy boots, sitting on her travel trunk and looking nervously over her shoulder.", "She sits on the trunk with a big grin, her veil thrown off and her sleeves rolled up.", None),
"Ferryman with long oar": ("A wolfkin man in a black ferryman's coat, an iron collar on his neck, sitting on a coil of rope and painting a white skull on his long oar.", "He sits on the coil of rope and growls, the oar across his shoulders and both wrists tied to it.", None),
"Giant silver pike": ("A pike as long as a boat, with skin that shines like silver, lying across two wooden trestles.", "Only the long white bones of the pike lie across the two trestles.", .8),
"Bundles of roof reeds": ("Thick bundles of dry golden reeds, tied with cord, leaning around a wooden post like a small tent.", "The wooden post stands alone, with a few broken reeds at its foot.", 1.2),
"Swan with a necklace": ("A proud white swan sitting on a nest of reeds, a lady's diamond necklace around its long neck.", "The swan sits on its nest with a bare neck and its eyes half closed.", .75),
"Armchair by a stove": ("A soft red armchair beside a little iron stove with a steaming kettle on it.", "The stove has gone out, the kettle is empty, and the cushion of the red armchair is flat.", .8),
"Vampire in a boat": ("A pale vampire guard with fangs, fast asleep in a black boat shaped like a coffin. The boat stands on a steep wooden slipway, held by one thin rope to a post.", "The slipway is empty, with only the loose rope hanging down from its post.", 1.2),
"Swarm of bats": ("A hollow dead tree, a dense swarm of black bats with sharp little teeth pouring out of it.", "The dead tree stands bare, without a single bat.", 1.8, "figure"),
"Wailing ghost": ("The pale, see-through ghost of a woman in a dripping wet gown, wailing loudly and ringing a big ferry bell on a post with both hands.", "The bell hangs still, and the ghost woman stands beside it with a small smile, drying her eyes with a handkerchief.", 1.4),
"Grabbing willow": ("A crooked willow with an angry face in its bark, whipping its long branches out like arms.", "The willow stands still with a grumpy face, its long branches cut short.", 1.9),
"Wall of fog": ("A wall of thick white fog between two tall stone swans, pale hands reaching out of it.", "The two stone swans stand alone, and the air between them is clear.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Runaway bride": ('A dragonkin man, broad-shouldered, in a white wedding suit with a bow tie and muddy boots, sitting on his travel trunk and looking nervously over his shoulder.', 'A dragonkin man in a white wedding suit and muddy boots sits on his travel trunk with a big grin, his bow tie thrown off and his sleeves rolled up.', None),
 "Ferryman with long oar": ("A wolfkin woman, beautiful and athletic, in a black ferrywoman's coat, an iron collar on her neck, sitting on a coil of rope and painting a white skull on her long oar.", "A wolfkin woman, athletic, in a black ferrywoman's coat, an iron collar on her neck, sits on a coil of rope and growls, her long oar across her shoulders and both wrists tied to it.", None),
}
