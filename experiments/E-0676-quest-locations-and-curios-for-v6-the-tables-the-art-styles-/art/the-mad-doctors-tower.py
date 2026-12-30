# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
S = "black storm clouds with lightning"
R = {
"Storm hill": ("A bare rocky hill under black storm clouds with lightning, crooked iron lightning rods all over it and a tall dark stone tower at its top. Wet boulders and dead thorn bushes.", "cold flashes of lightning", S),
"Tower door steps": ("The foot of a dark stone tower under black storm clouds with lightning, with an iron-bound door at the top of some steps. Thick copper cables run up the wall.", "an iron lamp over the door", S),
"Doctor's waiting room": ("A shabby green room with chairs of very different sizes, from tiny to giant, and a dead plant in the corner. Peeling wallpaper, crutches and a brass bell.", "a flickering ceiling lamp"),
"Ward of odd beds": ("A round hospital ward with white iron beds along its wall, some as short as a stool and one as long as a ship. White curtains, buckets and bandage rolls.", "cold white glass lamps"),
"Cellar of giant hands": ("A dark vaulted stone cellar with a row of tall glass tanks, a giant stone hand in green light in each. Copper pipes, valves and dripping stone.", "green light in the glass tanks"),
"Golem stitching room": ("A long sewing room with half-stitched giant trousers and coats on dummies as high as houses, and needles like spears. Huge scissors, ladders and spools of thread.", "oil lamps on long cords"),
"Room of spare parts": ("A narrow, very high room whose walls are wooden drawers from top to bottom, each with a painted hand, foot, ear or nose. Rolling ladders and a brass scale.", "small lamps on the ladders"),
"Copper cable stairs": ("A round stone stairwell with thick copper cables winding up beside the stairs, blue sparks running along them. Glass knobs, iron railings and burnt stone.", "blue sparks on the cables"),
"Doctor's messy bedroom": ("A room with an unmade bed under a mountain of papers, blackboards full of drawings and towers of dirty teacups. Dusty curtains, a dressing gown and jars.", "a green desk lamp"),
"Open storm gallery": ("An open stone gallery high up in a tower, with big copper balls between its arches and black storm clouds with lightning outside. Cables, wet railings and iron levers.", "blue sparks on the copper balls", S),
"Hall of the unfinished giant": ("A high round hall with a stone giant half put together in an iron frame, his head still waiting on the hook of a crane. Scaffolds, huge bolts and copper cables.", "big round lamps on iron arms"),
"Lightning roof room": ("The top room of a tower under an open roof, with a giant table on chains below a huge lightning rod. Copper coils, levers and black storm clouds with lightning.", "lightning around the huge rod", S),
}
C = {
"Jar of swallowed coins": ("A big glass jar full of green water, gold coins and odd buttons glittering in it.", "The glass jar holds only a handful of buttons at its bottom.", .6),
"Golem with square belly": ("A big golem of grey skin stitched together in patches, asleep on a chair. The corners of a small box press out under the stitches of his round belly.", "The patched golem sleeps on in the chair with a flat belly and a neat new seam.", 1.5),
"Man with a toothache": ("A big orc man strapped to a dentist's chair, a cloth tied around his swollen cheek, his eyes wide with fear.", "He sits on the edge of the chair, the straps hanging loose, and proudly holds up his own big tooth.", None),
"Mad golem maker": ("A wild-eyed man with a white streak in his black hair and long rubber gloves, giggling. He sews a third arm onto a cloth dummy.", "He stands beside the three-armed cloth dummy in a tight white straitjacket, with an offended face.", None),
"Lightning in a bottle": ("A huge corked glass bottle in an iron stand, a golden bolt of lightning floating in it, glittering like a jewel.", "The big bottle stands in its iron stand, dark and empty.", 1.1),
"Rack of thread spools": ("A wooden rack with spools of strong thread in every colour, each as big as a bucket.", "The wooden rack is empty, one loose red thread hanging from it.", 1.4),
"Cabinet of glass eyes": ("A tall open cabinet with rows of glass eyes in all colours. One of them is a big blue sapphire, sparkling brightly.", "The glass eyes stare out of the cabinet, with one empty hollow among them.", 1.7),
"Golem nurse": ("A huge golem of stitched grey skin in a tiny white nurse's cap, holding out a roll of bandage with a shy smile.", "The golem nurse beams with joy and holds up the empty core of its roll of bandage.", 1.5),
"Golem without his head": ("A huge golem of stitched grey skin in a guard's coat, sitting on a stool without a head. The head lies asleep in his own lap.", "The patched golem sits on the stool with his head on back to front, looking very confused.", 1.3),
"Sparking copper coil": ("A tall copper coil with a shining ball on top and a thick cable at its foot, throwing out long bolts of blue lightning.", "The copper coil stands dark and still, its thick cable cut in two.", 2.1),
"Shouting head in jar": ("A bald, angry head with a big moustache in a glass jar on a small table, shouting into a brass horn.", "The bald head smiles with lips shut, a fine tall hat on top of the glass jar, the brass horn lying on its side.", 1.4),
"Crocodile on chicken legs": ("A crocodile stitched onto two long chicken legs, snapping its huge jaws.", "The crocodile sits on the ground like a hen, its long head hidden under one little wing.", 1.4),
"Fence of lightning": ("Two iron posts with a thick net of copper wires between them, blue lightning crackling all over it.", "The copper wires hang down cut and dark from the two iron posts, with nothing between them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man with a toothache": ("A big, strong orc woman with a long black plait, in a leather top and trousers, strapped to a dentist's chair. A cloth is tied around her swollen cheek, her eyes wide with fear.", "A big, strong orc woman with a long black plait, in a leather top and trousers, sits on the edge of a dentist's chair, its straps hanging loose, and proudly holds up her own big tooth.", None),
 "Mad golem maker": ('A beautiful, wild-eyed woman with a white streak in her towering red curls and long rubber gloves, giggling. She sews a third arm onto a cloth dummy.', 'A beautiful woman with a white streak in her towering red curls wears a tight white straitjacket, her own arms crossed and buckled in its long sleeves. She stands with an offended face beside a bare three-armed cloth dummy.', None),
}
