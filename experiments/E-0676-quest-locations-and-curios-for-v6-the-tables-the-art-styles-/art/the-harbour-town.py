# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Flooded harbour": "A busy stone harbour with tall ships, wooden cranes and brightly painted houses, the sea washing over the edge of the quay. Mooring posts, crates and coils of rope.",
"Plank street": "A shopping street under water up to the doorsteps, with planks laid on barrels and chairs from door to door. Striped awnings, shop windows and hanging baskets.",
"Street turned canal": "A narrow street of tall painted houses that has become a canal, with rowing boats tied to the door handles. Washing hung from house to house, flower boxes and small balconies.",
"Harbour fish hall": ("A bright white-tiled hall with long marble counters full of ice and fish, brass scales and tanks of lobsters. Iron pillars, hooks and wooden crates.", "round white lamps on iron chains"),
"Brick warehouse": ("A high brick warehouse with crates, sacks and barrels stacked up to its roof beams, ropes and pulleys above. A handcart, ladders and bales of cloth.", "ship's lanterns hanging from the beams"),
"Customs house": ("An official hall of dark polished wood with a long high counter, big brass scales and walls of small drawers. Heaps of seized luggage, wax seals and iron-barred windows.", "green glass lamps on the counter"),
"Ship supplies shop": ("A crammed wooden shop full of lanterns, ship's wheels, brass compasses and coils of rope, a small boat hanging from its ceiling. Anchors, folded sails and shelves up to the roof.", "the many lit lanterns for sale"),
"Tattooist's shop": ("A small red room, its walls covered with drawings of anchors, hearts and sea monsters. A big leather chair, shelves of coloured ink bottles and a bead curtain.", "red paper lanterns"),
"Captains' tavern": ("A low, warm wooden tavern with ship's lamps, round tables and a stuffed shark in a captain's hat above the bar. Beer barrels, fishing nets and pewter mugs.", "ship's lamps and a small stove"),
"Row of houseboats": "A line of brightly painted wooden houseboats moored along a flooded lane, with flower pots, crooked chimneys and little bridges. Garden chairs, washing lines and small round windows.",
"Flooded town hall": ("A splendid council hall with golden chairs and tall windows, the back half of it under water. Blue flags with a golden trident, marble pillars and floating furniture.", "crystal chandeliers"),
"Sea king's shell ship": "A giant royal ship built of white shells and red coral, with sails like fish fins, lying at the end of a stone quay. Pearl lanterns, a carved sea horse bow and golden ropes.",
}
C = {
"Racing crabs": ("Three crabs with a red, a blue and a yellow ribbon, scuttling along a long table with painted lanes. A bowl full of gold coins stands at its end.", "The crab with the red ribbon holds both claws up at the end of the table. The bowl is empty.", .9),
"Fish cart with a box": ("A wooden handcart heaped high with silver fish, the corner of a small locked box sticking out from the middle.", "The heap of silver fish on the handcart has a deep hole in it. The box is gone.", 1.0),
"Swimming teacher": ("A dragonkin man in a striped bathing suit, a life ring in his lap, sitting on a stool with his chin on his hand, bored and gloomy.", "He stands on his stool with a proud smile, the life ring over his shoulder and both thumbs up.", None),
"Smuggler in a wide skirt": ("A sly elf woman in an enormous round skirt, looking over her shoulder and stuffing stolen brass clocks, hams and silver spoons under its hoops.", "She stands in striped trousers, the hoops of her skirt tight around her arms, her wrists tied and her nose in the air.", None),
"Silver swordfish": ("A stuffed blue swordfish on a wooden stand, its long sword of pure shining silver.", "The stuffed fish looks rather foolish on its stand, with a short stump for a nose.", 1.0),
"Raft of rum barrels": ("A raft made of six rum barrels roped together, with planks and a little flag on top.", "Only the planks, the loose ropes and the little flag are left.", 1.0),
"Cod with a gold chain": ("A fat cod on a marble block, a gold watch chain hanging out of its mouth, its belly bulging round.", "The cod lies on its marble block with its mouth open, thin and flat. The chain is gone.", .9),
"Barrel of cod liver oil": ("A small wooden barrel of yellow fish oil on a stool, a very big spoon hanging from it on a string, clean white bandages beside it.", "The small barrel on the stool is empty, and the big spoon has been licked clean.", 1.0),
"Fishmonger with frozen cod": ("A burly man in a fishmonger's apron, beating a merfolk man in guard's armour over the head with a frozen cod. The guard's trident is already broken.", "The fishmonger stands there grinning, a cod in each fist, one boot on the flattened guard.", None),
"Tipping shelf": ("A tall wooden shelf leaning forward, crammed with iron anchors, chains and heavy lamps, which come crashing down from it.", "The tall shelf stands straight, held by two strong beams, its anchors and chains lying still.", 2.1),
"Spy with a false moustache": ("A merfolk woman in a long coat, a hat and a false moustache, holding a burning match to the fuse of a big red signal rocket.", "She looks up and whistles innocently, the rocket under her arm, a burnt match in her hand and her moustache hanging down on one side.", None),
"Guard shark on a chain": ("A grey shark on four short legs, leaping forward on its iron chain with wide open jaws.", "The grey shark lies there with a stick between its teeth and wags its tail fin.", 1.0),
"Giant pufferfish": ("A yellow pufferfish blown up as big as a hay wagon, stuck tight between two wooden mooring posts with all its spines out.", "A small flat yellow fish sits beside one of the two posts and blinks. The way between them is free.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Swimming teacher": ('A dragonkin woman in an old-fashioned striped bathing suit with a short skirt, a life ring in her lap, sitting on a stool with her chin on her hand, bored and gloomy.', 'She stands on her stool in her striped bathing suit with a proud smile, the life ring over her shoulder and both thumbs up.', None),
 "Smuggler in a wide skirt": ('A sly elf man with long dark hair, in an enormous round cloak held out by hoops, looking over his shoulder and stuffing stolen brass clocks, hams and silver spoons under it.', 'He stands in striped trousers, the hoops of his cloak tight around his arms, his wrists tied and his nose in the air.', None),
}
