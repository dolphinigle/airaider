# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Ship's bow gate": "A town gate made of a wooden ship's bow sawn in half, with a rowing boat on a tall pole at each side as a watchtower. Anchors, chains and a fence of scrap wood.",
"Street of old doors": "A narrow street of crooked houses built only of old wooden doors in every colour, most of them with their handles still on. Tin chimneys, washing lines and rope ladders.",
"Valley of junk": "Hills of junk as high as church towers: broken chairs, cartwheels, pots, ladders and rusty anchors. Crooked plank paths and a leaning crane.",
"Shop of odd things": ("A dark wooden shop packed to the roof with stuffed animals, glass eyes, wooden legs, dusty bottles and bird cages. Crooked shelves and a counter made of a coffin lid.", "coloured glass lamps over the counter"),
"Bathtub fountain": "A little square with a fountain of seven old bathtubs stacked up like a tower, water running from one to the next. Crooked scrap houses, benches made of bedsteads.",
"Tower of carts": "A leaning tower of wooden farm carts piled up as houses, with ladders, flowery curtains and smoking stove pipes. Hanging buckets and wagon wheels.",
"Tin workshop": ("A wide workshop with walls of flattened pots and pans, giant hammers and high stacks of shining tin. Anvils, big shears and hanging kettles.", "the coals of a forge"),
"Lane of stoves": ("A narrow lane under low tin roofs, dozens of odd old iron stoves side by side, glowing and steaming. Crooked stove pipes, kettles and coal buckets.", "the glowing stoves"),
"Bottle yard": "A small yard with walls of coloured glass bottles and strings of hanging glass, throwing red, green and blue light everywhere. Crates of bottles and a bottle glass door.",
"Room of old coaches": ("A long room made of three old wooden coaches joined together, with velvet benches, small windows and swinging lamps. Gilded doors, luggage racks and a tin stove.", "the swinging coach lamps"),
"Scrap goblin square": "A wide square with a giant goblin built of scrap, as high as a church, with cartwheels for eyes and rakes for teeth. Crooked houses of doors and tin, and strings of flags.",
"Junk palace": ("A grand hall patched together from half a stone church, half a wooden ship and half a gilded ballroom, a huge four-poster bed as its throne. Crooked chandeliers and torn curtains.", "crooked chandeliers full of candle ends"),
}
C = {
"Goblin scrap buyer": ("A green goblin man in a waistcoat behind a big pair of brass scales, a dish of gold coins before him. A board painted with a cooking pot hangs over him.", "He proudly wears a dented cooking pot like a crown. The dish of gold is empty.", 1.0),
"Goblin claw game": ("A crooked glass cabinet on legs, a rusty iron claw hanging on strings inside it, over one small locked box.", "The claw hangs over nothing. The glass cabinet is empty.", 1.6),
"Knight with left boots": ("A handsome knight, a man in shining armour with one bare foot, sitting helplessly before a big heap of old boots, every one a left boot.", "He stands there with a boot on each foot and a big grin, his helmet under his arm.", None),
"Crooked merchant": ("A sly elf woman in a gaudy coat behind the striped curtain of her booth. She paints green scales on melons, and a row of finished false dragon eggs lies before her.", "She stands beside the bare booth, tied up in the striped curtain like a parcel, half a melon on her head.", 1.7),
"Barrel of broken wands": ("A wooden barrel full of broken magic wands, little coloured sparks and stars jumping out of it.", "The barrel is empty and dark, one last spark on its edge.", 1.1),
"Drawers full of tools": ("An old wooden chest of drawers, every drawer hanging open, full of rusty hammers, saws, tongs and shovels.", "All the drawers hang open and empty, one bent nail in the lowest.", 1.1),
"Monkey's paw": ("A dried monkey's paw on a velvet cushion under a glass dome, golden rings with big jewels on its three raised fingers.", "The glass dome lies beside the bare velvet cushion.", .6),
"Patchwork sofa": ("A huge, soft sofa sewn together from ten different ones, with fat cushions and a pile of woollen blankets.", "The patchwork sofa sags, its cushions flat, its blankets crumpled.", .9),
"Bathtub catapult": ("A catapult made of an old bathtub and bedsprings, loaded with pots and pans. It is aimed at a goblin guard hut made of old doors, a goblin man looking out.", "The bathtub stands straight up, empty. The hut is only a heap of doors, a dizzy goblin looking out of it.", 1.4),
"Punching machine": ("A crooked machine of bedsprings and scrap iron, six red boxing gloves shooting out of it on long springs.", "All six boxing gloves hang down limp from the machine on their long springs.", 1.6),
"Goblin with alarm machine": ("A green goblin man turning the crank of a crooked alarm machine. A leather belt drives its big wheel of bells and tin trumpets, which shakes and blares.", "He turns the crank with a red face, but the belt hangs loose and the big wheel stands still.", 1.5),
"Goblin out of a cannon": ("A patched iron cannon in a cloud of smoke, shooting out a green goblin man with a pot on his head, a long rope tied to his foot.", "He stands sadly beside the cold cannon, the pot under his arm, the rope still tied to his foot.", 1.2),
"Gate of bedsteads": ("A gate of iron bedsteads between two thick wooden posts, tied shut with a giant knot of ropes and belts.", "The gate of bedsteads stands open between its posts, the cut knot on the ground.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight with left boots": ('A tall, beautiful, broad-shouldered human woman knight of about forty-five with short grey-streaked hair, strong cheekbones and laugh lines, in shining full plate armour from neck to knee, one foot in a boot and one bare. She sits helplessly before a big heap of old boots, every one a left boot.', 'The tall, beautiful, broad-shouldered woman knight of about forty-five with short grey-streaked hair, strong cheekbones and laugh lines stands there in full plate armour, a boot on each foot, with a big grin, her helmet under her arm.', None),
 "Crooked merchant": ('A sly, handsome elf man with sleek black hair, in a gaudy coat, behind the striped curtain of his booth. He paints green scales on melons, a row of finished false dragon eggs before him.', 'A handsome elf man with sleek black hair stands beside a bare booth, tied up in the striped curtain like a parcel, half a melon on his head, his face sour.', 1.7),
}
