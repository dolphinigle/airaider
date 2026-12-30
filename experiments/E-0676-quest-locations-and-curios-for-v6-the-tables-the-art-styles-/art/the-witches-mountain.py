# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Goat skull path": "A steep path winding up a bare black mountain, with goat skulls on tall posts and a red lantern in each of them. Thorn bushes, sharp rocks and tattered ribbons.",
"Pumpkin lantern stairs": "A long stair cut in bare black rock, hundreds of grinning pumpkin lanterns on its steps. Crooked dead trees, thistles and dripping wax.",
"Witch's hut": "A crooked black wooden hut clinging to a rock, with a roof like a pointed hat and red, green and purple smoke from three chimneys. A crooked stair, herbs and a black kettle.",
"Witches' dressing hut": ("A low round wooden room with pointed hats all over its walls, striped stockings on a line and a pot-bellied stove. A dressing table, buckled shoes and little jars.", "the fire in the pot-bellied stove"),
"Broom makers' cave": ("A long low cave with heaps of twigs and carved sticks, workbenches, and hundreds of finished brooms leaning along its walls. Rolls of twine, knives and glue pots.", "pumpkin lanterns on the workbenches"),
"Cauldron cave": ("A round sooty cave with seven big black cauldrons over green fires, their steam gathering in a thick cloud under the roof. Shelves of jars, ladles and dried toadstools.", "the green fires"),
"Red crack": "A deep crack in a black mountain with a red glow and hot steam rising from it, and a thin arch of rock across it. Jagged cliffs and burnt thorn trees.",
"Broom landing ledge": "A high rock ledge above the clouds, with a long wooden rack of parked brooms and striped stockings on poles to show the wind. Lanterns on posts and a small lookout hut.",
"Witches' dance floor": "A round mountain meadow trodden flat by dancing, with a ring of tall torches and a stage of old barrels. Fiddles, drums and strings of purple lanterns.",
"Witches' feast tables": "Long crooked tables on a mountain meadow, laid with black candles, towers of cakes and big bowls of purple punch. Carved stools, pumpkins and crooked jugs.",
"Giant cauldron": "A black iron cauldron as big as a house on three legs of rock, with stairs up to its rim and green steam pouring down its sides. A great fire under it and a huge ladle.",
"Black stone throne": "A bald mountaintop with a black stone throne as high as a tower, in a ring of roaring bonfires. Carved goat horns, jagged rocks and heaps of firewood.",
}
C = {
"Spitting cauldron": ("A black iron cauldron with two angry eyes and a wide mouth in its belly, spitting boiling green brew in a long jet.", "The eyes and mouth of the black cauldron are shut, and the green brew in it is as smooth as glass.", 1.3),
"Witch with a toad": ("A grinning witch in a pointed hat beside a lantern post, a fat toad on her arm, dripping green poison onto a red apple.", "She stands roped to the lantern post, her hands bound and her face sour, the toad on top of her hat.", 1.9),
"Flying broom": ("A broom with a shining silver handle, tied to a big stone with a rope and bucking in the air like a wild horse.", "Only the big stone is left, with the loose rope lying over it.", 1.7),
"Orc with a broken broom": ("A huge orc man in a pointed hat that is much too small, sitting sadly between the two halves of his broken broom.", "He stands there laughing with a travel bag on his back and the two halves of the broom under one arm.", None),
"Hat full of gold": ("A giant black pointed hat standing upside down in an iron stand, filled to the brim with gold coins.", "The black hat hangs limp and empty in its iron stand, its tip cut off.", 1.4),
"Box in the oven": ("A black iron oven with its door open, a small locked box glowing red-hot in the fire like a loaf of bread.", "The door of the black iron oven hangs open, and there is nothing in the fire any more.", 1.4),
"Ram with starry wool": ("A big black ram with curled horns, its long thick wool glittering all over like a night sky full of stars.", "The ram stands there shorn and pink, and looks greatly relieved.", 1.1),
"Shelf of love potions": ("A little wooden shelf with rows of pink heart-shaped bottles, a red bow around every neck.", "The wooden shelf is empty except for one pink bottle with a broken neck.", 1.3),
"Tub of green face cream": ("An open wooden tub of thick green cream with herbs in it, a wooden spoon, and a plate of cucumber slices.", "The wooden tub is scraped clean, and only cucumber peel is left on the plate.", .8),
"Guard turned into a toad": ("A fat red toad with little devil's horns, sitting helplessly in the huge empty armour of a devil guard, a big axe beside it.", "The horned helmet is clapped down over the toad with a stone on top, only two webbed feet looking out from under it.", .9),
"Goat-legged fiddler": ("A red devil with horns and goat's legs, fiddling wildly on a rock, while skeletons with rusty swords climb out of the earth around him.", "He leans back on his rock with closed eyes, the fiddle and bow on his knees, only heaps of old bones around him.", None),
"Winged monkey": ("A snarling grey monkey with bat wings and a tiny pointed hat, flapping in the air and hurling heavy stones.", "The grey monkey sits there with folded wings and empty paws, a heavy stone on the ground.", 1.5),
"Witch at the gate": ("A closed gate of twisted black thorns between two rocks. An old witch in a pointed hat sits on a stool before it and holds up one hand to forbid the way.", "The gate of thorns stands wide open between its rocks, and the old witch waves with a grin.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Witch with a toad": ('A grinning handsome warlock, a human man with a short black beard, in a pointed hat and dark robe beside a lantern post, a fat toad on his arm, dripping green poison onto a red apple.', 'A warlock, a human man with a short black beard, stands roped to the lantern post in a dark robe, his hands bound and his face sour, the toad on top of his pointed hat.', 1.9),
 "Orc with a broken broom": ('A tall, strong orc woman with a thick braid, in a patched dress and a pointed hat that is much too small, sitting sadly between the two halves of her broken broom.', 'An orc woman with a thick braid, in a patched dress and a tiny pointed hat, stands laughing with a travel bag on her back and the two halves of the broom under one arm.', None),
}
