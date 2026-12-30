# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cave mouth of hands": "A low, wide cave mouth in a pale cliff, hundreds of red hand prints on the rock around it. Hanging bones on cords, spears and dry thorn bushes.",
"Hide tent cave": ("A big dry cave with a half circle of small painted hide tents, bundles of spears leaning together between them. Drying meat, furs and clay pots.", "a campfire between the tents"),
"Striped tunnel": ("A narrow, winding cave tunnel painted all over with red, white and black stripes. Small bones on cords and shells of dried paint.", "stone fat lamps on the ledges"),
"Hall of red bulls": ("A long, high cave with a herd of giant red bulls painted along its whole wall. Bull horns on poles, clay bowls and low boulders.", "torches in bone holders"),
"Painters' cave": ("A round cave with a wooden scaffold before a half-finished painted mammoth, and big shells full of paint on it. Fur brushes, ladders and lumps of red earth.", "stone fat lamps on the scaffold"),
"Painted dripstones": ("A white cave full of dripstone pillars, each painted with the face and stripes of a different animal. Small still pools and bowls of paint.", "fat lamps between the pillars"),
"Flint cave": ("A low cave with heaps of black flint, hundreds of finished spear points laid out on the rock ledges. Deer horn hammers, leather mats and spear shafts.", "a small fire in a stone ring"),
"River of blue fish": ("A dark river in a wide cave, a great swarm of blue fish painted on the wall above it. Reed boats, fish spears and drying nets.", "torches along the river bank"),
"Cave of bear skulls": ("A small round cave with rows of huge bear skulls in hollows of the rock, a red dot on every brow. Bear claws on cords and dried flowers.", "a fat lamp before every skull"),
"Cave of yellow horses": "A high cave with a hole in its roof, one broad beam of light falling on a wall of painted yellow horses. Hanging roots, fallen rocks and thin grass.",
"Great hunt hall": ("An enormous round cave, its walls and roof painted with one single hunt of a thousand hunters and animals. Mammoth tusks, drums and tall spears.", "a ring of big fires"),
"Antlered man cave": ("A black cave with a man with antlers painted on its wall, as high as a house. Heaps of antlers, animal skulls and carved bone staffs.", "a half circle of fire bowls"),
}
C = {
"Gold grinding stone": ("A flat grinding stone on a block of rock, heaped with shining gold nuggets, yellow paint smeared around them.", "The grinding stone is bare, with only a little yellow dust on it.", .8),
"Clay bison": ("A life-size bison made of soft brown clay, the corner of a small wooden box sticking out of its belly.", "The clay bison stands there with a deep, empty hole in its belly.", 1.2),
"Painter without a wall": ("An elf woman with paint on her arms and nose, sitting sadly on an upturned pot, a dry brush in her hand and pots of paint around her.", "She sits there laughing, her brushes stuck in her belt and a packed bag on her knees.", None),
"Vain warrior": ("A muscular orc man with one half of his face painted red, admiring himself in a big bowl of water, a paint pot in his hand.", "He sits beside the bowl with half a painted face, his hands roped behind him, his feet tied to a heavy stone.", None),
"Block of black flint": ("A block of black flint as high as a person, shining like glass where its white crust has broken off.", "Only a low black lump with a white crust is left, thin splinters around it.", 1.0),
"Baskets of hazelnuts": ("Three tall reed baskets heaped with brown hazelnuts.", "The three reed baskets are empty, a few broken shells before them.", .8),
"Bull with ruby eye": ("A standing rock with a red bull painted on it, its eye a ruby as big as a fist.", "The red bull on the standing rock has a small dark hole where its eye was.", 1.5),
"Hunters' campfire": ("A campfire between two big mammoth bones, a spit of roasting deer meat lying across them.", "Grey ashes between the two mammoth bones, the spit across them bare.", .9),
"Skull of fire paint": ("A cave bear's skull full of glowing red war paint. A wooden club leans on it, its freshly painted end burning with bright flames.", "The bear skull is empty except for red smears, and the club leaning on it is plain dark wood.", .9),
"Painted archers": ("A standing rock with a row of painted hunters, real arrows flying out of their painted bows in a thick hail.", "The little painted hunters on the standing rock hold up empty hands, a few arrows on the ground.", 1.8),
"Shaman painting a lion": ("A woman in a shaman's furs and feathers painting a lion on a standing rock. One of its paws already reaches out of the stone, alive and clawing.", "The lion on the rock is flat paint and sleeps with closed eyes. She sits beside it, her brush on the ground.", 1.6),
"Sabre-toothed cat": ("A big sandy cat with two teeth as long as daggers, snarling and striking out with its claws.", "The big cat sits there puzzled, its two long teeth stuck deep in an old stuffed bison hide.", 1.1),
"Fence of mammoth bones": ("A high fence of mammoth bones and curved tusks, tied together with hide between two rocks.", "The bone fence between the two rocks has a wide gap in it, loose bones on the ground.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Painter without a wall": ('A handsome elf man in a loose shirt with paint on his arms and nose, sitting sadly on an upturned pot, a dry brush in his hand and pots of paint around him.', 'The handsome elf man in a loose, paint-stained shirt sits there laughing, his brushes stuck in his belt and a packed bag on his knees.', None),
 "Vain warrior": ('A strong, fit orc woman in a short hide top and skirt, one half of her beautiful face painted red, admiring herself in a big bowl of water, a paint pot in her hand.', 'The fit orc woman in a short hide top and skirt sits beside the bowl with half a painted face, her hands roped behind her, her feet tied to a heavy stone.', None),
}
