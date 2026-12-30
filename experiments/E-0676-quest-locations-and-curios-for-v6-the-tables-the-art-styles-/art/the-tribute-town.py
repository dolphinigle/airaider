# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Welcome gate": "A small stone town gate hung with red flags, a big wooden dragon painted in gold above it. Flower garlands, scorched beams and round lanterns.",
"Scorched roof street": "A hill town street of timber houses with burned and patched roofs, a water barrel beside every door. Ladders, crooked chimneys and flower boxes.",
"Fire bucket square": "A little square around a stone well, with hundreds of red fire buckets hanging in rows on the house walls. Ladders, hoses and scorched timber houses.",
"Tribute wagon yard": "A walled yard with a row of wooden wagons heaped with golden plates, bells and candlesticks. Red ribbons, ropes and stable doors.",
"Tribute counting room": ("A room panelled in dark wood with long tables, brass scales and shelves full of fat money bags up to the ceiling. Iron-bound chests and heaps of coins.", "green glass lamps on the tables"),
"Town hall": "A high wooden hall with rows of benches, a mayor's tall chair, and a hole burned through its painted ceiling. Carved pillars, red flags and charred beams.",
"Cattle pens": "Rows of empty wooden pens, decorated with flower garlands and heaps of fresh hay. Water troughs, cowbells on hooks and scorched barns.",
"Roofless tavern": "A cosy tavern that has lost its roof and upper floor, with its bar and tables under the open sky. Charred beams, barrels and a brick fireplace.",
"Straw soldier field": "A field below a town wall with long rows of straw soldiers in old helmets. Wooden spears, painted shields and scorched haystacks.",
"Festival dragon yard": "A carpenter's yard with a huge wooden parade dragon on wheels, half painted red and gold. Paint pots, ladders, planks and paper lanterns.",
"Gold square": "The main square of a town, with gold heaped up as high as a house under a scorched clock tower. Golden cups, chests and patched timber houses.",
"Dragon's landing hill": "A bare hilltop with a giant stone table, in a ring of tall burning torches. Claw marks, gnawed cattle bones and flower garlands.",
}
C = {
"Tax chest": ("A big red chest with three heavy padlocks, so full that gold coins stick out of the slot in its lid.", "The lid of the red chest stands open, and it is empty.", .75),
"Tribute scales": ("A tall pair of brass scales with a small locked box in one pan and an alarm bell hanging above it.", "A small cloth bag lies in the pan where the box was, and the scales are level.", 1.2),
"Princess with a sword": ("A fierce grown princess in a pink gown, a big gift ribbon around her waist, sitting on a crate with a sword on her knees.", "She sits on the crate with a wild grin, the ribbon torn off and the sword over her shoulder.", None),
"Dragon's tax collector": ("A stern woman in black with golden glasses and a golden dragon brooch, shaking the last coins out of a clay pig into a huge money sack.", "She stands in the money sack, tied tightly around her chest, her wrists roped together and her glasses crooked.", None),
"Heap of dragon dung": ("A big steaming heap of old straw and dark earth with yellow crystals glittering in it, a shovel beside it.", "The heap of straw and earth is dull and dug over, without a single crystal, the shovel stuck in its side.", 1.0),
"Silk dragon banners": ("A long wooden rack hung with banners of shining red silk, big dragons embroidered on them in gold thread.", "The long wooden rack is empty.", 1.4),
"Golden dragon with bells": ("A small golden dragon with ruby eyes on a round table, a ring of little silver bells on a string around it.", "Only the ring of little silver bells is left on the round table.", 1.1),
"Pot of burn ointment": ("A big clay pot of thick green ointment on a stool, with a basket of clean white bandages beside it.", "The pot is scraped clean, and the basket is empty.", .9),
"Sheep full of pepper": ("A straw sheep stuffed with red hot peppers. A greedy green drake, a small dragon, has just bitten into it, and smoke shoots out of its ears.", "Only straw and a few red peppers are left. The green drake lies on its back with its tongue hanging out.", 1.3),
"Frightened tribute cows": ("Three fat cows with flower wreaths, tied to one wooden post, their eyes wide with fear, kicking out wildly with their hooves.", "The three cows lie side by side, chewing, their flower wreaths a little crooked.", 1.1),
"One-man welcome band": ("A sweating man with a drum on his back, cymbals on his knees and a trumpet at his lips, blowing with fat cheeks.", "He sits on his drum and wipes his forehead, the trumpet in his lap.", None),
"Giant mousetrap": ("A wooden mousetrap as big as a bed with a lump of cheese on it, its heavy iron bar snapping down.", "The iron bar of the giant mousetrap lies still, and its broken spring lies beside it.", .9),
"Worried mayoress": ("A small round woman with a heavy golden chain, standing with spread arms before a closed wooden gate between two posts. She looks worried.", "The gate stands wide open. The woman stands beside it, waving a white handkerchief.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Princess with a sword": ('A fierce grown man, a handsome prince in a pink silk suit, a big gift ribbon around his waist, sitting on a crate with a sword on his knees.', 'A grown man, a handsome prince in a pink silk suit, sits on a crate with a wild grin, a torn gift ribbon on the ground and a sword over his shoulder.', None),
 "Dragon's tax collector": ('A stern, handsome man with neat dark hair, in black with golden glasses and a golden dragon brooch, shaking the last coins out of a clay pig into a huge money sack.', 'A stern, handsome man with neat dark hair, in black, stands in a huge money sack tied tightly around his chest, his wrists roped together and his golden glasses crooked.', None),
}
