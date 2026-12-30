# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Stag gate": "Two tall white stone gateposts with a bronze stag on each, before a tall green beech forest. Iron gate wings standing open, and clipped hedges.",
"Royal riding path": "A broad path running dead straight between two rows of giant beeches with smooth grey trunks, until it is lost in green light. White stone markers with little crowns.",
"Chestnut grove": "Fat old chestnut trees with cracked bark, their low branches propped up on blue painted posts. Heaps of prickly green chestnuts, wicker baskets and wooden rakes.",
"Forest brook": "A clear brook running over round stones between ferns and mossy beech roots, with a small humpbacked bridge of white stone.",
"Deer meadow": "A wide meadow full of flowers at the edge of a green forest. Wooden hay racks with little shingle roofs, and white salt stones on posts.",
"Falcon house": "A long wooden gallery, open at its front, with rows of empty perches. Leather gloves, little brass bells and feathered hoods on hooks.",
"Boar pens": "A double row of strong log pens with muddy doors, a painted coat of arms with a boar over each. Feeding troughs, straw and heaps of acorns.",
"Royal picnic glade": "A forest clearing with a blue silk pavilion and a very long table laid with white linen, silver dishes and candlesticks. Velvet cushions and hampers of fruit.",
"King's oak": "An oak as wide as a house, with a wooden stair winding around its trunk up to a platform with blue flags. Huge gnarled roots and brass lanterns on the branches.",
"Lodge kitchen": ("A big timbered kitchen with a brick hearth, rows of copper pans and a table as thick as a tree trunk. Strings of sausages, bread loaves and bunches of herbs.", "the fire in the brick hearth"),
"Golden stag lawn": "A round lawn among dark old trees, with a golden statue of a leaping stag as high as a house. White marble benches and low clipped hedges.",
"King's hunting hall": ("A high timbered hall with tall windows, green banners and walls covered in boar spears. The King's carved oak chair, draped with furs, and a huge fireplace.", "daylight through the tall windows"),
}
C = {
"Baron in a log": ("A rich baron in velvet, stuck at his belly in the end of a hollow log, kicking and red-faced. Gold coins pour out of the fat purse in his hand.", "He sits on the hollow log in his torn velvet, red-faced and relieved. Purse and coins are gone.", .8),
"Box in the stocks": ("Wooden foot stocks, and clamped in them by its handle a small iron treasure box with a golden lock.", "The boards of the wooden stocks stand open, and the box is gone.", .7),
"Huntress who never shoots": ("A wolfkin woman in a green hunter's coat, sitting on her packed bag, her bow beside her. She has one arm around a big stag and waves cheerfully.", "She stands laughing with her bow and bag on her back, and gives the stag a pat.", 1.2),
"Poacher": ("A sly catfolk man in a ragged green hood, sitting against a tree stump and plucking a pheasant. Bow and snares lie beside him.", "He sits against the stump with feathers all over him and a sour face, both arms roped backwards around it.", None),
"Horn in a stump": ("The splintered stump of an oak with a beast's huge black horn stuck right through it, glittering with veins of gold.", "The oak stump is split down the middle, and the horn is gone.", 1.0),
"Hanging hams": ("A sturdy wooden frame hung with two rows of fat smoked hams, each with a little red wax seal.", "The wooden frame is bare, with only its iron hooks left.", 1.5),
"Stone huntress": ("A white marble huntress on a low base, holding a real silver bow set with green emeralds.", "She stands on her base with empty marble hands.", 1.9),
"Giant hunting pie": ("A steaming round pie as wide as a cart wheel on a low wooden table, with a stag of golden crust on top.", "The big dish on the table is empty, with only crumbs and one crust antler left in it.", .9),
"Bear on a royal chain": ("A huge brown bear in a heavy iron collar with a golden crown on it, sitting on a flattened knight's helmet. It holds out its chained paw with pleading eyes.", "The bear stands free and proud, one paw on the flat helmet. Its collar and chain lie broken behind it.", 1.5),
"Angry squirrels": ("A small, bare, leaning tree full of holes and angry red squirrels. They hurl a dense hail of prickly chestnuts down from its branches.", "The leaning tree is quiet, a few red tails sticking out of its holes. Chestnuts lie on the ground.", 2.2),
"Lady with hunting dogs": ("An elegant lady in green velvet on a folding chair, untying the leashes of three huge hunting dogs. They already pull forward with bared teeth.", "She eats a piece of cake with a gracious smile, the three dogs lying quietly, tied to her folding chair.", None),
"Lord playing ball": ("An elegant lord in blue silk and white stockings with a mean smile, whacking heavy wooden balls low and hard with a long mallet.", "He leans on his mallet with a sour face, the wooden balls in a neat row at his feet.", None),
"Antler gate": ("A high gate between two stone posts, made of hundreds of antlers locked tightly into one another.", "Both antler wings of the gate stand wide open between the stone posts.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Huntress who never shoots": ("A wolfkin man, strong and broad-shouldered, in a green hunter's coat, sitting on his packed bag, his bow beside him. He has one arm around a big stag and waves cheerfully.", 'He stands laughing with his bow and bag on his back, and gives the stag a pat.', 1.2),
 "Poacher": ('A sly catfolk woman in a ragged green hood, leather bodice and patched trousers, sitting against a tree stump and plucking a pheasant. Bow and snares lie beside her.', 'She sits against the stump with feathers all over her and a sour face, both arms roped backwards around it.', None),
}
