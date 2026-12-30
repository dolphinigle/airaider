# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Sledge trail": "A wide white snowfield between dark rocky mountains, with a line of broken wooden sledges and leaning red flags. Snowed-in crates and torn ropes.",
"Blue ice towers": "A crowd of blue ice towers as high as houses, leaning against each other. Deep cracks, sharp icicles and fresh snow on their tops.",
"Glacier crevasse": "A deep blue crack in a glacier, with a rope ladder down its side and a whole wooden sledge stuck between its walls. Iron ice hooks and hanging snow.",
"Ski graves": "A quiet white slope with rows of low snow mounds, each one marked with a pair of crossed wooden skis. Fur caps on the skis and a few dark pines.",
"Abandoned camp": "A ring of big fur tents half buried in snow, with torn flaps and stiff frozen ropes. A dead campfire, tin pots and split crates.",
"Sledge dogs' huts": "A row of small round snow huts for sledge dogs, with chains, bowls and leather harnesses on wooden posts. Gnawed bones and an upturned sledge.",
"Frozen lodge front": "A long log lodge half swallowed by a glacier, thick blue ice pushing in at one end and out through its windows. Icicles on the eaves, stacked firewood and old skis.",
"Frosty bunk room": ("A low log room with two rows of wooden bunks, white frost on every blanket and a neat line of boots below. An iron stove, hanging fur coats and snowshoes.", "a small oil lamp on a hook"),
"Explorers' map room": ("A snug timber room with maps pinned all over its walls and a globe as big as a cart wheel. Brass telescopes and compasses, a drawing table and fur rugs.", "brass oil lamps"),
"Blue ice tunnel": ("A round tunnel dug through clear blue ice, held up by skis and sledge boards, with a rope along its wall. Ice axes and frozen bubbles.", "small lanterns on the rope"),
"Lodge hall": ("A high log hall with a long table laid with tin plates, a snowdrift coming in through a hole in its roof. Reindeer antlers, wooden benches and a cold stone hearth.", "lanterns on the long table"),
"Frozen expedition": ("A vast cave of blue ice with a whole camp frozen inside its walls, with all its fur tents, sledges and red flags. Huge icicles and fallen blocks of ice.", "lanterns glowing inside the ice"),
}
C = {
"Boots full of gold": ("A pair of big fur boots, frozen to a block of ice and stuffed to the top with gold coins.", "The fur boots stand crooked and empty on their block of ice.", .7),
"Ghost asleep on a box": ("A see-through ghost, an explorer in a fur coat, asleep on a low camp bed. A small iron box under his head serves as a pillow.", "He sleeps on with a happy smile, his head on a soft white pillow. The box is gone.", .6),
"Snow-blind huntress": ("A tall elf woman in white furs, sitting helplessly on a wooden sledge, a bandage over her eyes, a bow across her knees.", "She sits on the sledge with bright open eyes and a big smile, the bandage in her hand.", None),
"Robber in five coats": ("A greedy dragonkin man in five thick fur coats, one over the other, hardly able to move his arms. He kneels over an explorer's open pack and rummages in it.", "He kneels there like a parcel, tied up with rope from his shoulders to his knees, with a cross face.", None),
"Mammoth in the ice": ("The shaggy brown head of a mammoth, looking out of a huge block of blue ice, with two long curved tusks of gleaming ivory.", "The mammoth still looks out of its ice, only two short stumps left of its tusks.", 1.8),
"Frozen travelling trunk": ("An old leather travelling trunk covered in thick ice, a warm coat sleeve and a red woollen scarf sticking out of its lid.", "The leather trunk stands open, wet and empty.", .7),
"Ghost map maker": ("A see-through ghost woman in a fur coat at a small table, scratching her head over a map. A big golden compass set with rubies stands beside it.", "She leans back with a peaceful smile, the map rolled up in front of her. The compass is gone.", None),
"Explorers' samovar": ("A fat brass samovar, a tea boiler, steaming on a wooden sledge, with tea glasses and a big bowl of sugar around it.", "The brass samovar is cold, without steam, and the tea glasses and the sugar bowl are empty.", 1.0),
"Hungry ghost guards": ("Three see-through ghost guards, thin men in furs at a camp table, banging their spoons on empty tin plates. Their ice axes lie thrown down on the ground.", "The three ghosts eat from steaming plates with full cheeks and happy faces. Their ice axes are gone.", None),
"Ghost sledge dogs": ("Four snarling, see-through ghost sledge dogs in harness, tearing along and snapping with bared teeth, an empty wooden sledge bouncing behind them.", "The four dogs lie curled up in front of the sledge, their tails over their noses.", 1.0),
"Captain giving a speech": ("A see-through ghost captain in a fur coat on a supply crate, shouting a stirring speech with raised fist. Three ghost men before him raise their ice axes.", "He stands on the crate and bows with a happy smile. The three ghosts before him clap with empty hands.", 1.5),
"Snowman with claws": ("A big, scowling snowman in an explorer's fur hat, slashing out wildly with long claws of icicles.", "Only a heap of snow is left, the fur hat on top.", 1.3),
"Avalanche heap": ("A high heap of fresh snow, broken pines and half a wooden sledge sticking out of it.", "A clear, open path leads through the middle of the heap, high snow on each side of it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Snow-blind huntress": ('A broad-shouldered elf man with a blond braid, in white furs, sitting helplessly on a wooden sledge, a bandage over his eyes, a bow across his knees.', 'A broad-shouldered elf man with a blond braid, in white furs, sits on a wooden sledge with bright open eyes and a big smile, a bandage in his hand.', None),
 "Robber in five coats": ("A greedy dragonkin woman in five thick fur coats, one over the other, hardly able to move her arms. She kneels over an explorer's open pack and rummages in it.", 'A dragonkin woman in five thick fur coats, one over the other, kneels there like a parcel, tied up with rope from her shoulders to her knees, with a cross face.', None),
}
