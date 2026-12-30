# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Plain of wheel tracks": "A flat yellow plain with deep wheel tracks running to the horizon. Broken barrels, gnawed bones, a lost cartwheel and dry thorn bushes.",
"Ring of spiked wagons": "A closed wall of huge wooden wagons standing wheel to wheel, as high as houses and covered with iron spikes. Hides, skulls, chains and ragged red flags.",
"Robbed caravan camp": "Painted merchants' wagons with striped awnings around a cold fire, their doors torn off, their drawers pulled out. Broken vases, torn silks and empty chests.",
"Beast pens": "Huge pens of thick logs and rib bones, the beams bitten and scratched. Gnawed trees, iron chains and giant water troughs.",
"Giant wheel yard": "A yard where wooden wagon wheels three times as high as a person lean in rows, beside a half-built wagon on blocks. Iron rims, stacked timber and big saws.",
"Inside a war wagon": ("A long, low wooden room on wheels, with arrow slits, narrow bunks and shields on its walls. Bundles of spears, furs and beer mugs.", "swinging iron lanterns"),
"Lone thorn tree": "One giant dead thorn tree on an empty dry plain, hung with leather saddles, bells, bottles and ox skulls. Rags on its thorns and bones at its roots.",
"Beast feeding place": "Wooden troughs as long as ships, piled with turnips and bones, in front of a mountain of hay. Giant pitchforks, barrows and thick chained posts.",
"Kitchen wagon": ("A narrow, smoky wooden kitchen on wheels, with hanging pans, strings of garlic and an iron stove with a crooked chimney. Cleavers, sausages and a tub of turnips.", "the fire in the iron stove"),
"Wagon roof walk": "The flat wooden roofs of huge wagons, joined by planks and lined with shields, high above a dusty plain. Spikes, rope ladders and ragged red flags.",
"Great war wagon": "A wooden wagon as big as a castle on twelve iron wheels, with three floors of spikes and torn red sails on top. Ladders, war drums and hanging chains.",
"Tent of giant ribs": ("A vast hide tent with the rib cage of a giant beast as its poles, and a long fire pit in the middle. War drums, tusks and heaps of cushions.", "the long fire pit"),
}
C = {
"Chest on wheels": ("A crude iron chest on four little wheels with a huge padlock, so full that gold coins stick out under its spiked lid.", "The spiked lid of the iron chest is open, and there is nothing inside but dust.", .8),
"Box in dung ball": ("A perfectly round, hard ball of brown earth and chewed straw as high as a person, the corner of an iron box sticking out of it.", "The brown ball lies there in two halves. The box is gone.", 1.0),
"Woman under a yoke": ("A tall, muscular dragonkin woman with a heavy wooden ox yoke on her shoulders, sitting on the ground and glaring.", "She stands with one foot on the broken yoke, grinning and rolling her free shoulders.", None),
"Wheel thief": ("A masked wolfkin man in dark clothes, sneaking on tiptoe with a huge stolen wagon wheel in both arms.", "He is tied to the spokes of the wheel by his wrists and ankles, his arms spread, looking very annoyed.", 1.1),
"Blue lizard hide": ("The hide of a giant lizard, stretched on a wooden frame, its scales shining blue like metal.", "The wooden frame is empty, a few cut cords hanging from it.", 1.6),
"Barrel of boots and belts": ("An open wooden barrel full of good leather boots, gloves and belts with shiny brass buckles.", "The barrel is empty except for one glove with a big hole.", 1.0),
"Golden chair on wheels": ("A golden palace chair with red velvet, nailed onto a dirty wooden handcart.", "The dirty handcart stands there with four holes in its boards. The chair is gone.", 1.5),
"Beast doctor's trunk": ("An open wooden trunk with a painted red paw on it, full of white bandages as wide as bed sheets and ointment jars as big as buckets.", "The trunk is empty, one long strip of bandage hanging over its edge.", .9),
"Spiked war chariot": ("A wooden orc war chariot with long blades on its two wheels. Its driver, a green orc man, sleeps on the seat, a beer mug in his hand.", "The chariot lies on its belly, both wheels off. The driver still snores in it, his legs in the air.", 1.5),
"Fire ant hill": ("A pointed hill of red earth, higher than a person, a wide stream of glowing red ants as big as hands pouring out of it.", "The red hill stands quiet, without a single ant on it.", 1.4),
"Goblin waking an orc": ("A green goblin man poking a huge snoring orc man with a long stick. The orc already opens one red eye and grips his axe.", "The orc snores on. The goblin looks at the short bit of stick in his hand.", .9),
"Chained horn beast": ("A shaggy beast like a rhinoceros with three horns, its fur full of thistles, lunging forward furiously on a long iron chain.", "The shaggy beast lies calmly and chews hay, its fur clean, a heap of thistles beside it.", 1.5),
"Wagon in the gap": ("A heavy wooden wagon full of iron spikes between two thick posts, chained to both of them.", "The wagon is rolled aside from the two posts, the broken chains on the ground. The gap between the posts is free.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman under a yoke": ('A tall, muscular dragonkin man with a heavy wooden ox yoke on his shoulders, sitting on the ground and glaring.', 'A tall, muscular dragonkin man stands with one foot on a broken wooden ox yoke, grinning and rolling his free shoulders.', None),
 "Wheel thief": ('A masked wolfkin woman in a dark tunic and trousers, sneaking on tiptoe with a huge stolen wagon wheel in both arms.', 'A masked wolfkin woman in a dark tunic and trousers is tied to the spokes of a huge wagon wheel by her wrists and ankles, her arms spread, looking very annoyed.', 1.1),
}
