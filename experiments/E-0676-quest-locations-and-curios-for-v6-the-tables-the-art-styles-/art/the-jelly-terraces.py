# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Foot of the terraces": "A whole mountainside of white stone pools, stepping down like a giant stair, each full of jelly in another bright colour. Slow drips from rim to rim, and rounded white stone.",
"Dyers' splashed hut": "A crooked wooden hut splashed with every colour from its roof to its doorstep, long stirring poles leaning on it. Wooden tubs, coloured cloths and mountain flowers.",
"Steaming yellow spring": "A round hot spring of steaming yellow jelly, with rings of orange, red and white stone around it. Bubbling little holes and crusted boulders.",
"White stone curtain": "A high cliff of white stone that hangs in folds like a curtain, thin ribbons of red jelly running down it. Stone icicles and small round pools.",
"Cave behind pink jelly": ("A cave of white rock, its wide mouth closed by a sheet of clear pink jelly. White dripstones, small pools and smooth round boulders.", "pink sunlight through the sheet of jelly"),
"Bathers' pavilion": "An open wooden hall with carved posts, benches and towel hooks, looking out over a long pool of blue jelly. Paper lanterns, wooden sandals and washtubs.",
"White stone trees": "A small forest of dead pine trees, covered from root to tip in smooth white stone. White stone drips on every twig, and puddles of coloured jelly.",
"Frozen jelly pools": "Small high pools of white stone half buried in snow, their jelly frozen hard like red, green and blue glass. Icicles and snowy mountain tops.",
"Blue jelly cavern": ("A high dark cavern with steps of white stone pools, all glowing with bright blue jelly. Long dripstones and slow blue drips from pool to pool.", "the glowing blue jelly"),
"Striped gorge": "A narrow gorge with walls of striped stone, jelly of another colour oozing out between every two layers. Coloured puddles, boulders and small twisted pines.",
"Great rainbow pool": "One enormous round pool in white stone high above the clouds, all the colours of the rainbow swirling in its jelly in rings. Mountain tops beyond its rim.",
"Jelly summit": "The top of a mountain, a huge white stone bowl with a hill of clear, shining jelly in it, higher than a house. Colours glimmer inside, and drips run over the rim.",
}
C = {
"Gold in yellow jelly": ("A big block of clear yellow jelly on a flat stone, gold coins hanging inside it like fruit.", "Only small bits of yellow jelly are left on the flat stone, without a single coin.", .9),
"Box in white stone": ("A stump of smooth, dripping white stone, a small locked wooden box half grown into it.", "The white stump has a deep square hole where the box was.", .8),
"Elf as clothes line": ("A handsome elf man standing stiffly with outstretched arms, wet coloured cloths hanging from both of them, looking around for help.", "He stands there laughing and rolling his shoulders, a red cloth around his neck, the other cloths in a pile beside him.", None),
"Fake medicine seller": ("A sly man in a top hat and a long scarf, sitting on a trunk and secretly filling medicine bottles with green slime from a dirty bucket.", "He sits on his trunk with a red face, his hands roped together, his own scarf tied over his mouth.", None),
"Crystal lace towel": ("A lace towel on a wooden stand, turned to white crystal that sparkles like diamonds.", "The wooden stand is bare, with a little white dust on it.", 1.2),
"Rack of dye pots": ("A wooden rack with rows of open clay pots, each full of another bright dye, splashes of colour all over it.", "The rack is empty, with only coloured rings where the pots stood.", 1.3),
"Jelly woman with a ring": ("A beautiful woman of clear violet jelly in a flowing jelly gown, holding up a huge sparkling diamond ring that has sunk into her soft finger.", "The jelly woman wiggles her free fingers and smiles, and the ring is gone.", None),
"Kettle of healing jelly": ("A wide iron kettle of warm, softly glowing blue jelly over coals, a wooden spoon and clean white bandages beside it.", "The iron kettle is scraped clean over cold coals, and the bandages are gone.", .8),
"Hungry giant frog": ("An orange frog as big as a cow, slurping up a green slime with its long tongue while two others flee from it with frightened eyes.", "The frog sits up eagerly with a red scarf around its neck, and the slimes are gone.", 1.1),
"Spitting jelly chimney": ("An upright white stone chimney, narrow and as high as a person, hurling hot red lumps of jelly out of its top like cannonballs.", "An old iron pot sits upside down on the white stone chimney, and nothing comes out.", 1.0),
"Singing bather": ("A big orc woman wrapped in a towel on a white rock, singing loudly with spread arms. A crowd of small coloured slimes creeps up to her.", "She stands on the rock in silence, a finger on her lips, and the slimes are gone.", 1.4),
"Dyer with long paddle": ("A sweating woman in a splashed apron, stirring a wooden tub of blue dye so wildly that her paddle, as long as an oar, whirls all around her.", "She leans on her paddle, which stands still in the tub, and wipes her forehead.", None),
"Fallen drying frames": ("High wooden drying frames, fallen into one big tangle with wet coloured cloth.", "The wooden frames and the wet cloth lie in two heaps, with a clear path between them.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Elf as clothes line": ('A beautiful elf woman with a long blonde braid, in a tunic and trousers, standing stiffly with outstretched arms, wet coloured cloths hanging from both of them, looking around for help.', 'A beautiful elf woman with a long blonde braid, in a tunic and trousers, stands laughing and rolling her shoulders, a red cloth around her neck, other coloured cloths in a pile beside her.', None),
 "Fake medicine seller": ('A sly, pretty woman with auburn locks, in a top hat, a long scarf and a striped skirt, sitting on a trunk and secretly filling medicine bottles with green slime from a dirty bucket.', 'A woman with auburn locks, in a top hat and a striped skirt, sits on her trunk with a red face, her hands roped together, her own scarf tied over her mouth.', None),
}
