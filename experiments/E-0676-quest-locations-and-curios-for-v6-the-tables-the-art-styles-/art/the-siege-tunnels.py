# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Tunnel mouth": "A dark tunnel mouth framed with thick logs in a bank of brown earth, the towers of a castle high above it. Wheelbarrows, shovels and heaps of clay.",
"Timbered tunnel": ("A long, low tunnel through brown clay with a frame of rough timber at every step. Leaning pickaxes, a wooden cart and roots in the ceiling.", "a small oil lamp on every frame"),
"Bucket chain shaft": ("The bottom of a deep square shaft of earth and planks, where an endless chain of buckets full of earth climbs towards a small patch of sky. A big wooden winding wheel and ladders.", "lanterns on the planks"),
"Wheelbarrow beds": ("A low clay cave with two rows of wheelbarrows made up as beds, each with a blanket and a pillow. Muddy boots, helmets and tin mugs.", "candles on the clay ledges"),
"Caved-in tunnel": ("A wide clay tunnel where a whole castle tower has broken through the roof. Its battlements and flagpole stick out of a slope of earth, among snapped props and stone blocks.", "lanterns on the props"),
"Tunnel under the moat": ("A tunnel of wet planks where water drips through the ceiling in curtains, into long rows of buckets. Green slime, bulging boards and wooden pumps.", "lanterns under tin hoods"),
"Listening room": ("A small round clay room with big copper ear trumpets stuck in its walls on all sides. Padded stools, felt slippers and coiled copper pipes.", "one shaded candle lamp"),
"Tunnel through the graves": ("A tunnel dug right through an old graveyard, the ends of wooden coffins and a few bones sticking out of its earth walls. Timber props and tangled roots.", "lanterns on the coffin ends"),
"Gunpowder cave": ("A smooth clay cave with powder barrels stacked up to its roof behind hanging wet blankets. Coils of fuse, buckets of sand and wooden shovels.", "lamps behind thick glass"),
"Broken castle larder": ("A vaulted castle larder with a ragged hole broken through its brick wall. Hams and cheeses on hooks, wine barrels and half-plundered shelves.", "a lantern on a ham hook"),
"Giant drill cave": ("A high rock cave filled by a giant wooden drill with an iron tip as big as a house. Two huge treadwheels, thick beams and iron cogs.", "torches on the beams"),
"Propped-up castle": ("A vast clay cave under a castle, whose huge stone foundations stand on a forest of thin wooden props. Powder barrels, ladders and cracked cellar walls.", "many small lanterns on the props"),
}
C = {
"Broken wishing well": ("The round stone bottom of an old wishing well, standing there like a stone barrel, gold coins shining through a crack in its side.", "The round stone well has a wide hole in its side, dark and empty.", 1.1),
"Row of lunch boxes": ("A low wooden shelf with seven tin lunch boxes, all alike, except that one of them has a heavy little lock.", "Six tin lunch boxes stand on the low shelf, with an empty place in the row.", .8),
"Embarrassed engineer": ("An elf woman in an engineer's leather coat, sitting on a crate and blushing over a drawn plan of a tunnel that runs in a circle.", "She sits on the crate and laughs, the plan rolled up under her arm and a pencil behind her ear.", None),
"Saboteur with a bomb": ("A dragonkin man dressed in black, sitting on the edge of a tall wicker basket and tying a long fuse to a round black bomb.", "He is stuck in the basket like a folded chair, only his feet, his roped hands and his sour face looking out.", None),
"Block of blue clay": ("A wooden sledge with a big block of smooth, sky-blue clay on it, softly glowing.", "The wooden sledge is empty except for a few blue smears.", .7),
"Rack of new shovels": ("A long wooden rack with a row of shining new shovels and pickaxes.", "The long wooden rack is bare.", 1.0),
"Golden candlestick": ("A tall candlestick of pure gold with five arms and burning candles, standing on an old barrel, dripping with cheap wax.", "Only a ring of old wax is left on top of the barrel.", 1.3),
"Bed in an earth cart": ("A digger's wooden cart made into a soft bed, with thick pillows and a red quilt. A steaming mug of cocoa stands on a box beside it.", "The pillows in the cart are pressed flat, the red quilt hangs out, and the mug on the box is empty.", .8),
"Giant mole in harness": ("A giant black mole in an army harness, chained to a post, furiously tearing a soldier's blue coat to pieces with its huge claws.", "The giant mole sits there free, a soldier's blue hat on its head. Harness and chain lie on the ground.", 1.3),
"Burning fuse on reel": ("A powder keg and a big wooden reel of burning fuse, which whips around wildly and throws showers of sparks and fire.", "The reel and the powder keg stand there quietly, the fuse between them cut and dead.", 1.2),
"Soldier loading a cannon": ("A wolfkin woman in a soldier's blue coat pushing an iron ball into the mouth of a fat cannon, a heap of balls beside her.", "The ball sticks fast, halfway out of the cannon, and she pulls at it in vain.", 1.0),
"Wild digging machine": ("An iron digging machine on wheels, six sharp shovels whirling at its front, steam hissing and earth flying.", "The iron machine stands still, its six shovels stopped, a thick iron bolt stuck between its cogs.", 1.1),
"Stubborn pit pony": ("A shaggy brown pony harnessed to a cart full of earth, its legs braced stubbornly and its head down.", "The shaggy pony has pulled its cart aside and stands munching a carrot, the way beside it free.", 1.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Embarrassed engineer": ("An elf man, handsome, with tousled dark hair, in an engineer's leather coat, sitting on a crate and blushing over a drawn plan of a tunnel that runs in a circle.", 'He sits on the crate in his leather coat and laughs, dark hair tousled, the plan rolled up under his arm and a pencil behind his ear.', None),
 "Saboteur with a bomb": ('A dragonkin woman in a black jacket and black trousers, sitting on the edge of a tall wicker basket and tying a long fuse to a round black bomb.', 'She is stuck in the basket like a folded chair, only her feet, her roped hands and her sour face looking out.', None),
}
