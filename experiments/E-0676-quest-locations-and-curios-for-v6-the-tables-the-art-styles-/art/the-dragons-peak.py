# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Snowy pass": "A narrow pass between two steep snowy slopes, with old leaning stones to mark the way. Black rocks, icicles and torn strips of cloth on poles.",
"Clawed cliff": "A high wall of black rock with claw marks in it as long as ships. Broken boulders, patches of snow and scorched edges.",
"Climbers' graves": "A row of low stone graves on a bare mountain slope, each with an ice axe and a faded little flag. Frozen wreaths, old climbing boots and snow peaks.",
"Climbers' hut": ("The inside of a small stone hut with bunk beds, an iron stove and a hole burned through its roof. Snowshoes, coiled ropes and tin mugs.", "the fire in the iron stove"),
"Scorched snowfield": "A steep white snowfield with long black stripes burned across it, right down to the bare rock. Melted hollows and frozen streams of meltwater.",
"Melted ice cave": ("A round cave of smooth blue ice, melted into a mountain by fire. Rippled walls, frozen drips and black rock showing through the ice.", "a blue glow through the ice"),
"Wind-bent pines": "A slope of small burned black pines, all bent to one side by the wind. Broken branches, boulders and drifts of snow.",
"Black mountain lake": "A small round lake of black water under steep, dark cliffs. Thin ice at its edge, snowy ledges and a sunken dragon's skull.",
"Steaming rocks": "A field of tall black rock chimneys with white steam rising from their tops. Yellow crusts, warm puddles and melting snow.",
"Kobold cliff doors": "A black rock wall with dozens of small round wooden doors in it, joined by ladders and narrow planks. Little lanterns, stovepipes and buckets on ropes.",
"Dragon's lookout": "A huge horn of black rock reaching out over a sea of clouds, its top worn smooth. Claw marks, scorched stone and a few old bones.",
"Dragon's roost": "The flat top of a black mountain, ringed by rocks like teeth, with a giant bed of burned trees and bones. Melted helmets and claw marks.",
}
C = {
"Gold in the rock": ("A black rock split open by five long claw marks, a thick vein of gold shining in the crack.", "The crack in the black rock is wide, dark and empty.", 1.1),
"Ball of bent armour": ("A suit of steel armour, chewed by a dragon into a round lump. The corner of a small box looks out between the plates.", "The lump of armour is bent open like a peeled orange, and there is nothing inside.", .75),
"Hungry climber": ("A strong orc woman in thick furs, sitting on her backpack and staring sadly into an empty iron pot.", "She stands there with her backpack on, a big smile and both fists raised, the pot tied to her belt.", None),
"Thieving mountain guide": ("An elf woman in a fine fur vest, sitting on a pile of stolen backpacks and trying on the best one with a greedy smile.", "She sits there sourly under six heavy backpacks, strapped to her front and her back, her wrists roped together.", None),
"Pine with ruby cones": ("A small burned black pine, hung all over with cones that sparkle like big rubies.", "The little pine is black and bare, without a single cone.", 1.3),
"Climbers' sledge": ("A long wooden sledge with one broken runner, loaded high with ropes, lamps and thick blankets.", "The sledge with the broken runner is empty.", .8),
"Sleeping dragon": ("A grey dragon as big as a cart, fast asleep with its chin on its front claws, a big ruby ring on one of them.", "The dragon sleeps on with a smile, its claws bare. The ring is gone.", 1.1),
"Goulash in a hay box": ("An open wooden box stuffed with hay, a big pot of steaming goulash sitting snugly in it, with bowls and spoons.", "The pot sits empty in the hay, scraped clean.", .6),
"Dragon-slaying lance": ("A long silver lance shining with holy light, stuck upright through the skull of a dead dragon, a red flag at its shaft.", "Only the dragon's skull is left, with a round hole in it and the red flag lying on top.", 1.9),
"Endless rockslide": ("A steep, high heap of loose black stones, sliding down in one wave after another, dust and boulders flying.", "A fence of thick wooden beams holds the whole heap back, and not one stone slides any more.", 2.0),
"Breakfast for a dragon": ("A dragonkin woman in a red robe, holding a steaming roast ox on a big dish under the nose of a sleeping red dragon. It just opens one glowing eye.", "The dragon sleeps on with both eyes shut. She sits beside it on the cold roast with folded arms.", 1.5),
"Snow whirlwind": ("A whirlwind of snow, spinning wildly and flinging lost hats, boots and lumps of ice around.", "A fat round sack stands there, tied tightly shut and trembling a little, a few snowflakes around it.", 1.6),
"Great boulder": ("A huge round grey boulder, stuck fast between two tall black rocks.", "The boulder lies split in two halves, with a wide gap between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Hungry climber": ('A strong orc man with a short black beard, in thick furs, sitting on his backpack and staring sadly into an empty iron pot.', 'A strong orc man with a short black beard, in thick furs, stands with his backpack on, a big smile and both fists raised, an iron pot tied to his belt.', None),
 "Thieving mountain guide": ('An elf man with short dark hair, in a fine fur vest over a shirt, sitting on a pile of stolen backpacks and trying on the best one with a greedy smile. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.', 'An elf man with short dark hair, in a fine fur vest over a shirt, sits sourly under six heavy backpacks, strapped to his front and his back, his wrists roped together. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
}
