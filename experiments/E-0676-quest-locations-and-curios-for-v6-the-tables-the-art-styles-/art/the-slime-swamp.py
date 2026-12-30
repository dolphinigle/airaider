# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Narrow plank path": "Narrow wooden planks on rotten posts, zigzagging away through a swamp of bubbling green pools. Dead trees, reeds and toadstools.",
"Slime-hung trees": "Rows of tall rotten trees, long curtains of shining green slime hanging down from their branches. Black roots, shelf mushrooms and ferns.",
"Field of giant bubbles": "A wide open bog of round green pools, each one blowing up a shining slime bubble as big as a hut. Tufts of grass, reeds and a few dead stumps.",
"Frog hunters' hut": "A crooked wooden hut on high stilts in a green swamp, lanterns, frog nets and wicker traps hanging from its porch. A ladder, a moored punt and reeds.",
"Sunken wagon road": "An old log road sinking into a swamp, only the canvas tops of lost wagons looking out of the green slime. Tilted wheels, floating crates and dead trees.",
"Slime collector's camp": "A camp under a patched canvas roof, with tall shelves of glass jars full of glowing slime in every colour. Ladles, buckets, a workbench and ropes.",
"Fallen tree bridge": "A giant fallen tree lying across a broad stream of green slime like a bridge, beards of moss hanging from it. Torn-up roots and snapped branches.",
"Slime-filled stumps": "A field of hundreds of old tree stumps, each one hollow and filled to the edge with green slime. Cracked bark, curling roots and slow drips.",
"Herb woman's hut": ("The inside of a low round hut of woven branches, with bunches of herbs under the roof and a small window of green glass. Clay pots, baskets and a straw bed.", "a small clay stove"),
"Slow slime fall": "A low cliff of tangled black roots, a broad sheet of thick green slime sliding slowly down it. Boulders and a bubbling green pool.",
"Round slime lake": "A wide round lake of bright green slime, a ring of drowned trees all leaning towards its middle. Big slow bubbles, moss and half-sunken trunks.",
"Great slime tree": "A gigantic dead tree, hollow and full of glowing green slime that runs out of every hole and crack. Huge twisted roots, green pools and dead vines.",
}
C = {
"Rich merchant's hat": ("A tall silk hat stuck upside down in a mound of deep mud, full of shining gold coins.", "Only the mound of mud is left, with a round hole where the hat was.", .7),
"Slime under a box": ("A small pink slime with big eyes, carrying a locked iron box on its back like a snail's shell.", "The pink slime wears an old wooden bucket on its back and looks very pleased with it.", .6),
"Woman stuck in mud": ("A strong orc woman with a basket of herbs on her back, stuck up to her hips in a low mound of green mud and stretching out both arms.", "She stands barefoot beside the mound of mud and laughs, green up to her hips.", 1.0),
"Plank thief": ("A sly woman in high boots, sitting on a stack of stolen planks beside a thick wooden post, a crowbar and pulled nails in her hands.", "She stands tied to the post with thick rope, her hands bound and her face sour, the planks at her feet.", 1.2),
"Giant jar of slime": ("A corked glass jar as high as a person's chest, full of glowing green slime that glitters with golden sparks.", "The glass jar stands open and empty, a few green drops running down it.", .8),
"Boxes of snails": ("A stack of flat wooden boxes full of fat brown snails, a few of them slowly creeping out.", "The flat wooden boxes are empty, with shiny trails all over them.", .8),
"King from the bog": ("A long-dead king, brown and dry as leather, sitting upright on a block of peat, a thick golden ring around his neck.", "The dead king sits on his block of peat with a bare neck.", 1.0),
"Armchair full of herbs": ("A deep wicker armchair stuffed with fresh green herbs and white flowers, a footstool before it and a blanket over its back.", "The herbs in the wicker armchair are pressed flat, and the blanket lies on the footstool.", 1.0),
"Leaning stone angel": ("An old stone angel leaning over in a mound of mud, golden light streaming from its hands. Two green slimes flee from the light.", "The stone angel stands upright with dark, folded hands, and the slimes are gone.", 1.6),
"Hopping fat slimes": ("Four green slimes as big as barrels, bouncing high like balls, with wild grins, slime splashing under them.", "The four green slimes lie in a row, as flat as pancakes, fast asleep.", 1.5),
"Ghost with a lantern": ("The pale, see-through ghost of an old boatman in a dripping coat, swinging a bright green lantern. Two small slimes creep towards its light.", "The ghost stands there with a calm smile and closed eyes, his lantern dark, and the slimes are gone.", None),
"Slime with bear trap": ("A fat green slime with an iron bear trap for a mouth, its toothed jaws wide open to snap.", "The iron trap has snapped shut on top of the slime, which looks very surprised.", .8),
"Curtain of slime": ("A thick curtain of green slime hanging between two dead trees, down to the ground.", "The curtain of slime hangs in two halves, roped back to the two trees, a wide way between them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman stuck in mud": ('A strong orc man in a linen shirt, with a basket of herbs on his back, stuck up to his hips in a low mound of green mud and stretching out both arms.', 'A strong orc man in a linen shirt and trousers stands barefoot beside a low mound of green mud and laughs, green up to his hips.', 1.0),
 "Plank thief": ('A sly, lean man with dark curls, in high boots, sitting on a stack of stolen planks beside a thick wooden post, a crowbar and pulled nails in his hands.', 'A lean man with dark curls, in high boots, stands tied to a thick wooden post with thick rope, his hands bound and his face sour, a stack of planks at his feet.', 1.2),
}
