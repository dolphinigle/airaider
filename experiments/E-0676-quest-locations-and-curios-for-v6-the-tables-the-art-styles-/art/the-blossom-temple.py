# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Stairs under cherry trees": "A broad, mossy stone stair climbing a hill under an arch of pink cherry branches. Stone lanterns, old twisted trunks and petals on every step.",
"Red bridge pond": "A high, round red wooden bridge over a still garden pond, the water pink with fallen petals. Lily pads, mossy rocks and a bent pine.",
"Blossom meadow": "A soft green hillside with a few huge old cherry trees, their round pink crowns wide apart. Blue hills behind them, small white flowers and a wooden bench.",
"Hilltop garden pavilion": "A small six-sided wooden pavilion with red pillars and a curved tile roof, on a mound of grey rocks among pink trees. Rough stone steps and little azalea bushes.",
"Lane of wishes": "A narrow lane between high wooden racks, hung with thousands of little blank wooden boards on red strings. Small bells, knotted ribbons and pink branches above the racks.",
"Temple veranda": "A long veranda of dark polished wood, its sliding paper doors pushed open to a bright inner garden. Wooden pillars, straw cushions and a bronze bell under the eaves.",
"Incense coil hall": ("A red wooden hall with hundreds of giant incense spirals hanging from its roof beams, thin smoke curling through the whole room. Bronze ash bowls and dark red pillars.", "sunlight falling through the smoke"),
"Golden screen room": ("A room of tall folding screens in gold leaf, painted with cranes, waves and cherry branches. A carved wooden ceiling, paper doors and low lacquer tables.", "paper floor lamps shining on the gold"),
"Weeping cherry graves": "Old mossy gravestones under weeping cherry trees, whose pink branches hang down to the ground like curtains. Small stone lanterns and clay bowls for offerings.",
"Bird cage walk": "A garden path lined with tall wooden poles, from which dozens of empty bamboo birdcages hang. Little open cage doors, clipped bushes and a few lost feathers.",
"Thousand-year cherry tree": "One enormous old cherry tree, whose pink crown covers the whole temple court like a roof. Its gnarled trunk is wound with a thick straw rope, between red temple walls and stone lanterns.",
"Goddess of hundred hands": ("A high red hall with a giant golden goddess, who holds a different thing in each of her hundred hands. Red lacquer pillars, bronze bowls and vases of lotus flowers.", "rows of candles before the goddess"),
}
C = {
"Hungry wandering monk": ("A big orc monk in a patched robe, with prayer beads as big as apples. Sadly he turns his empty rice bowl upside down over his open hand.", "He sits there beaming, the rice bowl on his head like a cap and a travel bag on his back.", None),
"Offering box thief": ("A catfolk woman in a temple robe with very long sleeves, kneeling. She hugs a wooden offering box with both arms and shakes it, a greedy look on her face.", "She still kneels there hugging the box, her long sleeves knotted behind it and her wrists roped, with a sour face.", None),
"Laughing stone monk": ("A fat stone statue of a monk with a round belly, his laughing mouth crammed full of gold coins.", "The stone monk laughs on with an empty mouth.", 1.3),
"Stone lantern with box": ("A mossy stone lantern, a small locked box behind the thin stone bars where the light should be.", "One of the thin stone bars is broken out of the lantern, with nothing but an empty space behind it.", 1.8),
"Crystal cherry tree": ("A small crooked cherry tree growing out of a grey rock, all its blossoms of clear, sparkling pink crystal.", "The small tree stands on its rock with bare brown twigs.", 1.4),
"Stand of painted fans": ("A tall wooden stand with rows of open paper fans, painted with fish, flowers and mountains.", "The tall stand is empty except for one torn fan.", 1.6),
"Caged songbird": ("A shining golden birdcage set with big rubies on a wooden stand, a small blue bird singing in it.", "The small blue bird sits on the bare wooden stand and sings, without any cage.", 1.5),
"Healing shrine bath": ("A small stone shrine with a sunken bath of glowing, steaming pink water before it. Petals float on the water, and soft towels lie on the edge.", "The bath before the shrine is empty and dull, with wet towels hanging over its edge.", 1.1),
"Goddess with bright swords": ("A smiling golden statue of a goddess with many arms. In every hand she offers a sword of shining white light, handle first.", "The golden goddess holds out many empty hands, without any light.", 1.8),
"Wounded cherry tree": ("An old cherry tree with an axe stuck deep in its trunk, hurling a storm of pink petals as sharp as razors.", "The tree stands calm with a bandage around its trunk. The axe and a soft heap of pink petals lie at its foot.", 2.1),
"Sleeping incense": ("An eastern palace guard with a cloth over his nose and mouth, kneeling and fanning thick blue smoke out of a bowl of incense sticks. A cat lies snoring beside him.", "The incense sticks are out and the smoke is gone. The guard stares into his bowl, and the cat stretches, wide awake.", None),
"Pushy temple deer": ("A temple stag with a red neckerchief beside an empty bowl, its head lowered, ramming angrily with its sharp antlers.", "The stag lies there with folded legs and chews, crumbs all over its nose.", 1.4),
"Gate of paper charms": ("A wooden double gate between two red posts, pasted shut with hundreds of yellow paper charms. Red magic squiggles glow on all of them.", "The gate stands wide open between its posts, the paper charms in a dull heap on the ground.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Hungry wandering monk": ('A tall, strong, beautiful orc woman, a nun in a patched robe, with prayer beads as big as apples. Sadly she turns her empty rice bowl upside down over her open hand.', "A tall, strong orc woman in a patched nun's robe and big prayer beads sits there beaming, the rice bowl on her head like a cap and a travel bag on her back.", None),
 "Offering box thief": ('A lean, handsome catfolk man in a temple robe with very long sleeves, kneeling. He hugs a wooden offering box with both arms and shakes it, a greedy look on his face.', 'A lean catfolk man in a temple robe kneels hugging a wooden offering box, his long sleeves knotted behind it and his wrists roped, with a sour face.', None),
}
