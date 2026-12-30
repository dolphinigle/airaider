# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stairs out of the sea": "Very wide white marble stairs rising out of blue waves towards a white temple with tall columns. Starfish and shells on every step, seaweed and marble sea horses.",
"Coral-grown temple front": "A row of tall white marble columns overgrown with pink and orange coral, under a gable full of carved sea horses. Bronze doors, sea fans and broken steps.",
"Tide-washed pillar hall": "A very long marble hall between two rows of columns, its middle one shining sheet of shallow sea water. Barnacles, small corals and hanging bronze lamps.",
"Fish mosaic passage": ("A long low passage whose walls and vault are covered with golden and blue mosaic fish, all swimming the same way. Marble benches and shell-shaped niches.", "bronze oil lamps in the niches"),
"Chapel of model ships": ("A small white chapel with hundreds of little wooden ships hanging from its dome. A plain marble altar, coils of old rope and brass ship's bells.", "rows of small candles on the altar"),
"Murmuring shell room": ("A round marble room with giant sea shells built into its walls from top to bottom, their pink mouths all open. Curved stone benches and a pearl-inlaid dome.", "a hanging lamp of glowing pearls"),
"Fish offering kitchen": ("A vaulted stone kitchen with long stone tables, silver dishes, iron hooks and a great smoking hearth. Baskets of fish, bundles of herbs and copper kettles.", "the fire in the great hearth"),
"Waterfall stairwell": ("A deep round marble stairwell, a stair winding along its wall and sea water falling down through the middle of it. Wet ferns, green weed and stone sea monsters.", "blue glass lamps along the stair"),
"Sunlit broken dome": "A round marble hall under a broken dome, one column of sunlight falling on a pool full of bright corals. Cracked columns, fallen blocks and hanging green plants.",
"Shell tombs": ("A dim marble vault with rows of niches in its walls, each closed by one big white shell and lit by a small blue lamp. Low arches and carved waves.", "the small blue lamps"),
"Sea god's hall": ("A gigantic marble hall around the statue of a bearded sea god, the tide washing around his knees. Coral-grown columns, bronze fire bowls and heaps of offerings.", "fires in tall bronze bowls"),
"Altar of the standing tide": ("A vast domed marble hall where the sea stands upright in a ring, like a wall of blue glass, around a white coral altar. Carved waves and slender columns.", "a blue glow out of the water"),
}
C = {
"Monk with a collection net": ("A bald merfolk man in a monk's robe, asleep on a stool, a long pole in his arms with a net bag full of gold coins at its end.", "He sleeps on with a smile, the net bag hanging down from its pole, empty.", None),
"Shell organ": ("A small organ whose pipes are pointed sea shells. The carved mermaid on top of it hugs a small locked box in her arms.", "The carved mermaid on top of the shell organ holds her arms wide open. The box is gone.", 1.6),
"Unwilling bridegroom": ("A handsome man in a fine wedding suit, sitting glumly on a stone block and chained to it by one foot.", "He stands on the stone block with his arms in the air, laughing, the broken chain at his feet and his tie undone.", None),
"Temple thief at a barrel": ("A sneaky catfolk man beside a big open barrel of red wine, stuffing golden cups and silver candlesticks into his sack.", "Only his sour, wet face and his roped hands look out of the wine barrel. His sack lies empty beside it.", None),
"Wave of sapphire": ("A sea wave as high as a person, turned to glittering blue sapphire just as it was breaking, foam and all.", "Only the low foot of the sapphire wave is left, cut off flat.", 1.1),
"Fish-shaped bread": ("A tall basket full of fresh golden loaves, each baked in the shape of a fish.", "The tall basket is empty except for crumbs and one bread fin.", 1.0),
"Trident in a water ring": ("A golden trident set with big blue jewels, floating upright above a small marble altar in a spinning ring of sparkling water.", "The small marble altar is bare and wet.", 1.7),
"Merwoman with a healing bowl": ("A gentle merfolk woman in white robes, kneeling beside a bowl of softly glowing water, with bandages of green seaweed over her arm.", "She kneels there smiling with folded hands, the bowl empty and the bandages gone.", None),
"Idol with lightning eyes": ("A grinning stone shark idol, blue lightning streaming from its eyes into six spears on a rack in front of it, which glow with its power.", "The stone idol's eyes are black and empty. The six spears in their rack are dull and cracked.", 1.4),
"Stabbing tridents": ("Five bronze tridents in a row, stabbing up out of the ground by turns, some high, some only half out.", "The five bronze tridents stand still in one bundle, an iron band tight around them.", 1.3),
"Priest calling a water spirit": ("A merfolk man in a priest's robe, his arms raised beside a stone basin. A giant water monster with angry eyes already rises out of it.", "He stands there with his mouth shut, the water in the basin flat and still.", 1.9),
"Marble mermaid": ("A mermaid of white marble come to life on a stone block, angry, swinging her heavy stone tail in a wide sweep.", "The marble mermaid sits quite still with her chin on her hand, her tail curled around the stone block.", 1.6),
"Doorway full of coral": ("A marble doorway overgrown with thick pink coral, until only a hole for a cat is left.", "The marble doorway is wide open, with only a thin edge of pink coral left around it.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unwilling bridegroom": ('A beautiful woman with red curls, in a fine white wedding dress and veil, sitting glumly on a stone block and chained to it by one foot.', 'She stands on the stone block in her wedding dress with her arms in the air, laughing, the broken chain at her feet and her veil hanging crooked.', None),
 "Temple thief at a barrel": ('A sneaky catfolk woman in a dark tunic, belt and trousers, beside a big open barrel of red wine, stuffing golden cups and silver candlesticks into her sack.', 'Only her sour, wet face and her roped hands look out of the wine barrel. Her sack lies empty beside it.', None),
}
