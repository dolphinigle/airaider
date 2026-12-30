# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Roots like hills": "The foot of a tree as wide as a mountain, its mossy roots like green hills with a small path winding between them. Tiny shrines, flowers and round doors.",
"Bark stairway": "A wall of brown bark like an endless cliff, a long winding stairway cut into it with small lanterns along the steps. Rope railings, shelf mushrooms and ferns.",
"Hollow trunk hall": ("The vast hollow inside of a giant tree trunk, wooden balconies running round and round its wall into the dark above. Carved pillars, ladders and hanging ivy.", "paper lamps along the balconies"),
"Broad branch road": "A mighty mossy branch as broad as a road, with little wooden shrines along it, and only open sky and other giant branches beyond. Ferns and ribbons.",
"Bridge between branches": "A long, sagging bridge of ropes and woven leaves between two giant branches, over a deep blue nothing. Hanging moss, paper lanterns and big green leaves.",
"Hanging round houses": "A cluster of round wicker houses hanging from a high giant branch like fruit, with rope ladders and glowing little windows. Washing lines and baskets on ropes.",
"Pool in the fork": "A round, clear pool in the fork of two giant branches, with white water lilies and small ferns around it. Mossy bark, curling tendrils and a small wooden shrine.",
"Green leaf tunnel": "A tunnel of overlapping leaves as big as sails, bright green with the light shining through them. Thick leaf veins, curling tendrils and hanging seed pods.",
"Knothole shrine": ("A small round room in a knothole, its curved wooden walls full of candles, carved animals and strings of beads. A low altar with bowls of seeds.", "the many candles on the walls"),
"White blossom branches": "The outer branches of a giant tree, hidden in clouds of white blossom, petals drifting through the air. Mossy bark, small bells on ribbons and birds' nests.",
"Glowing heartwood": ("A deep round chamber inside a giant trunk, its walls of golden wood glowing from within, ring behind ring. Drops of amber and smooth carved spirals.", "the glowing golden wood"),
"Crown above the clouds": "The very top of a giant tree, a wide platform of woven branches in a ring of shining silver leaves, above a sea of clouds. Silver seed pods and ribbons.",
}
C = {
"Man afraid of heights": ("A big, muscular wolfkin man clinging to a stout wooden post with arms and legs, his eyes squeezed shut.", "He stands beside the post with open eyes and a proud grin, both thumbs up.", None),
"Songbird catcher": ("An elf man in a green hat, kneeling at a cut branch and painting it with thick glue, an empty bird cage beside him.", "He sits stuck to his branch with roped hands and a very cross face, white feathers glued all over him.", None),
"Peach with a golden stone": ("A giant half-eaten peach, its stone a big lump of pure, shining gold.", "The giant half-eaten peach has only a wet, empty hollow where its stone was.", .8),
"Sewn-up leaf": ("A giant green leaf on a thick upright twig, sewn up into a bag with grass thread, the corner of a small box sticking out.", "The giant leaf hangs open, slack and empty on its twig, a few loose grass threads on it.", 1.4),
"Giant drop of amber": ("A drop of golden amber as tall as a person, hardened on a stump of bark, a warm light inside it.", "Only the stump of bark is left, with a few golden crumbs on it.", 1.2),
"Burst wool pod": ("A brown seed pod as tall as a person, burst open down its front, soft white wool swelling out of it.", "The brown pod stands open and empty, a few white flakes on its edges.", 1.0),
"Magpie's shiny nest": ("A big magpie in a round nest full of spoons, keys and buttons, a golden crown set with jewels among them.", "The magpie sits in its nest with a glittering spoon in its beak, and the crown is gone.", 1.0),
"Small tree of life": ("A small white tree in a ring of mossy stones, with silver leaves and round fruits that glow warm and red.", "The little white tree has only its silver leaves, without fruit or glow.", 1.5),
"Spears in blossom": ("A wooden rack of long spears that have begun to grow, green leaves and pink blossoms sprouting out of every shaft.", "The rack is one thick, round bush full of pink blossoms, only a few spear tips looking out.", 1.6),
"Swollen sap knot": ("A fat knot of wood, swollen like a balloon, boiling golden sap spraying from its cracks.", "The knot of wood is small and wrinkled, the last drop falling from a little pipe in its side.", 1.1),
"Drumming woodpecker": ("A huge woodpecker with a red head on a dead hollow stump, hammering so hard that splinters fly.", "The stump is wrapped in thick green moss, and the woodpecker on it looks at it in silence, quite puzzled.", 1.7),
"Giant squirrel": ("An angry red squirrel as big as a bear on a heap of nuts, hurling nuts as big as heads.", "The giant squirrel sits on a heap of nutshells with fat cheeks, nibbling at a big nut.", 1.6),
"Door with a leaf lock": ("A round wooden door in a thick ring of living roots, shut tight, a hollow in the shape of a leaf in its middle.", "The round door stands wide open in its ring of roots, a green leaf shining in the hollow.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man afraid of heights": ('A tall, strong, fit wolfkin woman in a leather top and trousers, clinging to a stout wooden post with arms and legs, her eyes squeezed shut.', 'The tall, strong wolfkin woman in a leather top and trousers stands beside the stout wooden post with open eyes and a proud grin, both thumbs up.', None),
 "Songbird catcher": ('A pretty elf woman with short copper hair and a green hat, kneeling at a cut branch and painting it with thick glue, an empty bird cage beside her.', 'The elf woman with short copper hair and a green hat sits stuck to her branch with roped hands and a very cross face, white feathers glued all over her clothes.', None),
}
