# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Pilgrims' stairs": "The foot of a wide red stairway up the side of a black volcano, with a small golden dragon on every post. Red paper lanterns and dark pines.",
"Red dragon gate": "A tall red wooden gate with a curved roof and two golden dragons on top, standing alone on a black slope. Thick ropes with tassels, and stone lanterns.",
"Stone lantern garden": "A quiet garden of small twisted pines, mossy stone lanterns and round grey rocks. A low bamboo fence and a little pond.",
"Lava fall": "A bright fall of glowing lava pouring down a high black cliff into a deep crack, with a small red shrine beside it. Black railings and incense bowls.",
"Monks' sleeping hall": ("A long, bare wooden hall with paper walls and neat rows of rolled-up beds. Folded red robes, wooden sandals and little tea tables.", "paper lanterns"),
"Gold leaf workshop": ("A monks' wooden workshop with low benches, small hammers and thin sheets of gold hanging on lines. Leather cushions, brushes and little golden dragons.", "oil lamps, shining on the gold"),
"Hall of small dragons": ("A long hall of red wooden pillars, its walls covered to the roof with thousands of tiny golden dragons. Incense bowls and red silk cushions.", "rows of candles before the golden dragons"),
"Dragon kite terrace": "A wide terrace on the side of a black volcano, with red and gold dragon kites as long as ships resting on wooden racks. Rope winches and long silk tails.",
"Red ribbon cave": ("A round cave of black rock, its roof hidden by thousands of red silk ribbons with golden knots. One big golden lamp shines behind them. Small stone altars and incense bowls.", "the big golden lamp behind the ribbons"),
"Great gong pavilion": "An open pavilion of dark carved wood, high above the clouds, with a golden gong as high as a house, hammered into a dragon's face. Red pillars and a long striking beam.",
"Crater altar": "A round stone altar with giant golden horns, on the rim of a glowing volcano crater. Red banners, bronze fire bowls and black rock.",
"Golden dragon hall": ("A huge red and gold hall around a golden dragon statue as big as a house. Thick red pillars, carved beams and silk banners.", "the bowls of fire beside the statue"),
}
C = {
"High offering bowl": ("A big bronze bowl full of gold coins, hanging high up by three chains in a tall iron frame.", "The bronze bowl hangs crooked by two chains in its iron frame, and it is empty.", 2.0),
"Puzzle pillar": ("A stone pillar with three turning rings, the parts of a carved dragon on them all out of line. A small box stands behind bars above them.", "The three rings show one whole dragon. The bars are open, and the box is gone.", 1.6),
"Half-shaven novice": ("A strong man in an orange monk's robe, one half of his head shaved, long hair on the other. He looks unhappily at a razor in his hand.", "He stands there in plain farm clothes with a huge grin under his half head of hair, the orange robe on the ground.", None),
"Thieving priestess": ("A dragonkin woman, a priestess in red and gold silk, kneeling beside a stone post and hiding stolen coins in her wide sleeve.", "She kneels chained to the stone post by an iron collar, her wrists in irons and the coins on the ground.", 1.1),
"Tree with golden leaves": ("A small old tree in a big stone pot, its leaves thin and shining like beaten gold.", "The small tree stands in its stone pot with bare branches.", 1.3),
"Pyramid of fruit": ("A tall pyramid of oranges, melons and grapes on a low red table.", "The low red table is empty except for some orange peel.", .85),
"Golden dragon mask": ("A golden dragon mask with ruby eyes and pearls for teeth on a wooden stand, thin smoke rising from its nose.", "The wooden stand is bare, with a black scorch mark on it.", 1.1),
"Giant teapot": ("An iron teapot as big as a barrel, steaming on a low brick stove, with a row of small cups.", "The stove is cold, the teapot has its lid off, and all the small cups are empty.", 1.1),
"Golden prayer wheel": ("A big golden prayer wheel in a red wooden frame, holy light streaming from it over a row of swords laid on a low stand.", "The golden wheel stands still and dark, and the low stand is bare. The swords are gone.", 1.2),
"Flame-spitting dragon": ("A bronze dragon statue on a stone base, spitting a long, roaring flame out of its open mouth.", "The bronze dragon's jaws are shut tight, a little thin smoke coming out of its nose.", 1.6, "figure"),
"Temple drummer": ("A muscular dragonkin man beating a giant red drum with two sticks. A big red dragon beside him just opens one sleepy eye.", "He leans on the silent drum with a smile, his sticks on the ground. The dragon is fast asleep.", 1.4),
"Tile-throwing monk": ("A fierce dragonkin woman in a red monk's robe beside a tall stack of stone tiles, hurling one of them.", "She bows low with her hands together. All the tiles in the stack are broken in two.", None),
"Door with a claw lock": ("A red double door in a stone frame, shut tight, with golden dragons on it. Its big golden keyhole has the shape of a dragon's claw.", "Both red doors stand wide open, with a claw sticking in the keyhole.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Half-shaven novice": ("A strong, fit, beautiful woman in an orange nun's robe, one half of her head shaved, long chestnut hair on the other. She looks unhappily at a razor in her hand.", 'A strong, fit woman in plain farm clothes stands with a huge grin, one half of her head shaved, long chestnut hair on the other, an orange robe on the ground.', None),
 "Thieving priestess": ('A dragonkin man, a broad-shouldered priest in red and gold silk, kneeling beside a stone post and hiding stolen coins in his wide sleeve.', 'A dragonkin man, a priest in red and gold silk, kneels chained to a stone post by an iron collar, his wrists in irons and coins on the ground.', 1.1),
}
