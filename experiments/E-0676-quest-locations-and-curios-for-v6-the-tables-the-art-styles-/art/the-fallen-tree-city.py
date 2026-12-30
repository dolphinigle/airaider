# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Broken giant stump": "A tree stump as wide as a castle, its splinters standing up like towers, with the fallen trunk stretching away behind it. Mossy bark, wild flowers and small carved windows.",
"Root gate": "The torn-up roots of a giant fallen tree, as high as a hill, with a carved wooden city gate in the middle of them. Hanging earth, ferns and broken lanterns.",
"Hollow tree street": ("A street inside a giant hollow trunk, with carved wooden house fronts on both sides. Round doors, little balconies, dusty lamps and tufts of moss.", "sunbeams falling through knotholes"),
"Knothole square": "A round square inside a giant trunk, under a huge open knothole. A dry wooden fountain, small carved balconies all around it, creepers and dead leaves.",
"Mossy trunk top": "The top of a giant fallen trunk, a long green ridge of moss with little chimneys and round windows sticking out of it. Ferns, small birches and old railings.",
"Woodworm tunnel": ("A round tunnel gnawed by some enormous woodworm right through the walls of old carved wooden rooms. Halved cupboards, broken panels and heaps of wood dust.", "glowing mushrooms in the gnawed wood"),
"Year-ring library": ("A round wooden library whose empty shelves run in circles, one inside the other, like the rings of a tree. Carved ladders, fallen planks and little reading desks.", "old amber lamps on the shelves"),
"Wall of round beds": ("A long bedroom with hundreds of round beds carved into its wooden wall like a honeycomb, old leaf blankets inside. Little ladders and carved wooden railings.", "small amber lamps between the beds"),
"Broken branch houses": "A broken-off branch as thick as a street, its little wooden houses split open so that all their rooms can be seen. Tiny stairs, tipped beds and hanging curtains.",
"Rotting trunk end": "The wet end of a giant hollow trunk, where carved wooden houses crumble to brown rot. Shelf mushrooms as big as tables, dripping moss and fallen balconies.",
"Red heartwood hall": ("A vast hall cut into the dark red heart of a giant tree, with columns carved like dancing elves. Carved galleries, wooden bowls and a floor of polished rings.", "amber lamps on the red columns"),
"Fallen crown": "The crown of a giant fallen tree, bare branches as thick as towers rising around a square like a giant cage. Small ruined tree houses, broken rope bridges and dry leaves.",
}
C = {
"Clock with gold cones": ("A tall carved wooden clock with a stopped pendulum. Its two weights are fir cones of solid shining gold, hanging on long chains.", "The two chains hang down from the wooden clock with nothing on them.", 1.8),
"Model of the tree": ("A wooden model of a great tree full of tiny houses and stairs. A small box is locked behind the bars of the little gate in its trunk.", "The little gate in the model stands open, with nothing behind it.", 1.4),
"Exiled elf lady": ("An elf lady in a torn court dress by a small fire, roasting a mushroom on her silver sceptre. She waves with a hopeful smile.", "She sits by the fire with a big smile, the sceptre over her shoulder and a packed bag beside her.", None),
"Bark picture thief": ("A dragonkin woman in dark leathers, peeling a sheet of old painted bark as big as a carpet off a carved wooden post.", "She stands there rolled up in the painted bark with a rope around it, only her cross face and her boots showing.", 1.5),
"Giant leaf of silver": ("A huge dry leaf stuck upright in the crack of a log. Only its fine veins are left, of shining silver, like lace.", "Only a short cut stem sticks out of the log.", 1.4),
"Case of golden books": ("A tall open wooden bookcase full of precious old books with golden covers and silver clasps.", "The bookcase is empty except for one loose golden cover.", 1.9),
"Pigeon in a crown": ("A fat wood pigeon nesting in an upturned golden crown, on top of a broken wooden column.", "The pigeon sits on the wooden column in a neat nest of twigs, without any crown.", 1.3),
"Wooden honey lady": ("A carved wooden statue of an elf lady, wild bees flying in and out of her hollow chest. Golden honey runs out of her open hands.", "The hands of the wooden lady are scraped clean of honey, and a few bees sit quietly on her shoulders.", 1.6),
"Woodworms at the bows": ("A rack of fine elven bows. Fat white woodworms crawl out of a barrel beside it and gnaw the first bow to crumbs.", "The rack holds nothing but crumbs and loose bow strings. The woodworms lie there fat and round.", 1.4),
"Drawers full of centipedes": ("A rotten carved chest of drawers, long red centipedes pouring out of every drawer in a thick crawling stream.", "All the drawers are shut tight, without a single centipede.", 1.1),
"Ghost of the tree": ("The pale green ghost of a woman with leaves for hair, kneeling and crying. Two angry warriors of twisted roots rise out of her puddle of tears.", "She kneels there smiling, her hands held around one small green shoot. The root warriors are gone.", None),
"Whirling giant seed": ("A maple seed as big as a cart, whirling on its tip like a top, its long wing sweeping around it.", "The giant seed stands stuck in the ground up to its middle, its long wing quite still.", 1.5),
"Door with wooden owl": ("A shut green wooden door in its own carved frame. On top sits a big carved owl come to life, looking down sternly with one wing raised.", "The green door stands wide open in its frame, and the wooden owl looks away, offended.", 2.2, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Exiled elf lady": ('An elf man with long chestnut hair, a lord in a torn velvet court coat, by a small fire, roasting a mushroom on his silver sceptre. He waves with a hopeful smile.', 'He sits by the fire in his torn court coat with a big smile, the sceptre over his shoulder and a packed bag beside him.', None),
 "Bark picture thief": ('A dragonkin man, broad-shouldered, in dark leathers, peeling a sheet of old painted bark as big as a carpet off a carved wooden post.', 'He stands there rolled up in the painted bark with a rope around it, only his cross face and his boots showing.', 1.5),
}
