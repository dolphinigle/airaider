# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Sand road at low tide": "A wide road of wet sand between weathered wooden poles, leading across the sea floor to a tall white abbey on a rock. Tide pools, seaweed and stranded shells.",
"Abbey harbour": "A narrow harbour between two high rock walls, its wooden landing stages standing high and dry on long legs over the mud. Fishing boats lying on their sides, nets and iron rings.",
"Pilgrims' inn street": "A narrow crooked cobbled street of old stone inns and shops, climbing up to a white abbey. Big painted signs with pictures of fish and jugs, walking staffs and wooden benches.",
"Stair between the walls": "The foot of a giant stair between two sheer white walls, stone arches crossing high above it. Narrow windows, iron lanterns and tufts of grass in the cracks.",
"Egg kitchen": ("A warm stone kitchen with a huge open fireplace and baskets full of eggs. Copper pans with handles as long as spears, whisks and big mixing bowls.", "the fire in the fireplace"),
"Monks' dining hall": ("A long stone hall with a wooden roof like an upturned ship, and two rows of bare tables set with wooden bowls. Long benches, clay jugs and round loaves.", "iron rings of candles"),
"Starry chapel": ("A small castle chapel with a blue vault full of golden stars, knights' shields on its walls and a carved stone altar. Wooden pews and silver candlesticks.", "the candles on the altar"),
"Crypt of thick pillars": ("A dark low crypt with round stone pillars as thick as old oaks, pools of sea water between them. Stone coffins, seaweed and barnacles.", "candles in iron stands"),
"Abbey treasure room": ("A vaulted stone room with barred cupboards full of golden crosses, crowns and silver heads of saints. Iron-bound chests and velvet cushions.", "hanging silver lamps"),
"Gull terrace": "A high open terrace with a stone railing and a row of weathered stone saints, the wide grey sea far below. Empty gull nests, lichen and tufts of sea grass.",
"Church of sea light": ("A very high white stone church whose tall clear windows are full of sky and sea. Slender pillars, wooden pews and a plain white altar.", "rows of tall white candles"),
"Golden angel spire": "The flat lead roof below an abbey's tall stone spire, an enormous golden angel raising its sword at the very top. Stone gargoyles, pinnacles and carved railings.",
}
C = {
"Donation box with a hand": ("An iron donation box on a stone pillar, so full that gold coins stick out of its slot, an iron hand on top held out for more.", "The front of the iron box stands open and it is empty, the iron hand still held out on top.", 1.4),
"Wooden whale with a box": ("A carved wooden whale as big as a rowing boat, holding a small locked box tight between its wooden teeth.", "The mouth of the wooden whale is wide open, and the box is gone.", 1.1),
"Woman counting sand": ("A tired catfolk woman at a heap of sand, counting the grains into a glass jar with tweezers and looking up with pleading eyes.", "She sits on top of the heap of sand and laughs, the glass jar turned over beside her.", None),
"Feather seller": ("A sly man with a tray of white feathers, a half-bald, angry goose under his arm.", "He stands with his neck and both wrists locked in a wooden yoke, the half-bald goose sitting proudly at his feet.", None),
"Shining sea thistle": ("A tall sea thistle growing out of a heap of round stones, its big fluffy heads shining like silver silk.", "Only the bare green stalks of the thistle are left on the heap of stones.", 1.3),
"Butter sheep": ("A life-size sheep carved out of yellow butter, standing on a small wooden cart with a wreath of flowers around its neck.", "Only four yellow butter feet and the wreath are left on the small wooden cart.", 1.0),
"Winged treasure chest": ("A white treasure chest with two golden wings folded tightly over its lid, held shut by a golden clasp.", "The golden wings are spread wide, the lid is open and the white chest is empty.", .8),
"Bowl of egg punch": ("A big copper bowl of foaming yellow egg punch on a low iron stove, a whisk as long as an arm standing in it.", "The big copper bowl on the stove is empty, with a little yellow foam on its edge.", 1.0),
"Rising saint": ("The bones of a saint in a torn old robe, climbing out of a giant silver shell with a raised sword and a burning halo.", "The bones in the old robe kneel quietly in the silver shell with folded hands, and the halo has gone out.", 1.7),
"Tipping fire basket": ("A tall iron pole with a basket of fire on top, bent far over, burning coals raining down from it.", "The iron pole stands straight, and the fire burns quietly in its basket.", 2.0),
"Guards' burning swords": ("A golden stand with angel guards' swords and shields, burning with white holy light under three glowing halos.", "The three halos hang over the golden stand as grey as old plates, the swords and shields under them dull and rusty.", 1.6),
"Monk with candle snuffer": ("A sleepy monk with half-closed eyes, swinging a heavy brass candle snuffer as big as a bucket down on a long pole, a tall candle beside him.", "The monk stands there wide awake and smiling, his big brass snuffer sitting on the tall candle beside him.", None),
"Boat stuck in a gate": ("A wooden fishing boat stuck fast in a stone gateway, wedged in from side to side, seaweed hanging from its planks.", "The boat lies in two halves, one at each post of the stone gateway, and the way between them is free.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman counting sand": ('A tired catfolk man, lean and handsome, in a plain grey tunic and trousers, at a heap of sand, counting the grains into a glass jar with tweezers and looking up with pleading eyes.', 'A lean, handsome catfolk man in a plain grey tunic and trousers sits on top of a heap of sand and laughs, a glass jar turned over beside him.', None),
 "Feather seller": ('A sly, pretty woman with red curls, a laced bodice and a long skirt, with a tray of white feathers, a half-bald, angry goose under her arm.', 'A woman with red curls, a laced bodice and a long skirt stands with her neck and both wrists locked in a wooden yoke, a half-bald goose sitting proudly at her feet.', None),
}
