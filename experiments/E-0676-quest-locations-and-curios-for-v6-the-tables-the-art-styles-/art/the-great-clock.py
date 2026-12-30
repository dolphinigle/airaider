# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
S = "a dark sky full of stars"
R = {
"Giant clock face": ("A white clock face as wide as a mountain, with black hands as long as bridges, standing in a dark sky full of stars. Golden rims and iron balconies.", "the white glow of the clock face", S),
"Island of gears": ("Golden gears as big as village squares, floating flat in a dark sky full of stars, one above the other like stairs. Thin chains and little brass bridges.", "starlight shining on the gold", S),
"Inside the clockwork": ("A narrow passage through the works of a clock, with hundreds of brass wheels of every size turning close together behind it. Thin rods, springs and ruby bearings.", "small oil lamps between the wheels"),
"Pendulum gorge": ("A gorge between two riveted brass walls, with a golden pendulum as big as a house swinging slowly through it. Iron ladders, chains and giant screws.", "round amber lamps on the walls"),
"Hall of springs": ("A low hall with a row of blue steel springs, each coiled up like a snail shell and as high as a barn. Iron clamps, bolts and oil drops.", "cold blue lamps"),
"Clock keeper's room": ("A tiny room squeezed in between big brass wheels, with a narrow bed, a small stove and shelves full of oil cans. A kettle and a patchwork blanket.", "the fire in the small stove"),
"Cuckoo's wooden house": ("The inside of a giant cuckoo clock, all carved wooden leaves and painted flowers, with high double doors at its back. Pine cones on chains and a feathered perch.", "carved wooden lanterns"),
"Time-stopped tea room": ("An elegant tea room with falling cups, splashing tea and flower petals hanging still in the air. White round tables, slim chairs and silver cake stands.", "candles with unmoving flames"),
"Hall of giant hourglasses": ("A high pale stone hall with a row of hourglasses as big as towers, their sand pink, blue and gold. Brass frames, winding ladders and small sand heaps.", "the soft glow of the coloured sand"),
"Golden star dial": ("A long terrace before a huge dark blue enamel disc with golden stars, suns and comets. Golden railings and slim pointers.", "the glow of the golden stars", S),
"Midnight bell": ("A bronze bell as big as a hill, hanging under a roof of black beams, with two iron hammers like tree trunks beside it.", "lanterns on the black beams", S),
"Great golden wheel": ("A round hall where one gigantic golden wheel turns behind silver pillars. Golden cogs, diamond bearings and polished golden walls.", "blinding golden light from the wheel"),
}
C = {
"Cracked clock weight": ("A thick brass clock weight standing on the ground, gold coins shining out of a long crack in it.", "The brass weight is split wide open, hollow and empty.", 1.1),
"Giant clock cat": ("A striped cat as big as a cow, curled around a small locked box, with one yellow eye open.", "The giant cat is fast asleep with its chin on its paws, and the box is gone.", .9),
"Man dressed as cuckoo": ("A strong man in a homemade cuckoo costume of feathers, sitting tired on a stool. One hand is on his sore throat, the other waves for help.", "He stands there laughing in shirt and trousers, the feather costume in a heap beside the stool.", None),
"Stern clock keeper": ("A stern man with a pointed grey beard and a black tailcoat on a high-backed chair, winding up a red-eyed clockwork soldier with a key.", "He sits tied to the chair with thick rope, looking sourly at the clockwork soldier beside him, whose eyes are dark.", 1.0),
"Fallen silver moon": ("A round moon of pure silver with a sleeping face, standing on a short iron foot and glowing softly white.", "Only a round frame of black iron is left on the short foot, without any silver.", 1.1),
"Stand of pocket watches": ("A wooden stand like a small bare tree, dozens of gold and silver pocket watches hanging from it on chains.", "The wooden stand is bare.", 1.2),
"Stopped cuckoo clock": ("A tall carved wooden cuckoo clock on its own foot, its wooden cuckoo leaning far out with a golden egg in its beak.", "The wooden cuckoo leans out of the carved clock with its beak wide open, and the golden egg is gone.", 1.6),
"Tea at five o'clock": ("A small round table laid with a steaming teapot, warm cakes and cups around a little blue clock standing at five.", "The teapot is empty, only crumbs are left on the plates, and the little blue clock stands at six.", .9),
"Two duelling clock knights": ("Two clockwork knights on a round turning stand, knocking big dents into each other with their hammers.", "Both knights lie on the round stand in one heap of gears, springs and dented armour.", 1.4),
"Whipping clock spring": ("A broken coil of blue steel in a cracked iron frame, its long loose end whipping wildly far out through the air.", "The steel coil hangs wide, loose and still in its cracked iron frame.", 1.1),
"Nearly empty hourglass": ("A tall hourglass in a brass frame covered with small alarm bells, the last grains of its red sand running out.", "The top of the tall hourglass is full of red sand again, and the bells are still.", 2.0),
"Clockwork spider": ("A brass spider as big as a table with glowing red eyes and a key in its back, stabbing forward with its sharp front legs.", "The brass spider lies on its back with its legs folded over its belly, and its eyes are dark.", 1.0, "figure"),
"Fallen clock hand": ("A giant black iron clock hand, as broad as a door and as long as a wagon, fallen and standing on its edge like a wall.", "The iron clock hand lies there in two pieces, with a gap between them wide enough to walk through.", 1.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man dressed as cuckoo": ('A tall, strong woman of about forty with a square jaw, laugh lines and chestnut hair greying at the temples, sitting tired on a stool in a work shirt and trousers, with a homemade cloak and hood of cuckoo feathers over them. One hand is on her sore throat, the other waves for help.', 'The tall, strong woman of about forty, with laugh lines and chestnut hair greying at the temples, stands laughing in a work shirt and trousers, the feathered cuckoo cloak in a heap beside the stool next to her.', None),
 "Stern clock keeper": ('A stern, beautiful woman with a tight dark bun and a high-collared black dress on a high-backed chair, winding up a red-eyed clockwork soldier with a key.', 'A stern, beautiful woman with a dark bun and a high-collared black dress sits tied to a high-backed chair with thick rope, looking sourly at the clockwork soldier beside her, whose eyes are dark.', 1.0),
}
