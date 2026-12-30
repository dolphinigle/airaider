# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Long galley quay": "A long quay of worn stone with a row of big wooden rowing ships behind it, their oars standing up like a forest. Mooring posts, coils of rope and iron rings.",
"Towers of cages": "Iron and wooden cages stacked into crooked towers as high as houses beside harbour water. Ropes, straw, padlocks and a wooden loading crane.",
"Chain hills": "A harbour yard with hills of rusty chain as high as houses, iron hooks on wooden cranes above them. Heaps of shackles, wheelbarrows and old anchors.",
"Harbour chain towers": "The mouth of a harbour, with two fat round stone towers and a giant iron chain stretched between them over the water. Barnacles, seaweed and arrow slits.",
"Oar maker's shed": ("A long wooden shed with hundreds of oars leaning on its walls, tree trunks half shaved into new ones. Workbenches, drawknives and heaps of curly shavings.", "oil lanterns hanging from the beams"),
"Dry dock": "A deep empty stone basin with a whole wooden galley standing in it on props, its belly green with weed. Ladders, puddles, scrapers and tar buckets.",
"Traders' counting house": ("A tall wood-panelled room with a row of high writing desks, shelves of ship models and a sea map as big as a sail. Ledgers, coin scales and iron chests.", "brass lamps on the desks"),
"Galley rowing deck": "A long low wooden deck with two rows of rowing benches, oars as thick as trees and a big drum at its end. Foot chains, water buckets and heavy beams.",
"Galley cargo hold": ("The dark belly of a wooden galley, its curved ribs like a whale's, packed with crates, clay jars and sacks. Rope nets, barrels and a steep ladder.", "a swinging ship's lantern"),
"Ship's prison": ("A low wooden ship's hold divided by iron bars, with shackles on every beam. Straw, tin bowls, wooden buckets and a heavy grating in the roof.", "light falling through the grating above"),
"Great ship hall": ("A stone hall as high as a cathedral, with a new wooden galley standing in it on a ramp down to the water. Scaffolding, cranes and stacked timber.", "big iron baskets of fire"),
"Black flagship deck": "The broad deck of a black wooden galley with red sails, a golden throne at its stern and lanterns shaped like cages. Black railings, thick ropes and coiled chains.",
}
C = {
"Galley rower": ("A huge orc man with enormous arms, sitting bent and tired on a wooden rowing bench, one foot chained to it.", "He stands beside the bench with a wide grin, an oar over his shoulder, the broken chain on the ground.", None),
"Slave trader": ("A wolfkin woman in rich furs and gold chains, sitting on a small iron cage and ticking off a long paper list with a cold smile.", "She sits on the cage with a sour face, shackled hand and foot, a price tag around her neck.", None),
"Hollow mooring post": ("A fat iron mooring post with its cap screwed on crookedly, gold coins shining in the gap.", "The iron cap lies beside the mooring post, which is hollow and empty.", .8),
"Heap of wood shavings": ("A heap of curly wood shavings as high as a person, the corner of a small locked box sticking out near the bottom.", "The wood shavings are spread out flat, and the box is gone.", 1.0),
"Jewel starfish": ("A dried giant starfish with knobs like red and blue jewels, stuck fast to an old upright iron anchor.", "The old iron anchor is bare, with a pale star-shaped mark on it.", 1.4),
"Rolls of sailcloth": ("A wooden rack with thick rolls of red and white sailcloth.", "The wooden rack is bare, one long red thread hanging from it.", 1.1),
"Golden ship's compass": ("A shining golden compass as big as a soup plate, set into the top of a carved wooden stand.", "The carved wooden stand has a round empty hole in its top.", 1.1),
"Pot of mussels": ("A big black pot of mussels steaming over a driftwood fire, a loaf of bread beside it.", "Only empty black shells are left in the pot, over cold ashes. The bread is gone.", .8),
"Anchor over a guard boat": ("A huge iron anchor hanging from a small wooden crane on one frayed rope, right above a black guard boat with spears and shields in it.", "The iron anchor sits between the two halves of the broken black boat.", 2.0),
"Wild ship's winch": ("A wooden ship's winch spinning wildly on its post, its long heavy bars sweeping around in a blur.", "The winch stands still, a thick rope wound tightly around its long bars.", 1.1),
"Monkey with a bell": ("A little ship's monkey in a red vest, sitting on a barrel and swinging a brass alarm bell over its head, its mouth wide open.", "The monkey sits on the barrel and claps its hands. The bell lies on the ground.", 1.2),
"Spiked boarding bridge": ("A wooden boarding bridge on a tall post, slamming down on its rope, a long iron spike under its tip.", "The wooden bridge lies still beside its post, its spike stuck deep in the ground.", 2.0),
"Wall of cages": ("A wall of iron cages, stacked two high and chained together, all of them padlocked.", "One of the lowest cages in the wall stands open, front and back, a way straight through it.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Galley rower": ('An orc woman, tall, fit and beautiful, with strong arms and a red ponytail, in a short linen top and trousers, sitting bent and tired on a wooden rowing bench, one foot chained to it.', 'An orc woman, tall, fit and beautiful, with strong arms and a red ponytail, in a short linen top and trousers, stands beside a wooden rowing bench with a wide grin, an oar over her shoulder, the broken chain on the ground.', None),
 "Slave trader": ('A wolfkin man, tall and in his prime, in rich furs and gold chains, sitting on a small iron cage and ticking off a long paper list with a cold smile.', 'A wolfkin man, tall and in his prime, in rich furs and gold chains, sits on a small iron cage with a sour face, shackled hand and foot, a price tag around his neck.', None),
}
