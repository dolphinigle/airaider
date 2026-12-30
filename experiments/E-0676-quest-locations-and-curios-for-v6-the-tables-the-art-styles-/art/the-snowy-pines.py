# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Snowed-in road": "A straight forest road between high snowdrifts, tall pines bending low under their loads of snow. Small animal tracks, a wooden fence post and icicles.",
"Sledge clearing": "A round clearing with a dozen long wooden sledges standing on end against snowy pines, their curved runners up in the air. Leather harness, ropes and folded hides.",
"Snowy hide tents": "Small pointed hide tents between snowy pines, snow piled halfway up their sides and a thread of smoke over each. Snowshoes, spears and stacked firewood.",
"Meat drying racks": "High wooden racks in a long row, hung with frozen red strips of meat. Bone hooks, icicles and snowy pines.",
"Frozen brook": "A forest brook frozen on its way down, like a stair of blue glass between round snowy boulders. Icicles, snowy ferns and leaning pines.",
"Under the giant fir": "A dim round hollow under one giant fir, its lowest branches pressed to the ground by snow like the walls of a tent. Thick roots, pine cones and resin drops.",
"Firewood lane": "A narrow lane between two long, very high walls of stacked firewood, with thick caps of snow. Axes in chopping blocks, a sledge and split logs.",
"Snow-capped stumps": "An open field of hundreds of tree stumps, each with a round white cap of snow, and dark pines far behind. A forgotten saw and a few felled trunks.",
"Inside a snow house": ("The inside of a round house built of snow blocks, glowing blue, with furs on a snow bench. Small niches in the walls, a clay pot and fishing spears.", "candles in the small niches"),
"Elk skull lookout": "A bare rock above a sea of white treetops, with a row of elk skulls with wide antlers on tall poles along its edge. Feathers, red cords and drifts of snow.",
"Tent around a pine": ("A huge hide tent built around a living pine, whose thick trunk holds it up, with a high seat of antlers at its foot. Furs, painted shields and hanging skulls.", "fires in stone rings"),
"Great hunters' pine": "One gigantic pine alone in a white field, hung to its top with skulls, furs and small brass bells. Red ribbons, and spears stuck in the snow.",
}
C = {
"Woodpecker's gold tree": ("A broken pine trunk full of woodpecker holes, a shining gold coin stuck in every one.", "The pine trunk stands there with nothing but hundreds of empty holes.", 2.0),
"Tiny store hut": ("A tiny log hut with a snowy roof on one very tall post. A small box with a golden lock stands in its open doorway.", "The little hut stands on its tall post with an empty doorway.", 2.2),
"Woman with stuck axe": ("A tall orc woman in a woodcutter's vest, pulling with both hands at an axe that is frozen fast in a thick, icy pine stump.", "She stands beside the stump laughing, the axe over her shoulder and one fist raised.", None),
"Scout in a snowman": ("A snowman with a carrot nose, but with real grey wolf ears and two angry, living eyes. The tip of a spear sticks out of the snow.", "A wolfkin man sits in a heap of snow, roped from his shoulders to his knees, scowling, the carrot behind one ear.", 1.0),
"Glowing blue lichen": ("A small dead pine, hung all over with long threads of lichen that glitter as blue as sapphires.", "The small dead pine stands there bare and dark.", 1.4),
"Sledge of furs": ("A long wooden sledge loaded high with bundles of silver fox, hare and marten furs, tied down with red rope.", "The sledge is empty, with the red rope lying loose on it.", 1.0),
"Reindeer with silver bracelets": ("A white reindeer standing still and chewing, a dozen shining silver bracelets hung on its antlers.", "The reindeer stands there chewing, and its antlers are bare.", 1.2),
"Campfire in the snow": ("A crackling campfire in a ring of stones, with log seats covered in furs around it and a low wall of snow behind them.", "Only grey ashes are left in the ring of stones, between the empty log seats.", .8),
"Snowball above the tents": ("A giant snowball on a steep ramp of logs, held back by one small wooden wedge. Right below it stand two red-painted hide war tents.", "The ramp is empty. The snowball lies burst on the two flat tents, one wolf tail sticking out of the snow.", 2.0),
"Icicles over the path": ("A leaning snowy pine, its long branches hung with huge, sharp icicles. A whole line of them crashes down and shatters.", "The pine leans there without a single icicle, small splinters of ice lying under it.", 2.3),
"Lookout with frozen horn": ("A shivering wolfkin woman in white furs, sitting on a log and knocking lumps of ice out of her big signal horn.", "She sits on the log with rosy cheeks and sips happily from her steaming horn.", None),
"Hopping bear trap": ("A bewitched iron bear trap, as big as a cartwheel, leaping up in a purple glow, its sharp jaws wide open to snap.", "The bear trap lies still, its iron jaws shut tight on a thick branch.", .8),
"Giant snow wolf": ("A giant sitting wolf built of packed snow, wedged between two thick pine trunks and filling the whole gap.", "The snow wolf still sits there, a round tunnel through its belly, high enough to walk through.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with stuck axe": ("A broad, handsome orc man with a short black beard, in a woodcutter's vest and trousers, pulling with both hands at an axe that is frozen fast in a thick, icy pine stump.", "An orc man with a short black beard, in a woodcutter's vest and trousers, stands beside a pine stump laughing, the axe over his shoulder and one fist raised.", None),
 "Scout in a snowman": ('A snowman with a carrot nose, but with real grey wolf ears and two angry, living eyes: a wolfkin woman hides inside. The tip of a spear sticks out of the snow.', 'A wolfkin woman in a hide jacket and trousers sits in a heap of snow, roped from her shoulders to her knees, scowling, the carrot behind one ear.', 1.0),
}
