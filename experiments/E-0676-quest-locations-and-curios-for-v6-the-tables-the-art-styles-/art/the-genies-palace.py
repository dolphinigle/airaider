# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road to the golden domes": "A white road between high desert dunes, with a palace of golden domes and thin white towers shining at its end. Palm trees and stone lamps along its edge.",
"Gate of golden genies": "A high pointed palace gate of blue tiles between two golden statues of genies as tall as towers, their arms folded and their eyes shut.",
"Blue water court": "A palace court with a long, still blue pool, slim white marble columns around it and a golden dome reflected in the water. Potted palms and carved arches.",
"Palace rose garden": "A walled palace garden with star-shaped beds of red roses, orange trees and a small marble tea pavilion. Low tiled fountains and white arches.",
"Silk curtain corridor": ("A very high, narrow corridor of white marble hung with long silk curtains in every colour, all of them blowing without any wind. Golden columns.", "golden lamps between the curtains"),
"Palace sweets kitchen": ("A kitchen of coloured tiles with round clay ovens and jars of candied fruit, and a whole little palace built out of white and pink sugar. Copper pans.", "the glowing clay ovens"),
"Water pipe room": ("A low round room with deep silk cushions, tall brass water pipes and a blue haze under a carved wooden ceiling. Little brass tables and patterned screens.", "small coloured glass lamps"),
"Flying carpet stable": ("A stable of golden arches, where flying carpets hang over the rails of the stalls instead of horses, their tassels stirring. Brushes and brass buckets.", "hanging golden lanterns"),
"Palace treasury": ("A round black stone vault behind an open golden gate, with shelves of crowns, jars of pearls and heaps of golden plates. Chests and jewelled swords.", "golden lamps between the shelves"),
"Balcony over the dunes": "A wide balcony of white marble with pointed arches and hanging brass lamps, high above an endless sea of dunes. Silk cushions and potted palms.",
"Peacock throne hall": ("A splendid marble hall under a golden dome, with a golden throne shaped like a peacock, its open tail full of jewels. Silk banners and slim columns.", "a great ring of golden lamps"),
"Hall of the giant lamp": ("A vast hall of dark blue tiles with one golden oil lamp as big as a ship, its blue smoke swirling up into a dome of golden stars.", "the blue glow of the smoke"),
}
C = {
"Bathtub of gold": ("A white marble bathtub on golden feet, filled to its edge with gold coins, a back brush and slippers beside it.", "The bathtub stands there white and empty, with the back brush and the slippers still beside it.", .6),
"Hand of blue smoke": ("A big hand of blue smoke rising out of a round glass bottle, its fingers closed around a small locked box.", "Only the round glass bottle stands there, with its cork in and a little blue smoke inside.", 1.1),
"Floating woman": ("A catfolk woman in traveller's clothes, floating with her feet up in the air, clinging to a heavy brass pot and calling for help.", "She stands with both feet on the ground beside the pot, laughing and patting her own legs.", 1.6),
"Wicked royal adviser": ("A thin man with a pointed black beard and a tall turban, sitting at a brass water pipe with a long red hose and dripping green poison into a golden cup.", "He sits there with a sour face, the long red hose wound around his arms, his wrists tied and his turban down over one eye.", None),
"Hardened blue smoke": ("A tall, slender curl of blue smoke, turned as hard and clear as sapphire and sparkling.", "Only a short blue crystal stump is left, with a few splinters around it.", 2.0),
"Tower of honey cakes": ("A round table with a high tower of golden honey cakes, almonds and candied cherries.", "The round table is empty except for crumbs and one cherry.", 1.3),
"Shy flying carpet": ("A small red flying carpet with golden tassels and jewels along its edges, hovering above the brass post to which it is tied.", "The brass post stands there alone, with the cord lying at its foot.", 1.1),
"Genie in a lamp": ("A handsome blue genie rising out of an old brass lamp, holding out a golden tray of steaming soup, fruit and bandages.", "The genie bows with a satisfied smile, one hand on his heart, the golden tray in his other hand empty.", 1.6),
"Statue with magic arms": ("A golden statue of a smiling genie, holding out a flaming sword and a shining silver shield.", "The golden statue still smiles and holds out two empty hands.", 1.3),
"Sandstorm in a bottle": ("A giant glass bottle, leaning on a wooden stand, a raging sandstorm blasting out of its neck.", "A big cork sits tight in the neck of the bottle, and the sand has settled at its bottom.", 1.1),
"Elephant clock": ("A big brass clock shaped like an elephant with a tower on its back. On it a little brass man lifts his hammer to a big gong.", "The brass man holds a hammer bent backwards over his own shoulder, and the gong hangs still on the elephant clock.", 1.6),
"Genie in a teapot": ("A furious, muscular red genie growing out of the spout of a big silver teapot, boxing wildly with both fists.", "The red genie leans out of the spout with folded arms and a crooked, respectful smile.", 1.1),
"Grabbing curtain": ("A heavy purple velvet curtain between two golden columns, its folds shaped like long arms that reach out and grab.", "Both halves of the purple curtain are tied to their columns with golden cord, and the way between them is free.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Floating woman": ("A catfolk man in his prime, in traveller's clothes and boots, floating with his feet up in the air, clinging to a heavy brass pot and calling for help.", "A catfolk man in traveller's clothes and boots stands with both feet on the ground beside a heavy brass pot, laughing and patting his own legs.", 1.6),
 "Wicked royal adviser": ('A slender, beautiful woman with a long black plait, a dark green robe and a tall turban, sitting at a brass water pipe with a long red hose and dripping green poison into a golden cup.', 'A slender woman with a long black plait, in a dark green robe, sits beside a brass water pipe with a sour face, its long red hose wound around her arms, her wrists tied and her tall turban down over one eye.', None),
}
