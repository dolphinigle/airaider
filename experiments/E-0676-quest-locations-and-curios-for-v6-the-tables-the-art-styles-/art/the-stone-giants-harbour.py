# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path above the harbour": "A cliff path above a busy harbour, with a stone giant as high as a mountain standing over its entrance, one foot on each side. White sails, roofs and grey cliffs.",
"Stone foot quay": "A quay around one gigantic stone foot, its toes as high as houses and green with seaweed. Mooring posts, wet ropes and small fishing boats.",
"Tavern between the toes": "A crooked little wooden tavern with yellow windows, squeezed in between two giant stone toes. Barrels, fishing nets and a lantern over its door.",
"Crane quay": "A row of tall wooden cranes with treadwheels, with the masts of many ships standing behind them. Coiled ropes, crates and hanging nets of sacks.",
"Giants' warehouse": ("A dark timber warehouse with shelves as high as houses, full of bales, sacks and crates as big as carts. Ladders, ropes and a wooden hoist.", "ship's lanterns on the tall shelves"),
"Harbour master's office": ("A room panelled in dark wood with a wall of brass speaking pipes, racks of little signal flags and one big round window over the water. A desk and a brass telescope.", "a brass lamp on the desk"),
"Cave under the heel": "A low dripping cave under a giant's stone heel, with green sea water and hidden rowing boats at its back. Seaweed, barnacles and small casks.",
"Inside the stone leg": ("The hollow inside of a giant's stone leg, with a zigzag iron staircase and walls white with salt and barnacles. Rusty railings, old ropes and puddles.", "ship's lanterns on the iron staircase"),
"Buoy yard": "A yard full of giant painted buoys, red, white and striped, standing in rows like fat chess pieces. Heavy chains, anchors and pots of paint.",
"Stone belt walk": "A high walkway along a giant's carved stone belt, with a huge buckle and nothing but sky and sea beyond. Stone folds of cloth, rope railings and gulls' nests.",
"Harbour mouth wall": "The end of a long sea wall between two giant stone feet, with the giant's body arching high above like a gate. Breaking waves, chains and seaweed.",
"Giant's lantern hand": "The palm of a giant's raised stone hand, high above the sea, with a huge iron fire bowl burning between his fingers. Stacked logs, a ladder and cracked stone.",
}
C = {
"Golem with its wages": ("A big stone golem in a docker's cap, staring in confusion at a heap of gold coins in its open hands.", "The stone golem gazes happily at a small yellow flower in its hands, without any coins.", 1.6),
"Box between barrels": ("Six fat herring barrels stacked in a pyramid, a small locked box jammed between them.", "The pyramid of barrels still stands, with an empty gap between them.", 1.5),
"Docker without work": ("A huge man with a red beard and a striped shirt, sitting sadly on a crate, his empty pockets turned out. He looks up hopefully.", "He stands on the crate, shows the muscles of both arms and laughs.", None),
"Giant's toenail seller": ("A sly catfolk man sitting on a small iron anchor, a tray of grey stone chips on his knees. With a salesman's smile he holds one up.", "He sits on the anchor, its chain wound around his waist, his wrists in irons, the empty tray upside down on his head.", None),
"Post of blue pearls": ("A thick old mooring post covered all over with open shells, a big shining blue pearl in every one of them.", "The mooring post is bare wood, with small pale rings where the shells were.", 1.3),
"Smugglers' herring crates": ("A stack of three wooden crates, the top one open. Under a thin layer of dried herring shine rolls of bright silk.", "All three crates are open, with nothing left but a few dried herrings.", 1.3),
"Golden toe ring": ("A golden ring as big as a cartwheel, thick and shining, chained to a short stone post.", "The stone post stands alone, a piece of broken chain hanging from it.", .95),
"Sailmaker with a needle": ("A friendly wolfkin woman with a huge needle, sitting on a heap of torn sail. Beside her is a big basket of bandages, and she beckons.", "She sits on the neatly folded sail with a satisfied smile, biting off the last thread, her basket empty.", None),
"Hammers in acid": ("An open vat of fuming green acid with several big stone hammers in it, already full of holes like old cheese.", "The vat has stopped fuming, and only a few bare wooden handles stick out of it.", 1.2),
"Crate-throwing golem": ("A big stone golem beside a high stack of crates, hurling a heavy crate with both arms. Another one is already smashing on the ground.", "The stone golem sits on its stack of crates with its hands in its lap.", 1.8),
"Woman throwing herrings": ("An angry woman in a wet apron beside a tub, throwing herrings at a sleeping stone golem. It is already opening one glowing eye.", "The golem sleeps on with one herring on its head. The woman sits quietly beside her tub.", 1.4),
"Ticklish stone toe": ("A giant stone toe on a piece of stone foot, kicking up wildly. A red crab sits on it and tickles it with its claws.", "The giant stone toe stands quite still, without any crab.", 1.0),
"Giant coil of rope": ("A giant coil of rope as thick as a leg, standing on its edge like a wheel, jammed between two wooden mooring posts.", "The coil of rope leans against the outside of one mooring post, the gap between the two posts open.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Docker without work": ('A tall, strong woman with a thick blonde braid, a striped shirt and wide trousers, sitting sadly on a crate, her empty pockets turned out. She looks up hopefully.', 'A tall, strong woman with a thick blonde braid, a striped shirt and wide trousers stands on a crate, shows the muscles of both arms and laughs.', None),
 "Giant's toenail seller": ("A sly catfolk woman in a purple shawl and long patched skirt, sitting on a small iron anchor, a tray of grey stone chips on her knees. With a saleswoman's smile she holds one up.", 'A catfolk woman in a purple shawl and long patched skirt sits on a small iron anchor, its chain wound around her waist, her wrists in irons, an empty tray upside down on her head.', None),
}
