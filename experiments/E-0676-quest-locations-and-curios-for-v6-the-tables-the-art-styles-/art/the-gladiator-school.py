# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Gate of stone fighters": "A broken stone gateway between two huge stone gladiators with swords and shields, one of them without a head. Ivy over everything, and fallen blocks.",
"Scratched colonnade": "A long covered walk of old stone columns, its plaster wall full of scratched little pictures of famous fights. Worn benches, broken roof tiles and weeds.",
"Yard of wooden dummies": "A wide sand yard with rows of battered wooden training dummies, broken stone columns all around it. Split wooden shields, straw and water jars.",
"Practice weapon room": ("A barred stone room full of wooden swords, nets, tridents and dented old helmets on hooks. Racks of round shields, leather arm guards and a grindstone.", "a torch on the wall"),
"Fighters' small cells": ("A long dark brick vault with a row of tiny stone cells, each just big enough for a straw bed. Rusty barred doors, clay jugs and hanging shackles.", "torches in iron rings"),
"Barley kitchen": ("A sooty brick kitchen with a row of brick ovens, sacks of barley and hundreds of wooden bowls. Big copper pots, ladles and strings of garlic.", "the fires in the brick ovens"),
"Cracked cold bath": "A round marble bath of green water with a crack through its middle, under a broken dome. Marble columns, stone benches, bronze taps and ferns.",
"Fighters' sickroom": ("A white room with stone beds, shelves of ointment jars and a painted god of healing on its wall. Clean linen, bandage rolls and bronze basins.", "bright bronze oil lamps"),
"Avenue of champions": "A ruined avenue of tall stone columns, on top of each a champion's helmet carved in marble, as big as a hut. Grass, fallen columns and stone wreaths.",
"Beast lift tunnel": ("A wide brick tunnel with empty iron beast cages and a big wooden lift on four thick ropes. Winches, scratched walls, gnawed bones and straw.", "hanging iron lanterns"),
"Arena boss's box": "A rich painted room with red curtains and golden couches, open at the back to the stone seats of an arena. Fruit bowls, marble columns and wine jugs.",
"Crumbling arena": "A round sand arena with broken rows of stone seats rising behind it, grass and small trees growing between them. Rusty gates and tilted flagpoles.",
}
C = {
"Tired gladiator": ("A dragonkin woman in gladiator's leather, slumped on a stone bench, one shoulder bandaged, her helmet in her lap, looking up for help.", "She stands before the bench with a broad smile, her helmet under her arm and her sword held high.", None),
"Arena boss": ("A big orc woman in a gold-trimmed toga, sitting on a stone block and polishing iron balls on chains with a cloth, a whip in her belt.", "She sits there red with anger, her arms chained tightly around the biggest iron ball in her lap.", None),
"Champion's golden dumb-bell": ("A dumb-bell on two stone rests, its two balls of solid shining gold as big as pumpkins.", "Only the two stone rests are left, each with a deep dent.", .75),
"Old arena lion": ("A big old lion with a grey mane, lying on the ground, a small golden treasure box between its paws.", "The old lion lies there purring, its chin on its paws. The box is gone.", .7),
"Silver rose bush": ("A rose bush of pure shining silver, grown right through an old gladiator's helmet.", "Only the bare brown stem of the bush is left in the old helmet.", .8),
"Jars of olive oil": ("A wooden rack with three tall clay jars, full to the brim with golden olive oil.", "The wooden rack is empty, with a few golden drops on it.", 1.0),
"Champion's golden belt": ("A white marble body without head or arms on a low base, wearing a champion's wide golden belt, laced up tight.", "The marble body stands there without its belt, the old laces at its foot.", 1.5),
"Pot of barley porridge": ("A big copper pot of thick, steaming barley porridge on a low brick stove, a jar of honey beside it.", "The copper pot on the stove is scraped clean, and the stove is cold.", 1.0),
"Old fighting teacher": ("An old man with an eyepatch, knocking the whip out of the hand of a straw dummy dressed as a slaver with a clever stroke of his wooden sword.", "He bows with a satisfied smile. The straw slaver lies in two halves beside him.", None),
"Swinging spiked sandbags": ("Four heavy sandbags full of iron spikes, swinging to and fro on ropes from a high wooden frame.", "The four spiked sandbags lie still on the ground beside the bare wooden frame.", 2.1),
"Gladiator with iron gloves": ("A huge gladiator, banging together two spiked iron gloves as big as buckets. An elf man in a feathered hat is still lacing them up for him.", "The laces of both iron gloves are tied together in one knot. The huge gladiator tugs at them in vain with a red face.", None),
"Spinning training dummy": ("A wooden training dummy spinning wildly on its post, two iron balls whirling from its arms on long chains.", "The wooden dummy stands still, its two iron balls hanging straight down.", 1.3, "figure"),
"Wall of old shields": ("A high wall of rusty old shields, nailed together between two stone pillars.", "The middle shields lie on the ground, with a wide gap in the wall between the pillars.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired gladiator": ("A dragonkin man, lean and athletic, in gladiator's leather, slumped on a stone bench, one shoulder bandaged, his helmet in his lap, looking up for help.", "A dragonkin man, lean and athletic, in gladiator's leather, one shoulder bandaged, stands before a stone bench with a broad smile, his helmet under his arm and his sword held high.", None),
 "Arena boss": ('A big orc man with a shaved head and a short black beard, in a gold-trimmed toga, sitting on a stone block and polishing iron balls on chains with a cloth, a whip in his belt.', 'A big orc man with a shaved head and a short black beard, in a gold-trimmed toga, sits on a stone block, red with anger, his arms chained tightly around the biggest iron ball in his lap.', None),
}
