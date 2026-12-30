# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Road of grey dust": ("A wide road across an empty grey plain, lined with crooked iron lanterns, a black river at its end. Milestones, lost shoes and suitcases left by the roadside. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Black river shore": ("A wide black river without a single wave, its far shore lost in mist. Grey pebbles, half-sunken mooring posts and a few old lanterns on poles. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Old ferry pier": ("A long pier of worn grey stone with steps down to a black river, rows of empty black ferry boats tied up along it. Iron rings, thick ropes and lanterns. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Little stone towers": ("A flat grey shore covered with thousands of small towers of stacked stones, some as high as a person, beside a still black river. Thin mist and burnt-out candles. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Ferrymen's huts": ("Crooked huts of black tarred wood on stilts at the edge of a black river, hung with lanterns, nets and long oars. Ladders, plank bridges and moored boats. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Hall of waiting benches": ("A long open hall of grey stone pillars with endless rows of worn wooden benches. Forgotten suitcases, umbrellas, hats and hanging iron lamps. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"White willow wood": ("A wood of white, leafless weeping willows, grey ribbons and scarves tied to all their hanging branches. Pale grass, twisted roots and thin mist. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Boat graveyard": ("Old wooden ferry boats piled up as high as houses, grey and broken, lanterns still hanging from some of them. Snapped oars, rusty anchors and loose planks. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Half a bridge": ("A gigantic bridge of black stone that runs out over a black river and ends in the air halfway across. Hooded stone figures on its railing, and broken arches. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Boat builder's cave": ("A dark rock cave with half-built black boats on wooden frames. Stacked planks, hanging tools, steaming tar kettles and coils of rope.", "pots of glowing coals"),
"Skull cliff": ("A grey cliff shaped like a giant skull, a black river pouring out between its teeth. Dark eye caves, wet rocks and thin mist. A heavy grey sky.", "soft grey light", "heavy grey sky"),
"Great black ferry": ("The deck of a giant black wooden ferry with a hundred lanterns, tall racks of oars and a throne of bones at its end. Black railings, thick ropes and a carved skull at the bow. A heavy grey sky.", "soft grey light", "heavy grey sky"),
}
C = {
"Freezing diver": ("A skeleton in a striped bathing suit, dripping wet and shivering, its arms wrapped around its ribs, beside a bucket full of gold coins.", "The skeleton stands wrapped in a thick woollen blanket beside its empty bucket.", None),
"Fishing rod with a box": ("A long fishing rod in an iron stand, bent deeply under a small locked wooden box that hangs dripping on its hook.", "The fishing rod stands straight in its iron stand, with nothing on its hook.", 1.5),
"Harper with broken strings": ("An elf woman in a green dress, sitting sadly on a stone with a wooden harp in her lap, its strings snapped and curling.", "She sits on the stone and plays the mended harp with closed eyes and a smile.", None),
"Coin thief": ("A wolfkin woman in dark clothes with wet sleeves, kneeling at a big stone bowl full of old silver coins and greedily scooping them into her bag.", "She kneels at the full stone bowl, sour, a cork life ring stuck tightly around her arms, her wrists roped.", .8),
"Glowing eel skins": ("A wicker basket heaped with shimmering eel skins that glow bright blue and sparkle like stars.", "The wicker basket is dark, wet and empty.", .6),
"Half-built ferry boat": ("A small black boat on a wooden frame, only half built, full of good planks, copper nails and tools.", "Only the bare ribs of the boat are left on the frame.", .95),
"Queen who will not go": ("A skeleton queen in rags of silk, sitting stubbornly on her travel trunk and clutching a golden crown to her ribs.", "The skeleton queen sits on her trunk with her hands in her lap, proudly wearing a crown of white flowers.", None),
"Basket of sunlight": ("An iron basket on a tall post with a ball of warm golden sunlight in it, its rays shining out between the bars.", "Only one small golden spark is left in the iron basket on its post.", 1.5),
"Hungry black hippo": ("A black hippo roped to a post, crunching a round shield like a biscuit. The skeleton guard it belonged to runs away without his spear.", "The hippo stands free with its mouth wide open, splinters of the shield and the spear before it.", 1.0),
"Brawl for the first boat": ("Five skeletons in hats and scarves in one wild brawl, swinging their suitcases and sharp elbows in all directions.", "The five skeletons stand in one neat line, each with a suitcase in its hand.", None),
"Skeleton afraid of water": ("A panicking skeleton clinging to a mooring post with its arm and both legs, screaming and ringing the big alarm bell on top.", "The skeleton stands beside the post with its chin up and one bony thumb raised. The bell hangs still.", 1.5),
"Death at a chessboard": ("Death, a tall skeleton in a black hooded cloak, sitting at a small chess table and swinging his scythe in a wide stroke before him.", "He sits at the chess table scratching his skull, the scythe lying on the ground.", None),
"Ferryman who wants a coin": ("A tall skeleton ferryman in a dark hooded robe between two stone posts. His long oar bars the way between them, and he holds out one bony hand, open and empty.", "The skeleton ferryman stands aside at one stone post, his oar upright, his bony hand closed around a coin.", 1.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Harper with broken strings": ('An elf man with long dark hair, in a green tunic, sitting sadly on a stone with a wooden harp in his lap, its strings snapped and curling.', 'An elf man with long dark hair, in a green tunic, sits on the stone and plays the mended harp with closed eyes and a smile.', None),
 "Coin thief": ('A wolfkin man, lean and strong, in dark clothes with wet sleeves, kneeling at a big stone bowl full of old silver coins and greedily scooping them into his bag.', 'A wolfkin man, lean and strong, in dark clothes with wet sleeves, kneels at the full stone bowl, sour, a cork life ring stuck tightly around his arms, his wrists roped.', 0.8),
}
