# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Siege camp": "An army camp of brown canvas tents before a battered grey city wall. Tall wooden catapults, stacks of long ladders, heaps of stone balls and blue flags.",
"Ladder-covered wall": "A high city wall of grey stone with dozens of long wooden ladders and ropes leaning against it, some of them snapped. Broken shields and arrows stuck in the joints.",
"Battered city gate": "A great stone city gate with two oak doors, one lying flat, the other hanging crooked from a single hinge, both bristling with arrows. Cracked towers and a bent iron grate.",
"Square of stone balls": "A city square of tall stone houses, their fronts smashed in by huge round catapult stones that still lie in the holes. Broken balconies, a cracked fountain and spilled roof tiles.",
"Street of burning roofs": "A street of tall timber houses, bright flames along every roof. Glowing beams, black smoke, abandoned handcarts and leather water buckets.",
"Broken-through parlours": ("A row of elegant living rooms, one behind another, with rough holes as big as doors knocked through their brick walls. Flowered wallpaper, dusty sofas, a piano and heaps of bricks.", "oil lamps on the tables"),
"Lane of mattresses": "A narrow lane of crooked brick houses with striped mattresses, doors and table tops nailed over every window. Arrows sticking out of all of them.",
"Empty bakery": ("A big city bakery with long bare wooden shelves and a cold brick oven. A heap of flat, empty flour sacks, kneading troughs and overturned bread baskets.", "one oil lamp on a hook"),
"Theatre shelter": ("An old theatre used as a shelter, with straw beds and bundles between its red velvet seats. Washing hangs on lines across the painted stage, under golden balconies.", "the lamps along the stage"),
"Homemade catapult roof": "A flat city roof with three homemade catapults built out of bed frames and doors. Big heaps of old cooking pots to throw, chimneys and coils of rope.",
"Giant siege tower": "A wooden siege tower as high as a cathedral, covered with wet hides, standing in the gap of a broken city wall. Its bridge is down, with giant wheels, ladders and blue flags.",
"Stone ball cathedral": "A great cathedral of pale marble with a giant catapult stone stuck in its round coloured window. The roof is broken open to the sky, with tall pillars, fallen beams and overturned benches.",
}
C = {
"Quilt full of coins": ("A thick patchwork quilt hanging over a wooden drying rack, bulging all over, gold coins shining through its torn seams.", "The quilt hangs thin and flat over the wooden rack, many of its patches hanging open.", 1.3),
"Box under stone ball": ("A big round catapult stone lying on a small iron box, which sticks out from under it without a dent.", "The big round stone lies there alone, with a dark, empty hollow under it.", .9),
"Last defender": ("A thin, tired catfolk woman in a dented helmet, sitting unbeaten behind a low wall of chairs and flour sacks, a broken spear in her fist.", "She sits on top of the low wall of chairs and sacks and laughs, her helmet pushed back and a travel bag on her shoulder.", None),
"Ladder captain": ("An orc woman in an officer's blue coat and a plumed hat, kneeling on the ground and painting a short wooden siege ladder.", "She kneels with her head and both wrists tied between the rungs of the ladder, her plume bent and her face sour.", None),
"Firework maker's cabinet": ("A tall wooden cabinet with open doors, its shelves full of glass jars of powder that glitters like crushed rubies, emeralds and gold.", "The cabinet stands open and empty, a little coloured dust on its bare shelves.", 1.2),
"Cloth full of arrows": ("Thick rolls of good red, green and blue cloth, stacked on a wooden sledge as a shield, with arrows sticking out all over.", "The wooden sledge holds nothing but a small heap of arrows.", .9),
"Theatre king's crown": ("A tailor's dummy in a theatre king's red cloak, wearing a crown of real gold with huge sparkling rubies.", "The dummy stands there in its red cloak, its wooden neck bare, without the crown.", 1.1),
"Lady at tea": ("An old elf lady in a lace dress at a small table with steaming tea, cakes and empty chairs, smiling and beckoning.", "She sits at the table with a contented smile. The teapot is tipped over, and all the cups and plates are empty.", None),
"Battering ram": ("A battering ram on four wheels, its iron ram's head pulled far back on a taut rope. Right before it stands a wooden gate with a soldiers' blue flag.", "The iron ram's head hangs still. The gate is a heap of boards with the blue flag on top.", 1.5),
"Burning market awning": ("A striped market awning on four posts, all in flames, burning rags and poles raining down under it.", "Black, wet rags hang from the four charred posts, without a single flame.", 2.0),
"Huge wooden horse": ("A huge horse of wooden planks on four wheels. The hatch in its belly is open, and men in blue coats climb out with drawn swords.", "The wooden horse stands with its hatch nailed shut with thick boards. A little white flag sticks out between them.", 2.1),
"Stamping siege engine": ("A huge wooden crossbow on four iron legs, stamping and kicking out furiously like an angry bull.", "The huge crossbow lies on the ground with its iron legs folded under it, quite still.", 1.6),
"Barricade of pianos": ("A high barricade of three old pianos, two sofas and a bathtub, wedged tightly on top of each other.", "The pile has a wide gap in it, with a few white piano keys on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Last defender": ('A lean, tired catfolk man in his prime in a dented helmet, sitting unbeaten behind a low wall of chairs and flour sacks, a broken spear in his fist.', 'He sits on top of the low wall of chairs and sacks and laughs, his helmet pushed back and a travel bag on his shoulder.', None),
 "Ladder captain": ("A broad-shouldered orc man in an officer's blue coat and a plumed hat, kneeling on the ground and painting a short wooden siege ladder.", 'He kneels with his head and both wrists tied between the rungs of the ladder, his plume bent and his face sour.', None),
}
