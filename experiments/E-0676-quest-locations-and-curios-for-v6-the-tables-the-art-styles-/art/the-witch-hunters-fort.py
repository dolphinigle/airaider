# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Dark brick front": "The front of a dark brick fort without windows, with one iron door and a tall smoking chimney at each end. White banners, iron spikes and a heavy chain.",
"Practice yard": "A yard between two dark brick wings, with rows of straw witches on posts and archery targets. Weapon racks, scattered arrows and pointed hats.",
"Prison wagon shed": "A deep brick shed with a row of black wooden wagons, each with barred windows and iron doors. Spare wheels, chains and hanging lanterns.",
"Trap store": ("A low brick cellar with nets, snares and iron traps of every size hanging in neat rows on its walls. Coils of rope, grease pots and a workbench.", "a lantern on the workbench"),
"Long mess hall": ("A very long brick vault with one endless wooden table, a row of tall black hats on pegs and small iron lamps. Tin plates, benches and black soup kettles.", "small iron lamps"),
"Cage hall": ("A high brick hall with three floors of empty iron cages along its walls, from birdcages to cages for giants. Iron stairs, pulleys and chains.", "lanterns hanging between the cages"),
"Silver melting room": ("A hot brick room with a row of small melting ovens, shining bars of silver in stacks and clay moulds for blades. Bellows, tongs and leather aprons.", "the glowing melting ovens"),
"Witch map room": ("A square room panelled in dark wood, one enormous map across its whole back wall, covered with red pins and threads. Iron candle stands, a desk and rolled maps.", "candles on iron stands"),
"Great chimney": ("The foot of a giant round brick chimney, with a burning pit in which magic things melt and rainbow smoke rises. Half-melted wands, iron rakes and heaps of coal.", "the rainbow fire in the pit"),
"Cross-shaped roof": "A flat brick roof in the shape of a cross, with four huge smoking chimneys and dark woods far below. Iron railings, lookout posts and white banners.",
"Vault of magic things": ("A round iron vault with shelves up to its roof, full of chained crystal balls, flying carpets, talking hats and glowing bottles. A thick round steel door.", "the glowing bottles and crystal balls"),
"Heart of the fort": ("A high domed brick hall where four long corridors meet, a giant iron wheel of candles hanging in its middle. Black pillars, white banners and iron doors.", "the giant wheel of candles"),
}
C = {
"Donkey that sneezes gold": ("A sniffling grey donkey with a red nose, chained to a wooden post, a big heap of gold coins below its nose.", "The donkey stands there with a handkerchief tied around its nose. The gold is gone.", 1.2),
"Straw witch with a box": ("A straw witch in a pointed hat, riding a broom on top of a high post, full of arrows. A small locked box is tied to the broom behind her.", "The straw witch rides on alone, a cut string hanging from her broom.", 2.2),
"Unpaid bounty hunter": ("A gloomy, hard-looking woman in a long leather coat, a crossbow on her back, sitting on a trunk with a tall pile of unpaid bills.", "She sits on the trunk with a wide grin, the bills torn into little pieces around her.", None),
"Cage sweeper": ("A green orc woman in a jailer's leather apron, sweeping the inside of a big iron cage. Its door stands wide open behind her.", "She stands behind the locked bars of the cage, her hands in irons, a sour face, the broom beside her.", 1.6),
"Bundle of flying brooms": ("A bundle of witches' brooms floating on a chain above an iron weight, their wood glowing violet and full of golden sparks.", "The chain lies slack around the iron weight, a few broom twigs beside it.", 1.8),
"Crate of crystal balls": ("An open wooden crate with a dozen shining crystal balls in straw.", "The crate is empty except for straw and one cracked ball.", .6),
"Magic lamp in chains": ("A golden magic oil lamp set with big rubies, wrapped in chains on an iron stand, blue smoke curling from its spout.", "The chains lie open on the iron stand. The lamp is gone.", 1.3),
"Chained unicorn": ("A gentle white unicorn on an iron chain. Warm golden light streams from its horn onto a bed of soft straw and blankets before it.", "The unicorn stands without a chain, its head high, its horn shining. The blankets before it are rumpled.", 1.5),
"Melting silver weapons": ("A big iron melting pot over a roaring fire, silver swords and axes sticking out of it, already soft, bent and dripping.", "The fire is out. The pot holds only one smooth, shiny lump of silver.", 1.4),
"Dancing fiddle": ("A red fiddle playing wildly by itself on an iron stand, a crowd of empty iron boots dancing and kicking all around it.", "The fiddle hangs silent on its stand, all its strings broken. The empty boots lie around it.", 1.4),
"Guard under holy light": ("A priest, a man in white, hangs a glowing cross on an armed guard who already wears many. A golden dome of light closes around the guard like a shield.", "All the crosses lie dark on the ground. The dome of light is gone, and the priest bends down to pick them up.", 1.4),
"Huge guard dog": ("A guard dog as big as a pony in a spiked iron collar, growling, a torn boot in its teeth, lashing out with its claws.", "The dog lies on the ground, its chin on its paws, its eyes closed, the torn boot beside it.", 1.1),
"Gate with a giant cross": ("A black iron double gate between two brick posts, held shut by a huge iron bar in the shape of a cross.", "Both wings of the gate stand open between the brick posts, the iron cross leaning against one of them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unpaid bounty hunter": ('A gloomy, ruggedly handsome man with dark stubble, in a long leather coat, a crossbow on his back, sitting on a trunk with a tall pile of unpaid bills.', 'He sits on the trunk with a wide grin, the bills torn into little pieces around him.', None),
 "Cage sweeper": ("A green orc man in a jailer's leather apron over a shirt and trousers, broad and strong, sweeping the inside of a big iron cage. Its door stands wide open behind him.", 'He stands behind the locked bars of the cage, his hands in irons, a sour face, the broom beside him.', 1.6),
}
