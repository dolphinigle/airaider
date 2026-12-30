# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Path of tribe flags": "A forest path lined with tall poles, each with the painted hide flag of another tribe: a claw, a moon, a hawk, a fish. Feathers, bone rattles and old firs.",
"Camp of all tribes": "A wide meadow crowded with tall hide tents painted with red wolves, white moons and blue rivers, high forest all around. Drying racks, spears and small cooking fires.",
"Wrestling ring": "A round wrestling ring of sand, with a thick rope on carved posts at its edge and rows of log benches rising behind. Painted banners and big drums.",
"Row of cooking pits": "A long row of smoking cooking pits with iron spits, huge kettles and stacks of wooden plates, at the edge of a forest. Roasting meat, baskets of roots and firewood.",
"Swap market": "A market under patched leather awnings, with antlers, bows, clay pots and bundles of furs laid out on low tables. Strings of beads, baskets and painted blankets.",
"Log-running pond": "A forest pond with peeled logs floating in rows, and coloured flags on poles along its far side. Wooden jetties, reeds and high dark firs.",
"Axe-throwing lane": "A lane between tall trees, with painted slices of giant tree trunks standing at its end and axes sticking in them. Racks of axes, log benches and small flags.",
"Face painters' tent": ("A hide tent full of small mirrors and bowls of colour, fierce painted wolf faces all over its walls. Low stools, brushes and strings of feathers.", "lamps between the bowls of colour"),
"Ring of great drums": "A half circle of drums as big as cottages on strong wooden stands, painted with running red wolves. Giant drumsticks, rope lashings and ladders.",
"Hammock grove": "A grove of old beeches with dozens of fur hammocks hung between their trunks and small lanterns in the branches. Rope ladders, bundles and mossy roots.",
"Great gathering fire": "A bonfire as high as a house on a wide meadow, with a ring of tall carved wooden wolves sitting around it. Stacks of logs, log benches and painted poles.",
"Tent of twelve chieftains": "A vast open hide tent with twelve high seats in a half circle, each made from the horns of a different beast. Painted hides, furs and iron fire bowls.",
}
C = {
"Bear with golden belt": ("A big brown bear on its hind legs, its arms open wide like a wrestler, around its belly a broad belt of shining gold coins.", "The bear lies flat on its back with its tongue hanging out, and the golden belt is gone.", 1.5),
"Box in fire ring": ("A ring of brightly burning logs. Inside it lies a flat stone with a small iron box with a golden lock on it.", "The ring of logs burns on around the bare flat stone.", .7),
"Bored arm-wrestling champion": ("A wolfkin woman with huge arms in a leather vest, her elbow on a tree stump, her hand open for a match, yawning.", "She stands beside the stump with a wide grin, one arm bent to show its muscles, a travel bag on her back.", None),
"False wolfkin": ("A sly human woman in hides with crooked false wolf ears on a band and a fox tail on a string. She hides three fat purses behind her back.", "Only her sour face and her roped hands look out of a rolled-up painted tent hide, the false ears over one eye.", None),
"Lump of star iron": ("A black, glittering lump of star iron with two thick rope handles, half sunk in a heap of sand.", "Only the heap of sand is left, with a deep hollow and the two rope handles in it.", .9),
"Blanket trader": ("A friendly dragonkin man beside a high stack of striped woollen blankets, shaking his head at a gold coin in his hand.", "He waves happily, with only one striped blanket left beside him.", None),
"Man with golden apple": ("A nervous elf man standing very straight before a round wooden target stuck with arrows, a shining golden apple on his head.", "He leans on the round target and wipes his forehead with relief. The apple is gone.", None),
"Wrestlers' healer": ("A strong, smiling wolfkin woman with rolled-up sleeves beside a massage bench with clean towels, a big bucket of green ointment on her hip.", "She sits on the bench, tired and content, with the empty bucket beside her.", None),
"Pot of war paint": ("A big clay pot of glowing red war paint. Beside it stands a fat hen with a terribly fierce painted face, and a wolfkin man runs away from it in terror.", "The clay pot is scraped empty and dark, and the painted hen sits alone on its edge.", 1.0),
"Juggler of burning bones": ("A laughing, tipsy wolfkin woman in a short fur vest, juggling five burning bones. They fly off in all directions with trails of fire.", "She bows deeply, the five bones smoking in a bucket of water beside her.", 1.6),
"Bard singing of battle": ("A wild-haired elf man on a wooden box, singing fiercely to his harp. Beside him two wolfkin men in war paint roar and raise their axes.", "He plays softly with a dreamy smile, and the two warriors beside him weep in each other's arms.", 1.5),
"Kicking sleeper": ("A huge wolfkin man, snoring with an angry frown in a fur hammock between two wooden posts, both legs kicking wildly out of it.", "He sleeps quietly with a smile, both legs in the hammock.", 1.4),
"Antler gate guard": ("A closed gate of locked antlers between two posts. A huge wolfkin man stands before it with one hand behind his ear and a stern look.", "He stands aside with a deep bow, and the gate of antlers is wide open.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bored arm-wrestling champion": ('A wolfkin man with huge arms and broad shoulders, in a leather vest and trousers, his elbow on a tree stump, his hand open for a match, yawning.', 'A wolfkin man in a leather vest and trousers stands beside a tree stump with a wide grin, one arm bent to show its muscles, a travel bag on his back.', None),
 "False wolfkin": ('A sly, handsome human man with a thin moustache, in hides, with crooked false wolf ears on a band and a fox tail on a string. He hides three fat purses behind his back.', 'Only the sour face and roped hands of a human man with a thin moustache look out of a rolled-up painted tent hide, his false wolf ears over one eye.', None),
}
