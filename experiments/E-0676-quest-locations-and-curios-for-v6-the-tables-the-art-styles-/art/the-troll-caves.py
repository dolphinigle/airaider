# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cave mouth with giant socks": "A smoking cave mouth in a grey cliff, as high as a church. A row of striped woollen socks as long as beds is drying on a rope beside it. Giant boots and gnawed bones.",
"Coat tunnel": ("A long tunnel of rough brown rock with giant patched coats on iron hooks, each of them as big as a ship's sail. Giant boots and walking sticks like tree trunks.", "a few giant torches"),
"Haystack bedroom": ("A brown rock cave with five whole haystacks for beds, each with a stolen curtain as a blanket and a sack as a pillow. Giant slippers and a chamber pot like a tub.", "one tallow candle as big as a barrel"),
"Milk cave": ("A cool cave of white rock, with wooden milk buckets as big as barrels and round cheeses like millstones on shelves of rock. A giant butter churn and ladles.", "an iron lantern on a chain"),
"Trolls' kitchen": ("A cave black with soot, with one iron soup cauldron as big as a pond over a bonfire of whole trees. Hills of giant onions, sacks and ladles as long as oars.", "the bonfire under the cauldron"),
"Stolen parlour": ("A rock cave furnished like a fine parlour, with stolen sofas, striped wallpaper, little tables and a chandelier, all of it tiny around one huge stone armchair.", "the candles of the stolen chandelier"),
"Skittles cave": ("A long, low cave of yellow clay with nine tree trunks set up as skittles at its end, and round boulders in a row to roll. Rough log benches.", "torches along the clay walls"),
"Trolls' river": ("A black river rushing through a deep cave of dark rock, with two giant stone bridge posts in the water and no bridge on them. Torn ropes and a big toll box.", "torches on the two bridge posts"),
"Trolls' bath cave": ("A cave pool full of steam and soap suds, with half a wooden ship as a bathtub and a pine tree as a back brush. Bars of soap like bricks and towels made of sails.", "fires under the bathtub"),
"Cave of stone trolls": "A pale rock cave with a wide hole in its roof, and in it a crowd of huge trolls turned to grey stone, some yawning, some shielding their eyes. Moss and grass on their shoulders.",
"Trolls' feast hall": ("A huge hall of brown rock with a whole wooden bridge as its table, tree stumps as chairs and mugs as big as barrels. Roast oxen on giant plates.", "a huge open fire"),
"Troll king's throne": ("A black rock cave as high as a cathedral, with a throne hacked out of one giant dripstone. Stolen bronze church bells hang all around it, over heaps of loot.", "fires in big iron baskets"),
}
C = {
"Troll's coin necklace": ("A troll's necklace of hundreds of gold coins on a rope as thick as an arm, hung around a tall grey boulder.", "Only the bare rope hangs over the grey boulder.", 1.3),
"Troll club with a box": ("A huge spiked wooden club standing on its thick end, a small iron box stuck fast on one of its spikes.", "The club still stands there, with one broken spike and no box.", 1.0),
"Cook in the soup": ("An elf woman in a cook's cap, standing waist-deep in a steaming iron soup pot over a fire, tasting the soup with a ladle and pulling a face.", "The fire under the pot is out, and she sits laughing on its edge, the ladle over her shoulder.", 1.5),
"Trolls' satyr cook": ("A grinning satyr with goat legs and a cook's apron, chopping onions on a block. An empty potato sack lies at his feet, and his cookbook shows a knight in a soup pot.", "He stands in the potato sack, which is tied around his neck, with a sour face and wet eyes.", None),
"Arm of a stone troll": ("The broken-off arm of a giant grey stone troll, lying on the ground, its hollow inside full of sparkling red crystals.", "The big stone arm is grey and hollow, without one crystal in it.", .85),
"Giant sausage": ("A smoked sausage as thick as a tree trunk, tied with rope, lying on a huge wooden chopping block.", "Only the knotted end of the sausage is left on the chopping block.", .9),
"Queen with a soot moustache": ("A painting of a queen in a golden frame, leaning on a wooden barrel. A big black moustache is smeared on her face with soot.", "The golden frame leans on the barrel, empty.", .9),
"Haystack bed": ("A small haystack made up as a soft bed, with a flowered curtain as a blanket and a fat flour sack as a pillow.", "The hay is squashed flat, and the flowered curtain lies in a crumpled heap on it.", .7),
"Troll in the sunbeam": ("A giant troll guard sitting asleep beside a tall, dirty mirror. A little sunbeam from the glass falls on one of his arms, which has turned to grey stone.", "The mirror shines brightly, and the whole troll beside it is grey stone, still asleep.", 1.8),
"Troll hammering a steak": ("A big, stout troll woman in an apron, hammering a tough steak on a flat rock. Her hammer, as big as a barrel, swings wildly from side to side.", "The troll woman sits there chewing happily, her big hammer on the ground beside her.", 1.8),
"Troll growing a third head": ("A big hairy troll with two angry heads and a club, a third head already popping out between them.", "The troll has only two heads, which look at each other in surprise, and a small bump between them.", 1.8),
"Trolls' house cat": ("A shaggy grey cat as big as an ox, with a leather collar, hissing and swiping with its long claws.", "The huge cat lies on its side and purrs, a big ball of wool between its paws.", 1.2),
"Troll carrying his bridge": ("A big troll standing in the gap between two rocks, holding his whole little wooden bridge up in front of him like a wall, frowning over its edge.", "The little bridge stands on the ground again between the rocks. The troll sits beside it and waves with a friendly grin.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Cook in the soup": ("An elf man in a cook's cap and white jacket, handsome, with a short blond ponytail, standing waist-deep in a steaming iron soup pot over a fire, tasting the soup with a ladle and pulling a face.", "The fire under a big iron soup pot is out, and an elf man in a cook's cap and white jacket, with a short blond ponytail, sits laughing on its edge, a ladle over his shoulder.", 1.5),
 "Trolls' satyr cook": ("A grinning satyr woman with goat legs, wild auburn curls, a blouse, skirt and cook's apron, chopping onions on a block. An empty potato sack lies at her feet, and her cookbook shows a knight in a soup pot.", 'A satyr woman with wild auburn curls stands in a potato sack, which is tied around her neck, with a sour face and wet eyes.', None),
}
