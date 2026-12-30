# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Canal bridge": "A dirty green canal between tall leaning houses, with a crooked stone bridge and a few moored boats. Worn steps, iron rings and dripping pipes.",
"Back alley": "A narrow alley between high brick walls, with rubbish bins, iron ladders and one dim lamp over a crooked back door. Barred windows and dripping gutters.",
"Slum yard": "A muddy yard walled in by shacks made of old doors and boards, stacked three high, with washing lines across. Rickety ladders, tin chimneys and rain barrels.",
"Night market": "A covered brick passage lined with small wooden stalls under hooded red lamps, selling keys, daggers, wigs and watches. Dark curtains and iron-bound boxes.",
"Gambling cellar": ("A low smoky brick cellar with green card tables, a big painted wheel of fortune and three trapdoors along the back wall. Stacks of coins and overturned chairs.", "low lamps over the tables"),
"Dead-end court": "A small court closed in by blank brick walls, where one piece of the wall stands open as a secret door. Bricked-up windows, a dry drain and a heap of rags.",
"Sewer harbour": ("A big round brick sewer with a slow green stream along its back, where thieves' flat boats lie tied up. Iron gratings, brick arches and heaps of sacks.", "a row of lamps above the boats"),
"Thieves' roofs": "A flat roof high above a city, among crooked brick chimneys, skylights and ropes stretched from house to house. Plank bridges, weathercocks and slate gables.",
"Thieves' school": ("A bare classroom whose walls are covered with dozens of doors, locks and windows for practice. Low wooden benches, a table of lockpicks and hanging ropes.", "a lamp on the teacher's desk"),
"Thieves' den": ("A warm brick cellar with worn sofas, shelves of stolen silver, and coats and purses on a hundred hooks. Velvet cushions and a round stove.", "the fire in the stove"),
"Thieves' court": ("A vast stone vault under a city, with balconies of scrap wood on every side and a throne built from stolen chairs. Patched banners, ropes and heaps of loot.", "dozens of stolen street lamps"),
"Broken bank vault": ("A round steel bank vault with hundreds of small drawers torn open, and a giant round door hanging from one hinge. Spilled coins, crowbars and bent bars.", "thieves' lanterns shining on the steel"),
}
C = {
"Stolen golden mayor": ("A statue of a stout mayor hidden under a sheet that is too short, its shining golden shoes and the golden tip of its cane showing.", "Only the crumpled sheet is left, in a small heap on the ground.", 1.2),
"Box in a lamp": ("A tall unlit iron street lamp, a small box hidden behind its dirty glass.", "The little glass door of the iron street lamp hangs open, and the box is gone.", 2.0),
"Honest finder": ("A strong orc woman in plain work clothes, sitting on a crate and patiently holding up a lost purse full of coins.", "She stands there laughing with a travel bag on her back, a red purse at her belt.", None),
"Pickpocket": ("A catfolk woman in a patched cloak, one careful hand in the pocket of a dressed-up dummy that is hung with little bells.", "She stands tied arm in arm to the dummy, her wrists roped together, with a sour face among all the little bells.", None),
"Stuffed unicorn": ("A dusty stuffed unicorn on a wooden stand, its long silver horn still shining with magic.", "The stuffed unicorn stands there without its horn, a tuft of straw sticking out of its forehead.", 1.5),
"Stolen pie cart": ("A baker's wooden handcart full of golden pies, with one wheel off and a stone under its axle.", "The handcart leans on its stone with nothing on it but crumbs.", 1.0),
"Scratched black safe": ("A black iron safe with a brass dial, a big handle and scratches all over its door.", "The thick iron door stands wide open, and the red velvet shelves inside are empty.", .8),
"Miracle cure cart": ("A painted wooden cart like a small stage, with rows of coloured medicine bottles, rolled bandages and a big wooden tooth on its roof.", "The shelves of the painted cart are nearly bare, with a few empty bottles lying on them.", 1.7),
"Magnet and thief": ("A giant red horseshoe magnet on a handcart, pulling the sword, daggers and belt off an angry thief, who tries to hold on to them.", "The magnet is thickly covered with daggers and swords. The thief stands empty-handed, holding up his trousers.", 1.2),
"Ball of fighting cats": ("Seven alley cats fighting over a fish head, one wild ball of claws, teeth and flying tufts.", "The seven cats sit side by side, each eating its own sardine.", .7),
"False blind beggar": ("A ragged man with dark glasses holding his long coat wide open, its lining full of shining knives. Two grinning, hooded thieves help themselves to them.", "His coat is buttoned up to his chin, and the two hooded thieves stand there with empty hands.", None),
"Angry debt collector": ("A huge orc man in a tight waistcoat and a small round hat, a thick book under one arm, swinging his big fist with a furious face.", "He lifts his small hat with an embarrassed smile, the book shut under his arm.", None),
"Door with a peephole": ("A heavy bolted wooden door in its own brick frame, two suspicious eyes looking out of a narrow slot.", "The door stands wide open in its frame, and a skinny doorman beside it waves everyone through.", 2.0, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Honest finder": ('A strong, handsome orc man with a black topknot, in a plain work shirt and leather apron, sitting on a crate and patiently holding up a lost purse full of coins.', 'He stands there laughing in his plain work shirt and leather apron with a travel bag on his back, a red purse at his belt.', None),
 "Pickpocket": ('A lean catfolk man in a patched cloak, waistcoat and trousers, one careful hand in the pocket of a dressed-up dummy that is hung with little bells.', 'He stands in his patched cloak, tied arm in arm to the dressed-up dummy, his wrists roped together, with a sour face among all the little bells.', None),
}
