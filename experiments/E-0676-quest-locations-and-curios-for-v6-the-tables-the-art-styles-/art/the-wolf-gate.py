# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Overgrown hill road": "The foot of an old paved road that winds up a green hill to broken town walls, with toppled milestones along it. Thorn bushes, young birches and wild flowers.",
"Stone wolf gate": "A town gate carved as a huge snarling wolf's head of grey stone, the road running in between its teeth, one of its round eyes missing. Broken walls, grass in the cracks and hanging hides.",
"Street of den houses": "A street of old stone houses, their doors and windows stuffed with earth and branches, leaving one round den hole in each. Sagging roofs, bones and wolf skulls on poles.",
"Hide-hung market hall": "An old market hall of wide stone arches, with brown hides hung between them as walls. Broken market stalls, fur beds and drying racks.",
"Ivy stair lane": "A lane of broad crooked stone steps climbing between walls completely covered with ivy, a bent iron lamp post at its foot. Old doors and cracked flower pots.",
"Broken wine cellar": "A long brick cellar with its vault fallen in, sunlight and young trees standing between giant split wine barrels. Heaps of bricks, ferns and rusty hoops.",
"Tanners' church": ("A small stone church with empty windows, deer hides stretched to dry on wooden frames between its pillars. Broken benches, tubs and scraping knives.", "tallow candles on the old altar"),
"Crooked clock square": "A small square below a leaning stone clock tower without hands, a giant stork's nest on its roof. Old crooked houses, a dry well and broken shutters.",
"Broken round tower": "The inside of a round stone tower, its winding stair broken off halfway up, with a small tree growing in a window. Fallen blocks, birds' nests and empty beam holes.",
"Broken town wall": "The top of an old town wall, half of its battlements broken off, two giant stone wolf ears rising behind it. Grass tufts, fallen blocks and hide flags.",
"Roofless town hall": "A great marble town hall without a roof, hides stretched over it like sails, with a fire of church benches below the high council seats. Toppled statues and old banners.",
"Inside the wolf's head": ("A dark round hall inside a giant stone wolf's head, one empty round eye and rows of giant teeth open to the outside. Furs, bones and painted wolves.", "daylight through the empty eye and the teeth"),
}
C = {
"Chewed treasure chest": ("A big iron-bound treasure chest with deep tooth marks all over it, gold coins shining through a hole bitten in its side.", "The lid of the chewed chest is open, and there is nothing in it.", .8),
"Rusty stove with box": ("A rusty iron stove with a short crooked pipe, a small box with a golden lock shining behind the bars of its door.", "The door of the rusty stove hangs open, with nothing inside but old ash.", 1.2),
"Archer in an oven": ("A round brick oven, and a catfolk woman with a sooty face hiding inside it, peering anxiously out of its opening.", "She sits on the edge of the oven, sooty and grinning, a bow over her shoulder.", 1.3),
"Traitor with town key": ("A smug man in a councillor's velvet coat, sitting on the step of a wooden pillory with a big iron town key and a fat purse.", "He stands locked in the pillory by his neck and both wrists, sighing, with the big key lying just out of reach.", 1.8),
"Fallen wolf's eye": ("A huge ball of glowing yellow amber, a stone wolf's eye with a black slit in it, set in a ring of broken grey stone.", "Only the ring of broken stone is left, with a few yellow crumbs in it.", .8),
"Shelf of old cheese": ("A tall wooden shelf full of huge round cheeses with green rinds, one of them cut open and golden yellow inside.", "The shelf is empty, with round marks in its dust.", 1.7),
"Dancing clock figures": ("A little king and queen of pure gold with ruby crowns, turning in a dance on a high iron stand with cogwheels.", "The iron stand with its cogwheels is empty.", 1.5),
"Bell full of honey": ("A cracked bronze church bell, standing upside down on two wooden blocks and full of honeycombs. Golden honey runs slowly out of its crack.", "The bell is empty, with only a few crumbs of wax in its crack.", 1.1),
"Rack of silver swords": ("An old weapon rack in thick ivy, its silver swords glowing white. On the board above them a slain wolf is painted.", "The rack is empty under its painted board, with torn ivy hanging from it.", 1.7),
"Angry stone mayor": ("A furious stone statue of a fat mayor with a chain of office, come to life and hurling cobblestones from a big heap beside him.", "The stone mayor stands there with a gracious smile and folded hands, the heap of cobblestones beside him.", 1.4),
"Howling bellows": ("Giant leather bellows on a wooden stand, puffed up fat with air, a big brass horn at their end that blares with all its might.", "The bellows hang flat and limp on their stand, with a hole in the leather.", 1.4),
"Whirling clock hand": ("The long, sharp iron hand of a tower clock on top of a wooden post, whirling round and round like a scythe, so fast that it blurs.", "The iron clock hand stands still on its post, a stone stuck fast in its joint.", 1.3),
"Door of stone teeth": ("A grey stone doorway carved like a wolf's mouth, its two rows of long stone teeth shut tight.", "The stone wolf's mouth stands wide open, with room to walk through between its teeth.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Archer in an oven": ('A round brick oven, and a catfolk man with a sooty face hiding inside it, peering anxiously out of its opening.', "A catfolk man in an archer's tunic and trousers sits on the edge of a round brick oven, sooty and grinning, a bow over his shoulder.", 1.3),
 "Traitor with town key": ("A smug, beautiful human woman with sleek, chin-length black hair, in a councillor's velvet gown, sitting on the step of a wooden pillory with a big iron town key and a fat purse.", 'A human woman with sleek, chin-length black hair, in a velvet gown, stands locked in a wooden pillory by her neck and both wrists, sighing, with a big iron key lying just out of reach.', 1.8),
}
