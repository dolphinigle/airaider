# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Field of craters": "A brown field full of round craters, burnt tree stumps and smashed wagons, with a low iron fort on the horizon. Bent swords and cannonballs in the mud.",
"Ditch of iron jaws": "A deep ditch full of iron traps as big as wagons, their toothed jaws wide open, below a sloping grey iron wall. Thick springs and chains.",
"Iron fort gate": "A squat iron gate between two round turrets, each with three long cannons sticking out of its slits. Rivets, soot stains and iron spikes.",
"Target yard": "A square yard with a long row of painted wooden soldiers, all full of holes, in front of a sandbag wall. Splinters, dented cannonballs and iron rails.",
"Iron wall top": "The broad top of an iron fort wall, with a row of iron domes, short chimneys and red flags, and a wide empty plain behind. Hatches and cannon barrels.",
"Cannon gallery": ("A long curved iron gallery where brass arms reach out of the wall, each holding a cannonball ready over the open back of a cannon. Gears and rails.", "small red lamps over the cannons"),
"Cannonball store": ("A low stone vault with black cannonballs stacked up to its roof, and a slanted iron chute where more of them wait to roll. Iron hooks and hoists.", "an iron lantern on a chain"),
"Powder cellar": ("A cellar of oak powder barrels behind copper rails, under low stone arches. Copper scoops, sacks and thick felt curtains.", "small lamps behind thick glass"),
"Hall of empty armour": ("A long steel hall with two rows of polished suits of armour on stands, one above the other, all facing the middle. Racks of spears and steel arches.", "cold white lamps"),
"Unused barracks": ("A grey room with two rows of iron beds, perfectly made and covered with thick dust. Closed lockers, folded blankets and empty boot racks.", "one bare lamp on the ceiling"),
"Giant cannon dome": ("A round steel dome with one gigantic cannon, as long as a ship, pointing out through a slit of bright sky. Huge gears, rails and shells.", "work lamps on the giant cannon"),
"Fort command room": ("A round iron room with an empty iron throne before a wall of brass speaking tubes and small glass windows. Levers, dials and cables.", "rows of small red lamps"),
}
C = {
"Cannon shell full of gold": ("A tall brass cannon shell standing upright without its tip, filled to the rim with gold coins.", "The brass shell lies on its side, black and empty inside.", 1.1),
"Pile of cannonballs": ("A neat pile of black iron cannonballs, a small locked box stuck deep between them.", "The pile of black cannonballs has a deep hole in it, and the box is gone.", .8),
"Knight behind a shield": ("An elf woman in battered armour, crouching behind a big round shield full of dents and holes, her eyes shut tight.", "She stands tall with a fearless laugh, the battered shield on her arm and her sword raised.", None),
"Shouting fort commander": ("A proud dragonkin woman in splendid plate armour, sitting on a stool and shouting through a brass speaking trumpet at a small cannon on four iron legs.", "She sits stiff and furious in her armour, a padlock on every joint and her wrists chained together. The little cannon sleeps beside her.", None),
"Armour with copper ivy": ("An empty suit of steel armour on a stand, completely overgrown with ivy whose leaves are real shining copper.", "The suit of armour stands there bare, without a single leaf.", 1.1),
"Uniform sewing machine": ("An iron sewing machine as big as a table with four thin arms, a high pile of new blue uniform coats on it.", "The four arms of the iron sewing machine stand still over a bare table.", 1.2),
"Old war horse": ("A sad old grey war horse in battered armour, its head hanging, wearing a gleaming silver mask with a ruby as big as a fist.", "The grey war horse stands calmly with a bare face and soft eyes, its ears pricked up.", 1.4),
"Perfectly made bed": ("A soldier's iron bed with a fat white pillow and a thick warm blanket, made perfectly, without a single crease.", "The iron bed is thoroughly rumpled, the pillow flat and the blanket hanging down.", .7),
"Box of bombs": ("A small cannon on four iron legs, fast asleep on top of an open box of round black bombs, their fuses hanging out over the edge.", "Only four bent iron legs stick out of the black, smoking box.", 1.2),
"Stamping machine": ("An iron machine on two thick legs with blocks of iron for feet, one foot raised high to stamp, the ground cracking under the other.", "The iron machine sits on the ground, its two iron feet stretched out before it.", 1.6),
"Armour with alarm bell": ("An empty suit of armour with red light glowing in its helmet, its iron hand on the rope of a big alarm bell in a wooden frame.", "The armour lies in a heap of loose, dark pieces under the silent bell.", 1.5),
"Giant crossbow": ("A wooden crossbow as big as a cart on a stand, shooting one bolt after another, as long as spears.", "The cut string of the giant crossbow hangs down, and one last long bolt lies on the ground.", 1.3),
"Spiked turnstile": ("A tall iron turnstile between two posts, its many spiked arms closing the whole way from top to bottom.", "All the spiked arms of the iron turnstile are folded up against one post, and the way beside them is free.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Knight behind a shield": ('An elf man with short blond hair and broad shoulders, in battered armour, crouching behind a big round shield full of dents and holes, his eyes shut tight.', 'An elf man with short blond hair, in battered armour, stands tall with a fearless laugh, a dented round shield on his arm and his sword raised.', None),
 "Shouting fort commander": ('A dragonkin man, proud and powerfully built, in splendid plate armour, sitting on a stool and shouting through a brass speaking trumpet at a small cannon on four iron legs.', 'A dragonkin man sits stiff and furious in splendid plate armour, a padlock on every joint and his wrists chained together. A little cannon on four iron legs sleeps beside him.', None),
}
