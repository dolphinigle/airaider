# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cliff road": "A road cut into the side of a high cliff of dark rock, the black towers of a castle far above. A low stone wall, iron lanterns and thorny bushes.",
"Castle drawbridge": "A black stone castle gate shaped like a tall coffin, behind a deep gorge with its wooden drawbridge down. Iron chains, narrow red windows and stone bats.",
"Black courtyard": "A square courtyard between high walls of black stone with narrow red windows, and one twisted bare tree. An iron-roofed well and a black coach.",
"Castle guard room": ("A low room of rough stone with racks of black armour and red shields, and a wall full of iron keys. A heavy table, stools and spears.", "a smoky iron fire basket"),
"Castle kitchen": ("A big vaulted stone kitchen with cold ovens thick with cobwebs. Hundreds of polished crystal glasses hang upside down from its beams, over a long, bare table.", "a silver candelabrum on the table"),
"Spiral stair tower": ("The bottom of a round tower of black stone with a wide stair winding up its wall, dark portraits of a noble family climbing beside it. Iron railings and a red carpet.", "candles beside the portraits"),
"Bat tower": "A high round tower room of dark timber where hundreds of tiny black coffins hang from the beams on cords. Open arches to the sky, and ladders.",
"Red carpet corridor": ("A long, high corridor of dark stone with narrow windows of coloured glass, throwing spots of red, blue and violet on the walls. Black pillars and carved doors.", "coloured light through the narrow windows"),
"Organ room": ("A tall room of black polished wood, a black pipe organ filling its whole back wall, its silver pipes shaped like towers. Velvet chairs and tall candle stands.", "red candles in the tall stands"),
"Fireside drawing room": ("A rich drawing room with a fireplace as big as a gate, its black stone carved like a bat with spread wings. Leather sofas, dark bookcases and heavy red curtains.", "the great fire"),
"Black great hall": ("A huge hall of black stone with an endless dining table for a hundred guests, long red banners and dark balconies on three floors. High-backed chairs.", "black iron chandeliers with red candles"),
"Count's crypt": ("A vaulted stone crypt with a great black marble coffin at the top of wide steps. Carved angels, iron gates and red roses.", "hundreds of burning candles"),
}
C = {
"Black treasure chest": ("A big black treasure chest with golden bands and a silver lock shaped like a bat, its wings spread over a round dial.", "The lid of the black chest stands open, and there is nothing in it but its red lining.", .65),
"Armour with a box": ("An empty black suit of armour with red light glowing in its helmet, holding out a small iron-bound box with a big lock.", "The black armour stands dark and still with its arms hanging down, and the box is gone.", 1.1),
"Rusted knight": ("A wolfkin woman standing stiffly in a full suit of badly rusted armour, unable to move, her unhappy face looking out of the open helmet.", "She stretches both arms high above her head and laughs, the joints of her armour shining.", None),
"Castle jailer": ("A broad orc woman with bite marks on her neck and a ring of keys at her belt, sitting on a big iron ball and polishing a heavy iron collar.", "She sits on the iron ball and sulks, chained to it by the collar around her neck, her wrists in irons.", None),
"Vampire dust": ("A gentleman's fine black clothes sitting in a red armchair, a wooden stake through the waistcoat. They are filled to the collar with silver dust that glitters like stars.", "The fine clothes lie flat and empty in the red armchair, with the stake on top of them.", .9),
"Barrel of beetroots": ("An open wooden barrel heaped with dark red beetroots with their leaves on.", "The barrel is empty, its inside stained dark red.", .75),
"Vain painted countess": ("A living portrait in a golden frame on an easel: a pale vampire countess with fangs, admiring herself, her arm and a real pearl necklace hanging out of the frame.", "The painted countess smiles out of her golden frame with delight and a bare neck, and the necklace is gone.", 1.3),
"Soft guest bed": ("A huge soft bed with black curtains, red blankets and a mountain of pillows.", "The red blankets are rumpled, and the flat pillows lie all over the bed.", 1.2),
"Three sleeping vampires": ("Three pale vampires with fangs, in armour, fast asleep in three open coffins side by side in a wooden rack. The lids lean beside them.", "All three coffins in the rack are closed, each lid held shut by a row of thick iron nails.", 1.2),
"Axe-swinging suits of armour": ("Two empty suits of black armour with red light in their helmets, standing face to face and chopping their long axes down between them.", "The two suits of armour stand straight and still, their axes held upright, the way between them free.", 1.3, "figure"),
"Bat with a letter": ("A bat as big as a goose on a wooden perch, its wings spread to fly off, a sealed letter tied to its leg.", "The bat sits on its perch and munches a pear, and the letter is gone from its leg.", 1.1),
"Swinging blade": ("A huge curved steel blade on a long shaft in a tall iron frame, swinging like the pendulum of a clock.", "The blade hangs still at one end of its iron frame, tied to it with thick rope.", 1.8),
"Wall of organ pipes": ("A wall of tall silver organ pipes standing close together, a little keyboard built into it.", "The two middle pipes lie on the ground, and there is a gap in the wall of pipes, wide enough to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Rusted knight": ('A wolfkin man, tall and in his prime, standing stiffly in a full suit of badly rusted armour, unable to move, his unhappy face looking out of the open helmet.', 'A wolfkin man in a full suit of armour with an open helmet stretches both arms high above his head and laughs, the joints of his armour shining.', None),
 "Castle jailer": ('A broad, strong orc man with a shaved head, bite marks on his neck and a ring of keys at his belt, sitting on a big iron ball and polishing a heavy iron collar.', 'A broad orc man with a shaved head sits on a big iron ball and sulks, chained to it by the heavy iron collar around his neck, his wrists in irons.', None),
}
