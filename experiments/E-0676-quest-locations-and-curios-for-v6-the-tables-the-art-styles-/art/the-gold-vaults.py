# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Bronze cave gate": ("A high cave of smooth rock whose back wall is one arched bronze gate, covered with round bolts as big as shields. Bronze pillars, big cogwheels and stone dragons.", "bronze fire bowls beside the gate"),
"Waiting hall": ("A long hall of dark polished marble with stone benches and red ropes on golden posts, leading to a row of small barred counters. Golden ceiling ribs and palms in pots.", "golden hanging lamps"),
"Weighing room": ("A round stone room with golden scales on stepped shelves all around it, from tiny ones up to one as big as a cart. Rows of brass weights and velvet trays.", "small lamps on the shelves"),
"Pawn store": ("A narrow, very high room with shelves full of pawned things, such as harps, boots, crowns and a stuffed bear, a paper label on each. Ladders and baskets on ropes.", "a lantern on a long chain"),
"Strongbox corridor": ("A low, endless rock corridor whose walls are made of thousands of little square bronze doors. Small keyholes, brass rails and low stools.", "round white lamps on the ceiling"),
"Coin slide hall": ("A tall granite hall where gold coins slide down a maze of stone channels and drop into round basins. Bronze sieves, wooden shovels and full sacks.", "oil lamps along the channels"),
"Contract archive": ("A deep vault with walls full of round holes, a rolled contract with a red seal in every one. Ladders on rails, a stone table and baskets of scrolls.", "green glass lamps on the ladders"),
"Vault guards' armoury": ("A square stone room with gilded armour standing in lit niches, and golden halberds in long straight rows. Horned helmets, shields and red cloaks.", "the lamps in the niches"),
"Unfinished vault": ("A half-dug hall with wooden scaffolding and rough pillars still growing out of the raw rock. Pickaxes, wheelbarrows and heaps of rubble.", "a few work lamps"),
"Vault with a moat": ("A dark cave with a ring of still black water around a round bronze tower, its little drawbridge pulled up. Smooth rock walls and heavy chains.", "torches mirrored in the water"),
"Hall of open chests": ("A long golden marble hall with rows of open treasure chests on wide steps, so full of gold that the ceiling shines. Jewelled cups, crowns and golden pillars.", "the glitter of the gold, and lamps"),
"Great bank vault": ("A giant round steel vault door, thicker than a wagon is long, standing open before a glowing room of stacked gold bars. Huge bolts, cogwheels and steel ribs.", "the golden glow of the open vault"),
}
C = {
"Pawned knight": ("A lady knight in full armour, sitting on a low shelf with a price label on her wrist, reaching out for help.", "She stands beside the empty shelf with her helmet under her arm and tears the paper label in two, laughing.", None),
"Burglar in a chest": ("A catfolk woman in dark clothes with a climbing hook on her belt, kneeling inside a big open chest, gold up to her elbows.", "The big chest is chained nearly shut, her sour face and roped hands looking out from under the lid.", 1.3),
"Cart of gold bars": ("A low iron cart on four wheels, neatly stacked with shining gold bars, a few of them scratched and grey underneath.", "Only three scratched bars of grey lead are left on the iron cart.", .9),
"Chest in a chest": ("A big open chest with a smaller open chest inside it, and in that one a little locked box, held by thick crossed chains.", "The two open chests stand one inside the other, cut chains hanging over their edges, and the box is gone.", .9),
"Strongbox with golden moss": ("A chest-high old iron strongbox, completely overgrown with thick, softly shining moss of pure gold.", "The iron strongbox is bare and rusty, with a few golden crumbs of moss in its corners.", .8),
"Shelf of pawned violins": ("A wide wooden shelf full of fine polished violins, lutes and flutes, a paper label on each.", "Only one broken lute without strings is left on the wide wooden shelf.", 1.4),
"Diamond in glass block": ("A block of thick clear glass on a stone stand, a sparkling diamond as big as a fist in its middle.", "A heap of glass splinters lies on the stone stand, and the diamond is gone.", 1.3),
"Bath of warm coins": ("A golden bathtub full of gold coins, with pillows at one end and a small glowing coal stove under it, warm air trembling above.", "The stove is out, and the gold coins in the tub are dull, with a deep hollow where somebody has lain.", 1.0),
"Unpaid vault guard": ("A sulking vault guard in gilded armour, turning his empty purse inside out, his halberd thrown on the ground.", "He sits there in his shirt with folded arms and a stubborn face, his gilded armour in a heap beside him.", None),
"Chest with green gas": ("A closed iron-bound treasure chest, thick green gas shooting out of its big keyhole in a long jet.", "The keyhole of the closed chest is plugged with grey clay, and the green gas is gone.", .8),
"Clerk feeding a guard statue": ("A strict elf woman in round glasses, dropping gold coins into a slot in the chest of a big golden guard statue, which already lifts its huge axe.", "A brown lump fills the statue's slot. It stands stiff with its axe on the ground, the elf woman staring at her coin.", 1.6),
"Clockwork guard dragon": ("A golden clockwork dragon as big as a horse, a key turning in its back, snapping with steel jaws.", "The golden dragon stands still with its jaws shut and its head hanging, the key on the ground.", 1.4),
"Grumpy giant padlock": ("A round bronze vault door in a stone frame, held shut by a person-sized golden padlock with a grumpy face around its keyhole.", "The golden padlock hangs wide open, looking very surprised, and the round bronze door stands open in its frame.", 2.0, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Pawned knight": ('A human man, a broad-shouldered knight with a short dark beard, in full armour, sitting on a low shelf with a price label on his wrist, reaching out for help.', 'A human man, a broad-shouldered knight with a short dark beard, in full armour, stands beside the empty low shelf with his helmet under his arm and tears a paper price label in two, laughing.', None),
 "Burglar in a chest": ('A catfolk man, lean and strong, in dark clothes with a climbing hook on his belt, kneeling inside a big open chest, gold up to his elbows.', 'A big chest is chained nearly shut, the sour face and roped hands of a lean, strong catfolk man in dark clothes looking out from under the lid.', 1.3),
}
