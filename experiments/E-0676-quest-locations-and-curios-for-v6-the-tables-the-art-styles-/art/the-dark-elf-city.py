# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of purple lamps": ("A broad road through a huge dark cave, lined with purple lamps on thin iron posts. Black dripstones, and a black city of needle-thin towers glittering far behind.", "the purple lamps"),
"Black city gate": ("A narrow, very high gate of smooth black stone between two towers as thin as needles, with silver spiders above it. Iron doors, spiked railings and pale cave moss.", "purple lamps on the towers"),
"Street of silver doors": ("A narrow street of smooth black stone houses without windows, each of them with one round silver door. Thin iron lamp posts and little silver door knockers.", "purple street lamps"),
"Dark elf night market": ("A market square of black silk tents in a cave. Big stone bowls of glowing violet mushrooms, stalls of daggers, masks and small bottles, and silver chains.", "the glowing violet mushrooms"),
"Caged poison garden": ("A terraced garden of pale glowing flowers in a cave, every plant locked in an iron cage of its own. Black stone walls, thorny vines and dark glass watering cans.", "the pale glow of the flowers"),
"Needle bridge": ("A black stone bridge as thin as a blade between two high towers, over a gulf full of purple lights. Dripstones hanging from the cave roof, and narrow lit windows.", "purple lights in the depths"),
"Assassins' training hall": ("A high bare hall of black stone with ropes hanging from its roof. Straw dummies along its wall, and behind them hundreds of daggers stuck in wood.", "purple lamps on iron hooks"),
"Black velvet salon": ("A low, elegant room with black velvet sofas, purple curtains and tall silver candlesticks. Black marble tables, crystal glasses and a silver harp.", "candles in the silver candlesticks"),
"Hanging towers": ("Towers carved out of giant dripstones that hang from a cave roof, their windows shining high above a black lake. Thin bridges, silver railings and pale mist.", "purple light in the tower windows"),
"Poison shop": ("A narrow shop whose walls are thousands of tiny drawers and green glass bottles, up to a ceiling lost in the dark. A black counter, brass scales and a thin ladder.", "the glow of the green bottles"),
"Black council chamber": ("A steep round chamber of black marble with a ring of high black chairs around a purple flame, a dagger stuck in every chair. Rising stone steps and silver spider banners.", "the purple flame"),
"Silver spider temple": ("A vast black temple with a gigantic silver spider bending over an altar, its legs standing like columns. Silver webs, black stone bowls and purple silk.", "purple fires in stone bowls"),
}
C = {
"Judge with open hand": ("A white-haired dark elf woman with dusky violet skin, in a judge's black robe, writing at a desk. One hand is held out behind her back, heaped with gold coins.", "She writes on with a content smile, the hand behind her back empty.", None),
"Armchair full of needles": ("A black velvet armchair with hundreds of thin steel needles standing up from its seat, a small locked box among them.", "The velvet seat of the armchair is smooth and soft, without needles or box.", 1.1),
"Dark elf with sunhat": ("A white-haired dark elf woman with dusky violet skin and a huge straw sunhat, sitting on a packed suitcase. She beckons and holds up a little picture of the sun.", "She stands there beaming with her suitcase, her sunhat pushed back, the little picture pressed to her heart.", None),
"Dark elf painting nails": ("A white-haired dark elf man with dusky violet skin, an assassin in violet leather, sitting on a stool and painting his nails purple. Beside him is a board of painted faces, most crossed out.", "He sits with roped wrists and a black hood over his head, all ten purple nails spread out to dry.", None),
"Spider bottle of venom": ("A tall corked bottle of clear glass, shaped like a spider, on a black stand. The venom in it glows like a violet jewel.", "The glass spider bottle is uncorked, clear and empty.", 1.3),
"Shelf of silent boots": ("A black wooden shelf full of elegant soft black leather boots, pair beside pair.", "The shelf is empty except for one old boot with a hole in its toe.", 1.6),
"Stabbed portrait": ("The painted portrait of a haughty dark elf lord on an easel. A golden dagger with big, sparkling rubies is stuck right through his nose.", "The portrait still stands on its easel, with nothing but a hole in the lord's nose.", 1.7),
"Cabinet of antidotes": ("A black wooden cabinet with open doors and rows of little white bottles, each full of a softly glowing healing drink.", "The cabinet doors stand open, and all the little bottles are empty.", 1.6),
"Basin of blade poison": ("A black stone basin of glowing green poison, a dripping dagger on its edge. Beside it a straw guard melts away around one small cut.", "The basin is empty with a dry green ring inside. Of the straw guard only a boot and a green puddle are left.", 1.4),
"Giant perfume bottle": ("A huge bottle of cut glass, full of pink perfume. Thick pink poison mist hisses out around its loose stopper in a long cloud.", "The stopper sits tight in the huge bottle, without any mist.", 1.4),
"Lady with shadow warriors": ("A white-haired dark elf lady with dusky violet skin, making shadow figures with her hands before a lamp. Two black shadow warriors with daggers stand up beside her.", "She sits alone beside the lamp with her hands in her lap.", None),
"Shadow without an owner": ("A living black shadow without a body, standing upright like a tall man. It grasps with long thin hands, as if to strangle somebody.", "Only a small grey shadow is left, no bigger than a cat, sitting quietly on the ground.", 1.3, "figure"),
"Iron web gate": ("A double gate of black iron forged like a giant spider web between two posts, a heavy lock in its middle.", "Both halves of the iron web stand wide open between their posts, with a hole where the lock was.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Dark elf with sunhat": ('A dark elf man with dusky violet skin, short white hair, a neat travelling coat and a huge straw sunhat, sitting on a packed suitcase. He beckons and holds up a little picture of the sun.', 'He stands there beaming in his travelling coat with his suitcase, his sunhat pushed back, the little picture pressed to his heart.', None),
 "Dark elf painting nails": ('A dark elf woman with dusky violet skin and a long white braid, an assassin in violet leather, sitting on a stool and painting her nails purple. Beside her is a board of painted faces, most crossed out.', 'She sits in violet leather with roped wrists and a black hood over her head, all ten purple nails spread out to dry.', None),
}
