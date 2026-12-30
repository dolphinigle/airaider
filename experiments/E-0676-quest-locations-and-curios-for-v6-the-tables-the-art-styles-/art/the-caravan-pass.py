# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of painted stones": "A stony mountain road with tall stones beside it, painted red, white and blue, and a narrow gap between white peaks behind. Strings of small coloured flags.",
"Bend of broken carts": "A sharp bend of a mountain road above a deep valley, with smashed wooden carts and burst bales lying on the rocks below. A broken railing and loose wheels.",
"Road between snow walls": "A road dug through deep snow, with smooth white walls of snow on both sides, far higher than a person. Wooden marker poles with red rags and stuck sledges.",
"Rest stop gate": "A long wall of rough grey stones with a heavy wooden gate, the smoke of many fires rising behind it. Coloured flags on ropes and yak skulls on posts.",
"Caravan camp": "A big courtyard with rough stone walls, round white felt tents, stacks of bales and a dozen small tea fires. Copper kettles, saddles and patterned rugs.",
"Yak stable": ("A low stable of rough stone with thick wooden posts and hay in long troughs. Red tasselled yak harness hangs on pegs, with brass bells and wooden buckets.", "a butter lamp on a post"),
"Bale store": ("A stone barn as high as a church, stacked to its roof with roped bales of wool and tea, tall ladders between them. Pulleys and handcarts.", "lanterns hanging from the ladders"),
"Sooty tea kitchen": ("A long kitchen black with soot, with a row of copper kettles as big as bathtubs over glowing fires. Shelves of clay cups, bricks of tea and long ladles.", "the fires under the kettles"),
"Travellers' sleeping hall": ("A low hall of old wood with one endless bed along its back wall, rolled wool blankets lying on it side by side. Bundles, boots and walking sticks.", "small lamps and an iron stove"),
"Ledge of frozen waterfalls": "A dark mountain cliff with five frozen waterfalls hanging down it like blue candles, each one as high as a tower. Icicles, snow and grey boulders.",
"Tower of yak horns": "The bare rocky top of a mountain pass between two white peaks, with a tower built of thousands of curved yak horns and small brass bells. Strings of coloured flags.",
"Caravan master's hall": ("A high hall of carved wood with rich carpets on every wall, giant brass tea urns and a throne built of leather saddles. Chests, cushions and scales.", "brass lamps and a fire in a bowl"),
}
C = {
"Stand of fur coats": ("A wooden stand with three thick fur coats, the biggest one sagging heavily, gold coins shining through its torn lining.", "The coats hang light and loose on the stand, the lining of the biggest one turned inside out.", 1.1),
"Box in a wool bale": ("A roped bale of white wool, a small iron-bound box with a big lock sticking halfway out of it.", "The bale has burst open into a fluffy heap of white wool, and the box is gone.", .75),
"Overloaded porter": ("A strong wolfkin woman on her knees under a swaying tower of roped bales three times her own size, tied to her back.", "She kneels there stretching her arms with a happy smile, and the tower of bales stands beside her.", 1.8),
"Robbers' spy on a carpet": ("A catfolk man in dark silks, lying on his belly on a spread blue carpet and spying through a brass spyglass, a notebook beside him.", "He lies rolled up in the blue carpet with a rope around it, only his cross face and his roped hands looking out.", None),
"Golden stone snail": ("A grey boulder with the big coiled shell of an ancient snail in it, turned to shining golden stone.", "The grey boulder has a deep round hollow with the pattern of the snail in it, and the shell is gone.", .85),
"Yak butter in skins": ("A wooden stand with a pile of round leather bags, sewn tightly shut, one of them open and full of yellow butter.", "The wooden stand is empty, its boards shining with grease.", .85),
"White lead yak": ("A huge white yak with combed fur and a proud face, a silver bell set with blue stones hanging from its neck.", "The white yak stands there prouder than before, a big red ribbon around its neck instead of the silver bell.", 1.2),
"Woman with healing tea": ("A gentle elf woman in a thick felt coat, kneeling at a tiny fire with a teapot and seven steaming bowls, waving everybody closer.", "She kneels there with a content smile, the tea fire burned down and all seven bowls empty.", None),
"Caged yeti": ("A huge white yeti locked in an iron cage, a guard's crushed helmet in one fist, beckoning eagerly with the other hand.", "The cage stands open, and the yeti stands before it with a cage bar as a club, grinning and ready to fight.", 1.8),
"Smoking dung fire": ("A big heap of wet brown peat smouldering in a ring of stones, thick, stinging yellow smoke rolling out of it.", "A small bright fire burns in the ring of stones, without any smoke.", .9),
"Woman at signal fire": ("A catfolk woman in red silk, holding a burning torch to a tall stack of logs, the first of them just catching fire.", "She sits before the unlit logs with her arms crossed, the torch lying burnt out on the ground.", 1.6),
"Yak under a carpet": ("A big black yak with a blue carpet hanging over its head and eyes, butting wildly with its horns.", "The black yak stands there chewing calmly, the blue carpet over its back like a fine saddle cloth.", 1.2),
"Toll keeper at a gate": ("A broad, stern woman in a fur hat and a thick coat, standing with folded arms before a closed red and white gate of thick beams between two posts.", "The red and white gate stands wide open, and she waves the way through with her fur hat in her hand.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Overloaded porter": ('A strong wolfkin man in his prime, in a rough wool vest and trousers, on his knees under a swaying tower of roped bales three times his own size, tied to his back.', 'A strong wolfkin man in a rough wool vest and trousers kneels stretching his arms with a happy smile, a tall tower of roped bales standing beside him.', 1.8),
 "Robbers' spy on a carpet": ('A catfolk woman in a dark silk tunic and trousers, lying on her belly on a spread blue carpet and spying through a brass spyglass, a notebook beside her. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'A stout catfolk woman in her fifties with grey-streaked hair, a double chin and wrinkles round her eyes lies rolled up in a blue carpet with a rope around it, only her cross face and her roped hands looking out.', None),
}
