# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Spiked iron wall": "The outer wall of a fortress, built of black iron plates and set with spikes as long as trees. Thick rivets and narrow arrow slits.",
"Moat of spikes": "A deep moat full of iron spikes, with a long chain bridge hanging across it further back. Black iron walls, a spiked gate and old bones.",
"Forge yard": "A wide yard around a black iron forge as high as a house, with giant bellows and three smoking chimneys. Anvils, heaps of coal and stacked iron bars.",
"Cage yard": "A narrow yard between high black iron walls, with dozens of empty cages hanging on long chains. Iron winches, hooks and spiked gates.",
"War beast stables": "A long stable of black stone with iron stalls as big as barns, and huge spiked saddles hanging on the posts. Hay racks, feeding troughs and gnawed bones.",
"Demon barracks": ("A hall of iron beds stacked five high, giant ones at the bottom and tiny ones at the top. Ladders, ragged blankets and horned helmets on hooks.", "iron lamps on chains"),
"Black armoury": ("A long hall of dark iron with horned black armour in rows and racks of giant axes up to the ceiling. Spiked shields, whetstones and thick iron pillars.", "red glowing fire bowls"),
"Officers' dining room": ("A dark red dining room with a long iron table and high-backed iron chairs. Paintings of burning cities, silver plates and antlers with candles.", "black candles on the iron table"),
"Torturer's cellar": ("A dungeon of rough grey stone with a rack, a spiked wheel and tongs on its wall. One cosy corner has flowered curtains, a small rug and a teapot.", "glowing coals and a little table lamp"),
"Iron battlements": "The top of a high black iron wall with spikes like teeth, and a wide view over burnt black land. Iron fire baskets and a great war horn.",
"War hall": ("A dark iron hall with a map table as big as a ship and hundreds of captured flags hanging on chains. Iron pillars, little carved soldiers and heavy chairs.", "a ring of fire bowls on chains"),
"Great furnace": ("A round tower hall of black iron around a furnace shaped like a roaring demon's head, as high as the tower itself. Iron stairs, long pokers and heaps of broken swords.", "the fire in the furnace's mouth"),
}
C = {
"Demon hiring soldiers": ("A fat red demon with horns and a soldier's helmet behind a big drum heaped with shining gold coins. He holds out a handful of them invitingly.", "He sits waiting at the bare drum, his chin on his fist.", None),
"Spiked iron cupboard": ("An iron cupboard shaped like a horned demon, its door half open. A small box lies between the long spikes inside.", "The door of the iron cupboard stands wide open, and there is nothing between the spikes.", 1.3),
"Gladiator in a cage": ("A huge orc man in a gladiator's harness, squeezed with bent back and knees into a round iron cage, much too small for him.", "The door of the iron cage hangs open. He stands before it, stretching his back with a happy grin.", 1.1),
"Torturer off duty": ("A big red demon in a torturer's black hood and an apron, knitting a pink sock in his armchair. Whips and red-hot pincers hang from a stand beside him.", "He sits in the armchair with a sour face, pink wool wound around his wrists, an iron ball chained to his foot.", None),
"Basket of blue coals": ("An iron basket on three legs, heaped with glassy black coals, a tiny blue star shining inside every one of them.", "The iron basket is empty and cold.", .9),
"Heap of plunder": ("A high heap of plunder: rolls of bright cloth, fur boots, carpets, copper pots and fat sacks of spices.", "Only one squashed copper pot is left.", 1.0),
"Gold chess set": ("An iron chess table with sparkling chessmen of gold and ruby. Two of them float in the air, moving all by themselves.", "The iron chess table is bare, without a single piece.", .9),
"Army surgeon's table": ("A folding table with clean bandages, needles, thread, a bottle of ointment and far too many saws.", "Only the saws are left on the folding table.", .85),
"Holy sword on anvil": ("A half-finished sword on an anvil, dazzling white light streaming from its blade. Two horned red demons cower before it, their arms over their eyes.", "The finished sword stands upright in the anvil, as bright as the sun. Only two pairs of smoking boots are left of the demons.", 1.1),
"Clumsy demon recruits": ("Three red demons with horns, in iron helmets much too big for them, turning about in confusion and swinging their long pikes in all directions.", "The three demons stand stiffly in a row, their long pikes on the ground.", None),
"Pot of rage stew": ("A big black pot of bubbling red stew. Beside it a little red imp with a spoon in its hand is swelling up into a raging, muscular giant.", "The stew is pale green and still, with a few little flowers on top. A very small imp snores beside the pot.", 1.5),
"Spiked war snail": ("An angry grey snail as big as a cart, long iron spikes shooting out of its shell on all sides.", "The snail has drawn back into its shell, and the iron spikes lie flat.", 1.5),
"Chained gate": ("A black iron gate between two spiked posts, wrapped in thick chains with three big padlocks.", "Both wings of the iron gate stand wide open between the spiked posts, with the chains hanging down from them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Gladiator in a cage": ("A tall, muscular orc woman in a gladiator's leather top and skirt, squeezed with bent back and knees into a round iron cage, much too small for her.", 'The door of the iron cage hangs open. She stands before it, stretching her back with a happy grin.', 1.1),
 "Torturer off duty": ("A strong red demon woman in a torturer's black hood, a dark dress and an apron, knitting a pink sock in her armchair. Whips and red-hot pincers hang from a stand beside her.", 'She sits in the armchair with a sour face, pink wool wound around her wrists, an iron ball chained to her foot.', None),
}
