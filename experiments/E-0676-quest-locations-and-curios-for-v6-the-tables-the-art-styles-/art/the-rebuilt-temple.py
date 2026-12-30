# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Fallen columns": "Huge broken marble columns lying in the long grass like felled trees, with thick ivy on them. Carved column tops, poppies and a few cypresses.",
"Builders' camp": "Rows of patched canvas tents around cooking fires, with red flags between them. Shovels, buckets and heaps of stone.",
"Stonecutters' yard": "A yard full of square white stone blocks, with two tall wooden cranes standing over them. Mallets, chisels, thick ropes and half-carved columns.",
"Lime kiln": "A round stone oven as high as a house, with white smoke at its top and a red glow in its mouth. Heaps of white stone, firewood and dusty sacks.",
"Temple front": "A wide temple front of old grey stone columns and new red ones, all wrapped in wooden scaffolding. A cracked marble gable, broken steps and stone blocks on rollers.",
"Carpenters' shed": "A long open shed of rough posts and beams, with saw benches and heaps of planks. Two huge carved doors, only half finished, lean there among saws and curled shavings.",
"Tree hall": "An old marble temple hall without a roof, with great oaks growing between its columns. Pulleys and ropes hang from their branches. Roots, moss and stacked new bricks.",
"High scaffold": "The top of a tall wooden scaffold, with ropes, beams and ladders around it, and treetops far below. Buckets of mortar, a pulley wheel and the points of new red columns.",
"Goddess wall": ("A tall old hall with a wall picture of a kind goddess, one half of it already painted over with a red horned god. Paint pots, ladders and cracked marble columns.", "oil lamps hanging from the ladders"),
"Digging pit": "A deep square pit in yellow clay, with ladders and wooden props. The carved walls of an even older temple show in its sides. Buckets on ropes and broken clay jars.",
"Bronze foundry": ("A dark brick hall with a giant bronze hand, still glowing red, in a deep pit between roaring furnaces. Iron chains, big ladles, bellows and heaps of coal.", "the roaring furnaces and the glowing bronze"),
"Unfinished dome": ("A vast round hall of red marble under the bare wooden ribs of a dome, with a giant red horned god in scaffolding at its back. New columns and stacks of copper roof plates.", "soft daylight, and iron fire bowls"),
}
C = {
"Golden column top": ("The carved stone top of a column, standing on the ground, all its curled leaves beaten out of pure, shining gold.", "Only the bare, plain stone of the column top is left, without a single leaf.", .9),
"Box in mortar": ("A big block of hard grey mortar, one half of a small locked wooden box sticking out of it.", "The block of mortar has a square, empty hole in it.", .7),
"Unpaid stonemason": ("A strong woman in dusty work clothes, sitting on a marble block with a grim face and turning her empty purse upside down.", "She sits on the marble block with a big smile, a stone hammer over her shoulder.", None),
"Prophet with a turnip": ("An orc man in a long white robe with a red demon mark on it, standing on an upturned bucket. With burning eyes he holds up a big turnip in both hands.", "He sits on the bucket with a sour face, his wrists roped together and the turnip on a string around his neck.", 1.3),
"Giant bronze head": ("The huge bronze head of an old god, lying on one ear, its long curly beard shining like gold.", "The huge bronze head lies there with a smooth, bare chin.", 1.1),
"Crate of window glass": ("An open upright crate of rough boards with big panes of red, blue and yellow glass, packed in straw.", "The crate is empty except for straw.", 1.0),
"Golden roof bird": ("A big golden bird with spread wings, tied to a wooden stand with many knotted ropes.", "The wooden stand is empty, with loose ropes hanging from it.", 1.2),
"Goddess with a jug": ("A mossy stone goddess, pouring softly glowing blue water from her jug into a round basin. A row of silver cups stands on its edge.", "The goddess's jug and the basin are empty, and the silver cups stand upside down on its edge.", 1.6),
"Idol on a prop": ("A huge red stone idol of a horned god with glowing red eyes, tilted far over on its base and held up only by one thin wooden prop.", "The idol lies on its face beside its base, broken in three pieces. Nothing glows any more.", 2.0),
"Falling scaffold boards": ("A tall, crooked wooden scaffold with loose boards. Bricks, planks and buckets of mortar crash down from it through the air.", "The scaffold stands straight, every board tied tight with rope. Nothing falls any more.", 2.1),
"Crane with a demon's head": ("A strict catfolk woman in a red robe at a small wooden crane, lowering a horned stone head onto a big headless stone demon, whose clawed hands are already moving.", "She sits on a crate with her feet stretched out. The horned head lies on the ground, and the headless stone demon stands stiff.", 2.0),
"Stonecutter with hiccups": ("A dusty, unhappy stonecutter on a marble block, shaken by a mighty hiccup, his cheeks puffed out. A mallet flies from his hand, and a heap of more lies beside him.", "He sits calmly on his marble block with his eyes half closed, a mallet safe in his lap.", None),
"Hungry stone face": ("A giant grey stone face between two broken columns, its lips pressed together and its brows drawn down. A big empty stone bowl stands before its chin.", "The mouth of the giant stone face is wide open like a doorway, and it looks content.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Unpaid stonemason": ('A strong, broad-shouldered man with a short red beard, in dusty work clothes, sitting on a marble block with a grim face and turning his empty purse upside down.', 'The strong, broad-shouldered man with a short red beard, in dusty work clothes, sits on the marble block with a big smile, a stone hammer over his shoulder.', None),
 "Prophet with a turnip": ('An orc woman with a long black braid, in a long white robe with a red demon mark on it, standing on an upturned bucket. With burning eyes she holds up a big turnip in both hands.', 'The orc woman with a long black braid, in a long white robe with a red demon mark on it, sits on the upturned bucket with a sour face, her wrists roped together and the turnip on a string around her neck.', 1.3),
}
