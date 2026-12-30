# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Foot of the stairs": "A stone stair as wide as a street, climbing straight up a snowy mountain into the clouds, between two sitting stone dragons. Red lanterns, snowy pines and low walls.",
"First guardhouse": "A small square stone guardhouse with a golden roof and a smoking chimney, right beside a sharp turn of a mountain stair. A red door, stacked firewood and icicles.",
"Porters' ledge": "A deep ledge under an overhanging rock, with long stone benches and a row of tall wooden carrying frames. Bundles, walking sticks and a small iron fire basket.",
"Guards' stove room": ("A low warm wooden room with a huge red tiled stove, bunk beds along the walls and gilded helmets on pegs. Fur blankets, wet boots and a card table.", "the fire in the red stove"),
"Avalanche turn": "A bend of a mountain stair buried under an avalanche, broken pines and the golden roof of a guardhouse sticking out of the snow. Shovels, blocks of ice and red flags.",
"Lamp-lit stair tunnel": ("A dark tunnel through a mountain, broad stone steps leading up between lamps in the mouths of stone dragons. Carved scales on the walls and an iron handrail.", "lamps in the dragons' mouths"),
"Banner landing": "A windy stone landing on a bare mountain ridge, with rows of tall red banners frozen as stiff as boards. Long icicles, snowdrifts and a low wall.",
"Stonemasons' ledge": "A wide snowy ledge with new stone steps stacked up like loaves of bread and a half-carved stone dragon. Chisels, wooden sledges and a small crane.",
"Broken stairs": "A mountain stair fallen into a deep gorge, long wooden ladders leading over from one broken end to the other. Ropes, jagged icy rock and tumbled steps.",
"Spiral stair shaft": ("The bottom of a round shaft in red rock, a stone spiral stair winding up around one long hanging chain of lamps. Carved dragons and an iron railing.", "the long chain of lamps"),
"Stair captain's hall": ("A high stone hall with a fireplace like a dragon's open mouth, and a long model of a mountain stair with tiny guardhouses. Red banners, halberds and granite pillars.", "the fire in the dragon's mouth"),
"Gate above the clouds": "A giant bronze gate at the very top of a mountain stair, between two stone dragons as high as towers, only sky around it. Drifting clouds, icicles and fire bowls.",
}
C = {
"Tired stair porter": ("A man with enormous muscular legs, sitting on an upturned basket and holding his knees with a groan.", "He stands with one foot on the basket and proudly shows off his strong leg, a small travel bag on his back.", None),
"Smuggler on a sledge": ("A wolfkin man in white furs on a long wooden sledge, looking around nervously and hiding stolen gold cups under his blankets.", "He lies strapped to his own sledge like a piece of luggage, his wrists tied on top of the blankets, and growls.", None),
"Golden milestone": ("A chest-high milestone of red stone with a thick dragon's head of pure gold on it.", "The red milestone has only a pale, round mark where the golden head was.", .8),
"Loaded carrying frame": ("A porter's wooden carrying frame, stacked higher than a person with rolled blankets and pots, a small locked box strapped in the very middle.", "The wooden frame stands there with its blankets and pots around an empty gap, and the box is gone.", 1.3),
"Silver snow flowers": ("A boulder covered with snow, big shining silver flowers growing out of it, as thin as glass.", "Only short silver stalks stick out of the snow on the boulder.", .9),
"Rack of fur gloves": ("A wooden drying rack with a small iron stove, hung with dozens of thick fur gloves.", "The wooden rack beside the small iron stove is bare, except for one single glove.", 1.2),
"Parcel with a golden vase": ("A parcel as high as a person, wrapped in red cloth with a hundred knots, a golden vase looking out at its top.", "The red parcel has sunk in, still tied with its hundred knots, and the vase is gone.", 1.0),
"Campfire in a shield": ("A campfire burning in a big golden shield on three stones, with fat sausages on sticks all around it.", "Only ashes are left in the golden shield on its three stones, and the sticks are bare.", .7),
"Cannon at the guardhouse": ("A big loaded iron cannon, pointing straight at a small red wooden guardhouse with a golden roof and a dragon on it.", "The iron cannon smokes, and the guardhouse is only a heap of red boards and a bent golden roof.", 1.9),
"Writhing stone dragon": ("A long, thin living dragon of grey stone, writhing and lashing like a snake, broken bits of stair rail under its claws.", "The long stone dragon lies stretched out straight and still, only a carved stone rail again.", 1.2),
"Dragon with a gong": ("A sitting stone dragon holding a big bronze gong in its teeth, a heavy striker pulled back on a thin, tightly stretched cord.", "The bronze gong hangs still in the stone dragon's teeth, the striker on the ground with its cord cut.", 1.6),
"Porter with a ladder": ("A strong dragonkin woman in a porter's vest, whirling round with a very long wooden ladder on her shoulder.", "She stands still with a sheepish smile, the long ladder upright beside her.", None),
"Guard at red door": ("A closed red door in a stone frame. A stern dragonkin man in gilded armour stands before it with a halberd, holding out his flat hand to stop everybody.", "The red door stands wide open in its frame, and the guard in gilded armour stands beside it and salutes with a perfectly blank face.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired stair porter": ('A pretty, athletic human woman with strong muscular legs, in a wool jacket and knee-length trousers, sitting on an upturned basket and holding her knees with a groan.', 'A pretty, athletic human woman in a wool jacket and knee-length trousers stands with one foot on an upturned basket, proudly showing off her strong leg, a small travel bag on her back.', None),
 "Smuggler on a sledge": ('A beautiful wolfkin woman in white furs on a long wooden sledge, looking around nervously and hiding stolen gold cups under her blankets.', 'A beautiful wolfkin woman in white furs lies strapped to a long wooden sledge like a piece of luggage, her wrists tied on top of the blankets, and growls.', None),
}
