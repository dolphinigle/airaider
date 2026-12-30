# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Below the green hill": "A steep green hill above a meadow, three rings of log walls around it and smoke rising from its top. Painted totem poles, wild flowers and scattered boulders.",
"Ditch of stakes": "A deep grassy ditch full of sharpened stakes, a narrow log bridge across it. A steep bank with a log wall, painted skulls on poles and torn shields.",
"Bear totem gate": "A gate of whole tree trunks between two tall painted totem poles carved as standing bears. High log walls, a hanging war horn and spears.",
"Lane between the walls": "A narrow, curving lane between two high log walls, with wooden walkways on top of both. Hanging shields, ladders and heaps of throwing stones.",
"War boar pens": "Muddy pens with fences of thick gnawed logs, a boar's head painted on every gate. Feeding troughs, heaps of turnips and spiked leather harnesses on pegs.",
"Thatched round houses": "A crowd of round houses with pointed straw roofs that reach almost to the ground, below a high log wall. Painted door posts, clay pots and firewood.",
"Straw giant field": "A field with three giants made of straw for throwing at, bristling with spears. Racks of throwing spears, painted shields and a log wall behind.",
"Painted shield hut": ("A round hut with walls of painted shields up to its smoky straw roof. Bundles of spears, helmets with horns and pots of paint.", "a small fire in a ring of stones"),
"Totem pole forest": "A grassy terrace with painted totem poles crowded together like a forest, all beaks, wings and teeth. Feathers on cords and small bowls of offerings.",
"Wall walkway": "The top of a high log wall with a plank walkway, sharpened logs along its edge, and a wide view over dark forests. Heaps of throwing stones and a war horn.",
"Chief's round hall": ("A vast round hall under a pointed straw roof, a ring of carved posts around a high seat below a giant boar skull. Shields, furs and long feast benches.", "a great fire pit with roaring logs"),
"Shield oak": "The top of a green hill with one giant old oak, hung with the shields and helmets of beaten enemies. Torn banners, broken swords and mossy stones.",
}
C = {
"Basket of sling stones": ("A big wicker basket of round grey stones for slings, lumps of pure gold shining among them.", "Only plain grey stones are left in the wicker basket.", .8),
"Blocked war horn": ("A great curved war horn on a forked stand, a small locked box with shining brass corners stuck in its wide mouth.", "The war horn rests on its forked stand, its wide mouth dark and empty.", 1.3),
"Banned log thrower": ("A strong orc woman sitting on her long throwing log, a torn piece of straw roof stuck on its end, looking up with big, pleading eyes.", "She stands there laughing, the long log on her shoulder and one fist raised.", None),
"Spy with a yoke": ("A woman in a water carrier's plain dress, sitting beside her wooden yoke and buckets and secretly drawing in a little book.", "She kneels with the yoke across her shoulders, both wrists roped to its ends, and glares at the little book on the ground.", None),
"Boar with silver bristles": ("A huge war boar in a spiked harness, dozing on its belly, its back full of long bristles of pure shining silver.", "The huge boar snores with a smile, its back smooth and pink.", 1.2),
"Heap of turnips": ("A heap of fat purple turnips with green leaves, as high as a person.", "Only a low heap of limp green turnip leaves is left.", 1.0),
"Wooden warrior in helmet": ("A carved wooden warrior as tall as a person, a magnificent silver helmet with golden wings and rubies jammed down to its nose.", "The wooden warrior stands there with a bare, bald head.", 1.2),
"Stone with healing spring": ("A thick standing stone with a round hole, glowing green water running out of it into a stone basin with drinking cups.", "The standing stone is plain and grey over a dry basin, the empty cups around it.", 1.5),
"Beetles in axe rack": ("A wooden rack of painted war axes, fat beetles gnawing at every handle. Two axes already lie on the ground in pieces.", "All the axe heads lie in a heap under the empty rack, not one with a handle.", 1.2),
"Spiked log": ("A steep wooden ramp with heavy logs full of long iron spikes rolling down it, one after the other.", "The logs lie still at the foot of the wooden ramp, without spikes, full of little holes.", 1.6),
"Healed messenger": ("A woman in a healer's feathers laying glowing hands on the bandaged leg of a huge wolfkin man, who is already getting up and lifting his axe.", "He lies there with a relieved face and one giant bandage around his leg. She covers him with a blanket.", None),
"Chariot with spinning knives": ("A war chariot propped up on two logs, long curved knives flashing on its fast spinning wheels.", "The chariot stands on its logs, its wheels still, a thick pole stuck between the spokes.", 1.3),
"Gate with totem arms": ("A log gate between two painted totem poles with grim faces, their long wooden arms folded across it.", "The gate between the two totem poles stands wide open, their long wooden arms hanging down.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Banned log thrower": ('A strong orc man with a braided black beard and a kilt, sitting on his long throwing log, a torn piece of straw roof stuck on its end, looking up with big, pleading eyes.', 'The strong orc man with a braided black beard and a kilt stands there laughing, the long log on his shoulder and one fist raised.', None),
 "Spy with a yoke": ("A lean, handsome man in a water carrier's plain tunic and trousers, sitting beside his wooden yoke and buckets and secretly drawing in a little book.", 'A lean, handsome man in a plain tunic and trousers kneels with the yoke across his shoulders, both wrists roped to its ends, and glares at the little book on the ground.', None),
}
