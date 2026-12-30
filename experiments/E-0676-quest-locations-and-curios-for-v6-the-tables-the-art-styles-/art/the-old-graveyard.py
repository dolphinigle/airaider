# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Roofed graveyard gate": "A small wooden gate with a thatched roof in a low mossy stone wall, a lantern burning under it. Crooked gravestones behind the wall, ivy and a wooden bench.",
"Crooked gravestones": "A crowded field of crooked, mossy gravestones under an old stone church with a pointed tower. A heap of earth beside every open grave, spades stuck in it, and iron crosses.",
"Giant yew": "An enormous old yew tree that has grown around a dozen gravestones and holds them fast in its trunk and roots. Dark needles, red berries and grave candles.",
"Gravedigger's yard": "A long open wooden shed with rows of spades, ladders and coils of rope, plain new coffins stacked up beside it. A wheelbarrow, planks and blank gravestones.",
"Under the church wall": "The long side of an old stone church with pointed windows, a row of worn gravestones leaning against its wall. Buttresses, stone gargoyles and a rain barrel.",
"Little village church": ("A small whitewashed village church with blue painted benches, a wooden balcony and one round window. A plain wooden altar, a pulpit and jugs of wild flowers.", "candles in brass holders"),
"House of painted skulls": ("A low stone room with wooden shelves full of old skulls, each of them painted with flowers and green leaves. Stacked leg bones, wreaths and paint pots.", "small red grave lights on the shelves"),
"Corner of the rich": "A quiet corner of a graveyard with iron fences and small, fine family tombs of pale stone under weeping willows. Stone urns, carved wreaths and rose bushes.",
"Sunken graves": "The lowest end of a graveyard, where gravestones and iron crosses lean in still black water. Reeds, dead trees and a floating coffin lid.",
"Pumpkin field": "A field of fat orange pumpkins behind an old graveyard wall, with bare trees and a crooked scarecrow. Curling vines, a wooden cart and the tips of gravestones.",
"Great open grave": "A huge hole where half of a graveyard has fallen in, with wooden coffins sticking out of its earthen sides. Tilted gravestones on its rim, torn roots and broken fences.",
"Broken-winged angel": "A giant stone angel with broken wings on a low hill, a wide ring of open graves around its feet. Heaps of earth, crooked gravestones and the pieces of its wings.",
}
C = {
"Miser's skeleton": ("A skeleton sitting against its own gravestone, its whole rib cage stuffed full of shining gold coins.", "The skeleton sits against its gravestone with a clean, empty rib cage.", .9),
"Hands with a box": ("A small mound of grave earth with two bony hands reaching out of it, holding on tightly to a little iron box.", "The two bony hands stick out of the mound of earth, open and empty.", .7),
"Tired gravedigger": ("A broad-shouldered man in muddy work clothes, slumped on a heap of earth, worn out, leaning on his spade.", "He stands on the heap of earth with the spade over his shoulder and a broad grin.", 1.1),
"False widow": ("A catfolk woman in a black dress and veil, sobbing loudly on a bench with one sly eye open, while she fills her handbag with silver candlesticks.", "She sulks on the bench, a big funeral wreath stuck around her arms, her wrists bound with black ribbon, her veil crooked.", None),
"Split yew trunk": ("A thick old yew trunk split open by lightning, its blood-red wood glowing and shimmering like silk.", "Only a short stump and a heap of bark and splinters are left.", 1.6),
"Basket of black handkerchiefs": ("A big wicker basket heaped with neatly folded black silk handkerchiefs.", "The wicker basket is empty except for one very wet handkerchief over its rim.", .6),
"Angel with a golden harp": ("A grey stone angel sitting on a block of marble and playing a small harp of shining gold.", "The stone angel sits on its block of marble with empty hands.", 1.7),
"Pumpkin full of soup": ("A giant hollow pumpkin standing on glowing hot stones, full of steaming orange soup, with wooden spoons on its rim.", "The hollow pumpkin is scraped out to the last drop, the spoons lie in it, and the stones are cold and grey.", .9),
"Dog on a skeleton": ("A big shaggy village dog wagging its tail, sitting on a helpless skeleton guard and gnawing happily at its leg bone. The guard's sword lies out of reach.", "The dog stands beside a heap of loose bones with pricked ears, a shin bone in its mouth.", .8),
"Rib-throwing skeleton": ("A furious skeleton sitting on a gravestone, a gap in its rib cage, hurling one of its own ribs. It is already pulling out the next one.", "The skeleton sits on the gravestone with folded arms, all its ribs back in place.", 1.3),
"Grave bell": ("A gravestone with a little brass bell ringing wildly on top. Bony hands are breaking out of the earth before it.", "The little bell on the gravestone hangs still, and the earth before it is smooth.", 1.1),
"Headless horseman": ("A tall man without a head, in a long black riding coat and spurred boots, swinging his sword in a wide stroke at neck height.", "He bows politely, a grinning pumpkin for a head, his sword in its sheath.", None),
"Rusty graveyard gate": ("A high iron graveyard gate, red with rust, shut between two stone posts with stone skulls on top. A thick chain holds its two wings together.", "Both wings of the gate stand wide open between the stone posts. The chain lies on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired gravedigger": ('A strong, freckled woman with a thick brown braid, in muddy work clothes, slumped on a heap of earth, worn out, leaning on her spade.', 'A strong, freckled woman with a thick brown braid, in muddy work clothes, stands on the heap of earth with the spade over her shoulder and a broad grin.', 1.1),
 "False widow": ('A catfolk man in a black mourning suit, sobbing loudly on a bench with one sly eye open, while he fills his top hat with silver candlesticks.', 'A catfolk man in a black mourning suit sulks on the bench, a big funeral wreath stuck around his arms, his wrists bound with black ribbon, his top hat crooked.', None),
}
