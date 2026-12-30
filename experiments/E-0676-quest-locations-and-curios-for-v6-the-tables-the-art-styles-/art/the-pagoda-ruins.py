# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path through high grass": "A plain of yellow grass taller than a person, with the broken tops of pagodas rising out of it like masts. Fallen roof tiles, old stone posts and a few thorn trees.",
"Leaning pagoda": "A tall pagoda of white bricks leaning far over to one side, held up by a row of long wooden beams. Curved roof edges with little bells, and loose bricks.",
"Field of small pagodas": "Dozens of old stone grave pagodas, hardly higher than a hut, standing close together in rows. Moss, chipped carvings and stone bowls for incense.",
"Fallen pagoda": "A tall brick pagoda lying on its side in the grass, broken into thick slices like a giant loaf. Bent roof edges, scattered tiles and a bronze spire.",
"Hollow pagoda": "The inside of a brick pagoda whose floors have all fallen in, eight bare walls rising to a small patch of sky. Broken beams, empty niches and hanging creepers.",
"Dragon-painted room": ("The ground floor of an old pagoda, its eight walls painted with blue dragons and clouds that are peeling off in big pieces. A cracked stone altar and red wooden pillars.", "bronze oil lamps on the altar"),
"Dry lotus pond": "A wide stone pond without water, full of dry brown lotus stalks, with a zigzag stone bridge across it. Carved railings, cracked mud and an old stone boat.",
"Stone turtle road": "An old road lined with huge stone turtles, each carrying a tall worn stone tablet on its back. Moss, yellow grass and broken pagodas far behind.",
"Grass cutters' camp": "A mown clearing with round haystacks and straw tents. Long scythes leaning on a broken pagoda wall, wooden rakes and a cooking pot over cold ashes.",
"Iron pagoda": "A narrow pagoda of dark, rusty iron, streaked with burn marks from lightning, alone in a ring of scorched ground. Iron bells, bent roof edges and black stumps.",
"Ring of nine pagodas": "A ring of nine broken pagodas, each of a different colour and shape, brick, white stone, green tiles and red wood. Fallen roofs, bronze spires and grass in the cracks.",
"Last whole pagoda": "One unbroken pagoda, nine floors high, with red pillars, curved green roofs, golden bells and a light in every window. Stone lions, and yellow grass all around.",
}
C = {
"Pagoda counter": ("A dragonkin man on a camp stool, hopelessly tangled up in long paper lists, a big wooden abacus on his knees. He looks up and begs for help.", "He sits there laughing, the abacus under his arm and a packed bag on his back.", None),
"Roof dragon thief": ("An elf woman in a black mask and dark clothes, sitting on the ground. She ties a rope around a heavy stone dragon from a pagoda's roof.", "She sits there with roped hands and a sour face, the heavy stone dragon in her lap holding her down.", None),
"Red lacquer chest": ("A big chest of red lacquer with a brass lion's face for its lock. Gold coins shine through a hole in its rotten side.", "The lid stands open, the brass lion hanging from it by one nail. The chest is empty.", .75),
"Stone lotus": ("A big stone lotus bud on a stone stem, a small box just visible between its closed petals.", "The stone petals stand wide open, with nothing between them.", 1.4),
"Silver feather grass": ("A tall clump of grass with feathery plumes of real shining silver.", "Only a round patch of short green stubble is left.", 1.1),
"Sledge of grass mats": ("A wooden sledge loaded with thick rolls of freshly woven grass mats.", "The sledge is empty except for some loose straw.", .9),
"Nodding golden monk": ("A fat little monk of solid gold with a long pearl necklace, his head tipped forward in a nod. He sits on a red silk cushion on a stone block.", "The red silk cushion on the stone block is empty.", 1.2),
"Wild peach tree": ("A small crooked tree growing out of a heap of old bricks, full of fat pink peaches.", "The little tree has only its leaves left, and peach stones lie on the bricks.", 1.7),
"Golden spear pagoda": ("A little golden pagoda on a stone foot, streaming magic light into six eastern guards' spears that stand around it. Their blades glow brightly.", "The little pagoda is dark and has lost its top. The six spears around it have crumbled into rust.", 1.2),
"Swaying little pagoda": ("A narrow stone pagoda of five floors, leaning far over as if about to fall, its loose tiles and bricks raining down.", "The stone pagoda stands straight and still, thick wedges between its five floors.", 2.2),
"Sorcerer with bellows": ("A court sorcerer in eastern silk, pumping glowing green magic into a palace guard with big bellows. The guard is already swollen to twice his size.", "The bellows lie flat with a hole in them. A small guard sits there in armour that is much too big for him.", 1.4),
"Duelist at her tea": ("An eastern swordswoman in white, kneeling beside a small tea tray. A cup in one hand, she slashes with a very long sword in the other.", "She bows low beside her tea tray, the long sword lying in its sheath on the ground.", None),
"Turtle across the road": ("A living turtle of grey stone as big as a hut, a tall stone tablet on its back, fast asleep with its belly on the ground.", "The stone turtle stands up high on its four stone legs, with room to walk through under its belly.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Pagoda counter": ('A dragonkin woman on a camp stool, hopelessly tangled up in long paper lists, a big wooden abacus on her knees. She looks up and begs for help.', 'A dragonkin woman sits on a camp stool laughing, a big wooden abacus under her arm and a packed bag on her back.', None),
 "Roof dragon thief": ("An elf man in a black mask and dark clothes, lean and handsome, sitting on the ground. He ties a rope around a heavy stone dragon from a pagoda's roof.", "A lean elf man in a black mask and dark clothes sits on the ground with roped hands and a sour face, the heavy stone dragon from a pagoda's roof in his lap holding him down.", None),
}
