# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path below the snowy cliffs": "A narrow path of trodden snow between a steep white mountainside and the dark water of a half-frozen bay. Snowy boulders, bent pines and icicles on the rock.",
"Red boathouses": "A row of bright red wooden boathouses on posts along a frozen shore, thick snow on their roofs. Upturned rowing boats, fishing nets and barrels.",
"Frozen bay": "A wide flat bay of blue ice between steep snowy mountains, with a dozen fishing boats frozen into it, all leaning different ways. Snowed-up ropes, oars and broken ice.",
"Ice fishers' huts": "A little village of tiny wooden huts on open ice, each with a smoking stovepipe, a small flag and a round fishing hole. Sledges, fishing rods and strings of dried fish.",
"Frozen boat hall": ("A long dark timber hall whose water has frozen, a carved longship lifted crookedly out of it by the ice. Heavy roof beams, round shields, oars and icicles.", "torches on the timber posts"),
"Whalers' yard": "A snowy yard fenced with whale ribs, with a row of huge black iron kettles and a wooden winch as big as a hut. Harpoons, barrels and coils of rope.",
"Wooden shore church": "A tall dark wooden church with many small steep roofs, one above another, standing right at the edge of a frozen bay. Carved dragon heads, snowy gravestones and a low stone wall.",
"End of the glacier": "The high blue end of a glacier, cracked into towers, with fallen blocks as big as houses in the dark water below. Deep blue clefts and grey boulders.",
"Under the frozen bay": ("A low blue hollow under the ice of a frozen bay, the bottoms of wooden boats stuck in its clear roof. Dark rocks, white shells and frozen seaweed.", "a blue glow through the clear ice"),
"Merfolk's ice huts": "A ring of round huts built of ice blocks, with doors of fish skin and green glass lamps shining through the walls. Whale bones, harpoons and racks of frozen fish.",
"Frozen warship": "A giant wooden warship caught in a hill of ice, its carved bow and three masts rising high over the frozen water. Icicle-hung ropes, stiff frozen sails and rows of cannons.",
"Hall of frozen waves": ("A huge blue cave where great waves have frozen as they curled over, making a roof above a throne of walrus tusks. Pillars of ice, white furs and frozen spray.", "green glass lamps in the ice"),
}
C = {
"Golden dragon bow": ("The carved dragon head from the bow of a longship, taller than a person, covered with gold and sticking out of a block of ice.", "The dragon head in its block of ice is bare dark wood, without a speck of gold.", 1.4),
"Seal with a box": ("A fat white seal, very proud, balancing a small locked box on the tip of its nose.", "The fat white seal balances a round snowball on its nose, just as proudly.", .9),
"Woman with an ice saw": ("A tired, broad-shouldered woman in a fur vest, sitting on her little wooden boat, which is frozen into a block of ice, a long ice saw on her knees.", "She stands in front of the frozen boat with a big grin, the saw over her shoulder and a travel bag on her back.", 1.6),
"Bottle post spy": ("A sly dragonkin woman in a fur hat, sitting on an upturned bucket at a round hole in the ice. Rolled notes in little bottles are tied to her fishing line.", "She sits on the bucket with her hands roped together, the fur hat down over her eyes and her mouth sulky.", None),
"Northern light in ice": ("A clear block of ice, taller than a person, with ribbons of green and violet northern light moving inside it.", "The block of ice is grey and dull, with no light inside.", 1.3),
"Rack of ice skates": ("A wooden rack full of good leather ice skates with bone and iron blades.", "The wooden rack is empty except for one single broken skate.", 1.2),
"Merman playing with pearls": ("An old merfolk man in a fur collar, sitting at a low table of ice and rolling three big shining pearls across it like marbles.", "He rolls three little balls of ice across the table, quite content.", None),
"Campfire in a kettle": ("A crackling campfire inside a big old black iron kettle on three legs, with log seats and thick warm furs around it.", "Only grey ashes are left in the iron kettle, and the furs lie rumpled on the log seats.", 1.0),
"Rack of ice spears": ("A wooden rack of spears with long blue blades of ice, beside a burning iron fire basket. The blades are already dripping.", "Only bare wooden sticks are left in the rack, with a puddle under them, beside the iron fire basket.", 1.5),
"Boat on an ice pillar": ("A heavy wooden fishing boat balancing high up on two cracked pillars of ice, oars and big lumps of ice crashing down from it.", "The fishing boat rests safely on thick wooden beams between the two pillars of ice.", 2.2),
"Knocking merwoman": ("A blue-skinned merfolk woman kneeling and knocking with a stone on a thick block of clear ice. In it already appear the grim faces of armed merfolk men.", "She kneels at the clear, empty block of ice with her hands in her lap, the stone on the ground.", 1.6),
"Narwhal in an ice heap": ("A narwhal stuck in a heap of broken ice, only its head and shoulders free, stabbing its long sharp horn forward like a lance.", "The narwhal rests its chin on the broken ice and squints at the big cork on the tip of its horn.", 1.1),
"Boat in an ice wall": ("A wall of blue ice, twice as high as a person, a wooden rowing boat frozen upright into its middle like a door.", "The rowing boat lies in front of the wall of ice, which has a hole as big as a door in its middle.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with an ice saw": ('A tired, broad-shouldered man with a short blond beard, in a fur vest, sitting on his little wooden boat, which is frozen into a block of ice, a long ice saw on his knees.', 'He stands in front of the frozen boat in his fur vest with a big grin, the saw over his shoulder and a travel bag on his back.', 1.6),
 "Bottle post spy": ('A sly dragonkin man in a fur hat and a long winter coat, sitting on an upturned bucket at a round hole in the ice. Rolled notes in little bottles are tied to his fishing line.', 'He sits on the bucket in his long winter coat with his hands roped together, the fur hat down over his eyes and his mouth sulky.', None),
}
