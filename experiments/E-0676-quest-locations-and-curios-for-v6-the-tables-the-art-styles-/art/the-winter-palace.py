# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Five white bridges": "Five white marble bridges side by side over a frozen moat, with a long red palace wall behind them. Carved railings, stone lions and snow on yellow roof tiles.",
"Great red gate": "A gigantic red palace gate with rows of golden knobs, snow lying thick on its yellow curved roofs. High red walls, bronze lions and icicles.",
"Wide snowy courtyard": "An enormous empty courtyard under fresh snow, with long red halls and curved yellow roofs on all sides. Marble steps, big bronze water pots and stone lanterns.",
"Palace post office": ("A high wooden room with hundreds of little pigeon houses up to the roof. Baskets full of letters, a long counter with red stamps, and white feathers.", "brass oil lamps on the counter"),
"Painted lake walkway": "A long roofed walkway with brightly painted beams, running in zigzags along a frozen lake. Red pillars, low benches, and snow on bare willow trees.",
"Exam cells": "A long row of tiny brick cells, open at the front, each with a board for a desk and one small lamp. Grey tiled roofs under snow, and ink stones on the boards.",
"Red plum garden": "A snowy garden of strange grey rocks and old plum trees full of red blossoms. Lanterns carved out of ice, a frozen little pond and a round gateway.",
"Hall of dragon robes": ("A hall where silk robes with golden dragons hang spread out on tall stands, like big paintings. Red pillars, lacquered chests and dark silk curtains.", "tall candles between the robes"),
"Court ladies' warm room": ("A cosy room with paper windows, silk cushions and painted fans on the walls, and a round doorway. A low tea table, embroidered curtains and little perfume jars.", "a bowl of coals and silk lanterns"),
"Water clock tower": ("A narrow, high tower room where water runs from one big bronze bowl down to the next, beside winding wooden stairs. Bronze dragon spouts and wet stone walls.", "small lamps along the winding stairs"),
"Three marble terraces": "Three white marble terraces, one above another, with a dragon carved into the ramp that leads up to a giant red hall. Snow on carved railings, and bronze cranes.",
"Empress's throne hall": ("A vast hall of red and gold pillars, with a golden throne on a high platform between two bronze cranes. Carved dragons, silk banners and bronze incense bowls.", "hundreds of candles on golden stands"),
}
C = {
"Punished scribe": ("A woman in a grey eastern scribe's robe, kneeling at a low desk between towering piles of paper. Brush in hand, she looks up, close to tears.", "She leans back and laughs, the brush behind her ear, the paper in two neat stacks beside her.", None),
"Evil court adviser": ("A thin man in black eastern silk with a long moustache and glowing green eyes. He kneels and whispers a spell over a doll of an empress.", "He kneels there blindfolded and gagged with cloth, his wrists roped. His long moustache sticks out from under the gag.", None),
"Red envelope tree": ("A little orange tree in a big porcelain pot, hung all over with red paper envelopes, gold coins peeping out of them.", "The little tree has only its leaves and oranges left, with a few red threads on its twigs.", 1.4),
"Post crane": ("A tall white crane in a small yellow postman's cap, a locked box hanging by a string from its beak.", "The crane bows politely with an empty beak.", 1.0),
"Vase of phoenix feathers": ("A tall golden vase with five long phoenix feathers, glowing red and gold and glittering like rubies.", "The golden vase is empty, with a little soot on its edge.", 1.4),
"Tower of hand warmers": ("A low lacquered table with a tower of little round brass hand warmers, red coals glowing through the holes in their lids.", "The lacquered table is empty except for a little grey ash.", 1.1),
"Robe with living dragon": ("A yellow silk robe on a wooden stand, covered with pearls. Its embroidered golden dragon has come alive and crawls over the cloth, lifting its head.", "The wooden stand is bare.", 1.6),
"Heated brick bed": ("A wide brick bed with a small fire glowing in its side, heaped with thick silk quilts and pillows.", "The fire in the brick bed is out, and the quilts lie in an untidy heap.", .8),
"Swords frozen in ice": ("A big block of ice with a dozen swords frozen inside, only the handles sticking out. An eastern palace guard, one boot against it, tugs at a handle in vain.", "The ice has burst. The guard sits among splinters and little pieces of blades, one bare handle in his hands.", 1.1),
"Careless snow shovellers": ("Three eastern palace servants in padded coats on a heap of snow, shovelling like mad. Heavy shovelfuls full of ice lumps fly through the air.", "The three servants sit still on their heap of snow, their shovels stuck in it.", 1.4),
"Paper bird sorceress": ("A court sorceress in eastern silk, kneeling on a cushion and folding letters into paper birds. A swarm of them glows and flutters off.", "She holds up a big paper frog with a proud smile, the paper birds lying still around her.", None),
"Lion without its ball": ("A living stone lion with a curly mane, roaring and clawing wildly. Beside it a stone ball is frozen into a lump of ice.", "The stone lion sits there still and proud, one paw resting on the stone ball.", 1.4),
"Painted tiger screen": ("A folding screen with a painted tiger on it, which has come alive. Growling, it strikes with its head and one big paw out of the picture.", "The screen stands folded up into a narrow stack of panels, the tip of a striped tail sticking out.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Punished scribe": ("A handsome man of about forty-five with a short dark beard and tired lines in his face, in a grey eastern scribe's robe, kneeling at a low desk between towering piles of paper. Brush in hand, he looks up, close to tears.", "The handsome man of about forty-five with the short dark beard and grey eastern scribe's robe kneels at the low desk, leans back and laughs, the brush behind his ear, the paper in two neat stacks beside him.", None),
 "Evil court adviser": ('A slim, beautiful woman in black eastern silk with glowing green eyes, long silver hairpins sticking out of her black bun. She kneels and whispers a spell over a doll of an empress.', 'A slim woman in black eastern silk kneels with one white cloth tied over her eyes and a second one tied over her mouth, her wrists roped. Long silver hairpins stick out of her black bun on both sides above the blindfold.', None),
}
