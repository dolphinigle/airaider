# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Red footprint road": "A steep bare mountainside with two lines of giant red footprints painted on the grey rock, leading up towards the peak. Boulders, small heaps of stones and tufts of dry grass.",
"Pilgrims' shelter": "A shallow cave under an overhanging rock, with rough wooden benches. Rows of worn boots, a heap of walking sticks, old blankets and stubs of red candles.",
"Mountain gate": "A snowy cliff with a huge doorway cut into it, between two stone rams' heads as big as houses. Icicles, iron fire bowls and wide hewn steps.",
"Candle hall": ("A long straight hall cut into dark rock, its walls full of small niches with a burning candle in each. Dripped wax and a carved ram's head over an arch.", "hundreds of candles in the niches"),
"Endless stairs": ("A steep straight staircase going up through the grey rock like a chimney, with one tiny square of light at its top. Worn steps, iron rings and heavy ropes for a handrail.", "a few candles along the steps"),
"Sleeping niches": ("A long cave wall with three rows of sleeping niches cut into it, each with a red curtain. Short ladders, straw mattresses and clay water jugs.", "small oil lamps between the niches"),
"Meltwater cave": ("A round cave where melting snow falls through a hole in the roof into a clear blue basin. Smooth wet rock, icicles and a stone ledge with cups.", "daylight through the hole in the roof"),
"Horn cave": ("A high round cave with a ring of giant ram's horns for blowing, each as long as a boat and resting on a wooden stand. Bronze bands, red cords and rough grey rock.", "torches between the horns"),
"Rock windows": "A wide hall cut into the mountainside, with a row of tall arches open to the snowy peaks outside. Thick stone pillars, red prayer flags and stone benches.",
"Slope of broken gods": "A snowy slope with the giant heads, hands and feet of old stone gods, thrown down and half buried in the snow. Cracked beards, broken crowns and bare rocks.",
"Hall of the horned god": ("An enormous cave with a seated horned god of black stone, a great fire burning in each of his open hands. Thick rock pillars and hanging chains.", "the two great fires in his hands"),
"Altar on the peak": "A bare, flat mountain top with wide steps up to a great stone altar, and four tall iron fire bowls around it. Carved rams' heads, and snowy peaks all around.",
}
C = {
"Candle on a golden dish": ("A fat burning red candle, as high as a person's chest, standing on a wide, heavy dish of solid, shining gold.", "The fat red candle burns on a flat grey stone. The golden dish is gone.", .8),
"Eagle on a box": ("A big brown eagle sitting on a nest of branches. A small iron box sticks out from under it like an egg.", "The eagle sits on its empty nest with a puzzled look. The box is gone.", .9),
"Woman on an altar": ("A big orc woman tied with ropes to a small stone altar. She lies there looking bored, her feet hanging over its end.", "She sits on the altar and stretches her strong arms with a grin, the cut ropes around her.", .9),
"Cult champion": ("A huge bare-chested dragonkin man, a champion with red war paint and seals of red wax on his skin. One foot on a dented shield, he admires his own raised, bulging arm.", "He sits on the ground and sulks, his arms around his knees and his wrists shackled together before them.", None),
"Heap of red snow": ("A heap of red snow, glittering like crushed rubies. Burning candles stick in it, and it does not melt.", "Only a few candles stand on the ground in a small red puddle.", .65),
"Rack of knee pads": ("A wooden rack with rows of thick leather knee pads, stuffed and buckled in pairs.", "The rack is bare except for one knee pad with a hole in it.", 1.0),
"Goat with golden horns": ("A life-size mountain goat of grey stone with long curved horns of real, shining gold.", "The stone goat wears two crooked wooden horns.", 1.0),
"Basket of warm socks": ("A big wicker basket full of thick woollen socks, each with a hot stone steaming in its toe.", "The socks hang limp over the edge of the basket, and nothing steams any more.", .6),
"Half-made wax demon": ("A huge horned demon of red wax, half finished on a wooden frame. It already sags and drips in the heat of a small iron brazier.", "Only the bare wooden frame stands there, in a heap of red wax with two horns sticking out of it.", 1.8),
"Four sacred rams": ("Four big black rams with red-painted horns, side by side, their heads lowered to charge.", "The four rams stand with their heads up, chewing peacefully.", .85),
"Alarm gong": ("A big bronze gong in a wooden frame. Its heavy hammer swings on a rope and strikes it, and the bronze trembles.", "The gong hangs still. Its hammer is wrapped into a thick soft bundle.", 1.6),
"Sleepwalking cultist": ("An elf woman in a long red nightgown, walking in her sleep with closed eyes and wildly swinging a heavy iron candlestick.", "She sits on the ground fast asleep and smiles, the iron candlestick beside her.", None),
"Wall of candle wax": ("Thousands of melted candles, run together into one thick white wall of wax between two tall iron candle stands. A few of them still burn.", "The wall of wax has a big round hole in it, high enough to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman on an altar": ('A big orc man with a black topknot, in a leather vest and trousers, tied with ropes to a small stone altar. He lies there looking bored, his feet hanging over its end.', 'The big orc man with a black topknot, in a leather vest and trousers, sits on the small stone altar and stretches his strong arms with a grin, the cut ropes around him.', 0.9),
 "Cult champion": ('A tall, muscular dragonkin woman, a champion in a short leather top and skirt, with red war paint and seals of red wax on her skin. One foot on a dented shield, she admires her own raised, bulging arm.', 'The muscular dragonkin woman in a short leather top and skirt sits on the ground and sulks, her arms around her knees and her wrists shackled together before them.', None),
}
