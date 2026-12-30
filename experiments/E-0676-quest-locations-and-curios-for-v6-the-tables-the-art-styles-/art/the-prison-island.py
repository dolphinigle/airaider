# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Ferry landing": "A stone landing stage with iron lamp posts and a small covered waiting bench, high grey waves breaking behind it. Mooring rings, wet ropes and a heavy chain.",
"Raft beach": "A narrow beach of black pebbles below a grey cliff, littered with broken home-made rafts. Barrels, bed boards, knotted sheets and driftwood.",
"Prison wall": "A huge grey stone wall with tiny barred windows and one small iron door, streaked with white salt. Rusty spikes and iron lamps.",
"Guardroom": ("A low, warm wooden room with a card table, a round iron stove, a row of wet coats and a wall of truncheons. Tin mugs, a key rack and muddy boots.", "the glowing stove and a lamp"),
"Rich prisoner's cell": ("A round stone tower cell fitted out like a study, with bookshelves, a green silk bed and a brass telescope at its barred window. A velvet chair and a chess table.", "a lamp with a green shade"),
"Walking yard": "A small square yard deep between four high grey stone walls, a perfect circle worn into its stones. Barred windows, iron rings and a dripping pipe.",
"Prison laundry": ("A steamy brick vault with big wooden washtubs, striped prison shirts hanging in rows from wall to wall. Copper kettles, washboards and baskets.", "small fires under the copper kettles"),
"Tide cells": "A row of caves with rusty iron bars at the foot of a cliff, half filled by the grey sea. Seaweed, barnacles and hanging chains.",
"Escape tunnel": ("A low, crooked tunnel dug through grey clay, held up by bed boards. A stolen oil lamp, a bucket on a string and sacks of earth.", "candle ends on tin plates"),
"Windy graveyard": "A little graveyard of plain, leaning wooden crosses on a bare cliff top, high above a stormy grey sea. A low stone wall and wind-bent thorn bushes.",
"Watchtower platform": "The open top of a high stone watchtower, with a giant lamp in an iron cage and the wild sea far below. Battlements, a brass alarm bell and a spyglass on a stand.",
"Round cell hall": ("A gigantic round stone hall with ring above ring of iron cell doors up to its roof, all around one tall guard tower. Iron walkways, stairs and hanging chains.", "the big lamp on the guard tower"),
}
C = {
"Golden ball and chain": ("A prisoner's ball and chain on a flat stone, the ball as big as a pumpkin and of pure, shining gold.", "Only the iron shackle and a bit of chain are left on the flat stone.", .6),
"Loaf with a box": ("A loaf of dark bread as big as a pillow on a wooden crate, the corner of a small iron box sticking out of its crust.", "The loaf lies on the crate in two halves, with a square, empty hole inside.", .8),
"Escaped convict": ("A strong man in wet, striped prison clothes, sitting on an upturned bucket and looking sadly at a broken oar.", "He sits up on the bucket, laughing, one fist in the air, the oar thrown away.", None),
"Corrupt guard": ("A wolfkin man in a prison guard's cap with a sly smile, holding his long coat wide open. Keys, files and rolled rope ladders hang inside it.", "He stands there grumpy, his coat closed, his hands in irons, a heavy iron ball chained to his ankle.", None),
"Giant sea urchin": ("The empty shell of a giant sea urchin on a wooden crate, its violet spines as long as swords and shining like glass.", "Only the round, bare shell is left on the crate, without a single spine.", 1.4),
"Baskets of mussels": ("A wooden sledge with three big baskets, full to the top with fresh blue mussels, red crabs and silver fish.", "The sledge is empty except for one very small red crab.", .9),
"Prisoner in a golden mask": ("A nobleman, a thin man in a worn velvet coat, sitting bent in an armchair. His whole head is locked in a shining mask of solid gold and rubies.", "He sits there without the mask, smiling and rubbing his cheeks.", None),
"Basket of warm laundry": ("A laundry basket as big as a bathtub, heaped with clean blankets and sheets, still hot and steaming.", "The big basket is empty except for one torn sheet.", 1.0),
"Octopus in chains": ("A giant, angry red octopus chained to an iron anchor, tying knots into the guards' spears and swords with its arms.", "The octopus sits free on top of the anchor, a guard's cap on its head, a heap of knotted spears beside it.", 1.6),
"Convicts on one chain": ("Four men in striped prison clothes on one long iron chain, all running wildly in different directions, the chain pulled tight between them.", "The four convicts stand in a neat row, their long chain lying on the ground.", None),
"Jailer freeing a giant": ("An inquisitor, a man in black, unlocks the last chain of a furious giant prisoner twice his size, who already swings an iron ball on his free arm.", "The chain holds fast, and the giant sits beside it and sulks. The inquisitor stares at his empty hands.", 2.0),
"Prison cook with dumplings": ("An angry, stout woman in a cook's apron beside a big iron pot, hurling a grey, stone-hard dumpling, the next one ready in her other hand.", "She beams with pride and holds out a full plate of dumplings.", None),
"Wall of broken rafts": ("Broken rafts, barrels, ropes and bed boards, jammed together into one high, solid wall.", "The wall of broken rafts has a wide gap in it, broken boards lying on each side.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Escaped convict": ('A strong, fit woman with short dark hair, in a wet, striped prison shirt and trousers, sitting on an upturned bucket and looking sadly at a broken oar. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'She sits up on the bucket in her striped prison clothes, laughing, one fist in the air, the oar thrown away. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', None),
 "Corrupt guard": ("A wolfkin woman in a prison guard's cap, shirt and trousers with a sly smile, holding her long coat wide open. Keys, files and rolled rope ladders hang inside it.", "She stands there grumpy in her guard's cap, her coat closed, her hands in irons, a heavy iron ball chained to her ankle.", None),
}
