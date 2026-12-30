# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Rim of the giant well": "A round stone well as wide as a house in a green meadow, with a tall pointed roof of old wooden shingles over it. Coloured ribbons on every post, and a huge winch.",
"First stairs down": "The top of a deep round shaft of old stone, with worn stone stairs winding down along its wall. Ivy hangs in from the open sky, and coloured ribbons are tied to iron rings.",
"Ledge of coins": ("A wide stone ledge in a deep round shaft, copper and silver coins lying against the curved wall in drifts, like snow. Old purses and small gifts among them.", "candles stuck among the coins"),
"Wall of wish letters": ("A curved wall of old stone full of little niches, each of them stuffed with folded letters and tied up with a coloured ribbon. Dried flowers and little ladders.", "small candles in the niches"),
"Ledge of crutches": ("A long stone ledge in a round shaft, with hundreds of wooden crutches, white slings and eye patches hung up on its curved wall. Dried wreaths of flowers.", "little oil lamps on the wall"),
"Giant bucket landing": ("A wooden bucket as big as a cottage, bound with iron, hanging on a thick chain in a dark round shaft beside a wooden landing. Coiled ropes and pulleys.", "big lanterns on the landing's posts"),
"Fern ledge": ("A green ledge in a round shaft, with ferns and moss all over the curved stone wall. A dozen thin waterfalls run down it into small pools.", "glowing mushrooms between the ferns"),
"Cave of foolish wishes": ("A stone cave piled high with foolish wishes that came true: a golden bathtub, forty wedding cakes, a sailing ship, a giant teddy bear and heaps of hats.", "candles on the wedding cakes"),
"Coin washing room": ("A vaulted room of white tiles with stone tubs full of suds, and wooden brushes. On long lines washed coins hang up to dry like laundry.", "oil lamps under the vault"),
"Dark lower stairs": ("Worn stairs of black stone winding down the wall of a deep round shaft, nearly black. The opening far above is no bigger than a coin.", "tiny blue lights on the walls"),
"Bottom of the well": ("A round black pool at the very bottom of a deep stone shaft, a great heap of glowing gold shining up from under its water. Wet, mossy walls.", "the glowing gold under the water"),
"Temple of the wish fairy": ("A round temple of white marble behind a curtain of falling water, with a giant statue of a winged lady holding out a bowl of gold. Slender columns and golden offering bowls.", "flames in golden bowls"),
}
C = {
"Pot of gold": ("A fat black iron pot of gold with a small rainbow standing in it, backing away on its three little legs.", "The black pot stands still and empty, and the rainbow is gone.", .8),
"Box under the crutches": ("A heap of old wooden crutches, a small locked treasure box shining out from the middle of it.", "The crutches lie in two low heaps, with nothing between them.", 1.0),
"Woman who wished for adventure": ("A strong orc woman in plain farm clothes, sitting on her packed travel bag, her chin in her hand, bored and waiting.", "She stands there with both fists in the air and the bag on her back.", None),
"Lazy wish fairy": ("A laughing fairy with pink wings, a grown woman in a soft armchair, tearing up wish letters. Hundreds of unopened ones lie around her feet.", "She sits there with roped hands and a sour face, the unopened letters piled up in her lap right to her chin.", 1.0),
"Glowing lump of coins": ("A big lump of old coins, grown together and glowing bright blue.", "Only a small lump of dull green coins is left, without any glow.", .75),
"Stack of gift baskets": ("Three big gift baskets stacked on each other, full of wine, ham and honey, with a red ribbon on each.", "The three stacked baskets are empty, and their ribbons hang loose.", 1.1),
"Frog with a golden ball": ("A fat, sleepy green frog as big as a pig, hugging a huge, shining ball of pure gold.", "The frog sits there with empty arms and a silly, happy smile.", .6),
"Small wishing well": ("A little round stone well under a pointed roof hung with wish ribbons, its water shining like liquid gold.", "The little well is dark and dry under its roof with the ribbons.", 1.3),
"Wishing star": ("A shining golden star on a stone, its light streaming onto an old sword stuck in the ground beside it. The sword's blade already blazes like the sun.", "The star is only a grey stone, and the old sword beside it is dull and rusty.", 1.0),
"Coin-spitting fountain": ("A fountain in the shape of a fat stone fish, shooting a hard, dense stream of coins out of its mouth.", "A big cork sits in the mouth of the stone fish, and not one coin comes out.", 1.2),
"Singer with a giant voice": ("A thin man in a velvet coat, singing with his mouth wide open. Two sleeping fairy guards in armour beside him already blink and reach for their swords.", "He smiles with a thick scarf around his neck and a finger on his lips, and the two guards beside him sleep on.", None),
"Woman throwing coins": ("A stout woman beside a sack of heavy coins, her eyes shut, hurling handfuls of them wildly over her shoulder.", "She sits on her sack with folded hands and closed eyes, wishing with all her heart.", None),
"Giant stone coin": ("A giant round coin of grey stone with a crown carved on it, stuck upright between two stone posts.", "The stone coin between the posts has a big hole in its middle, high enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman who wished for adventure": ('A strong orc man in plain farm clothes, broad-shouldered, with a black topknot, sitting on his packed travel bag, his chin in his hand, bored and waiting.', 'A strong orc man in plain farm clothes, broad-shouldered, with a black topknot, stands there beaming with both fists in the air and a packed travel bag on his back.', None),
 "Lazy wish fairy": ('A laughing fairy man with pink wings, handsome, with tousled golden hair and a velvet dressing gown over shirt and trousers, in a soft armchair, tearing up wish letters. Hundreds of unopened ones lie around his feet.', 'A fairy man with pink wings and tousled golden hair, in a velvet dressing gown over shirt and trousers, sits in a soft armchair with roped hands and a sour face, unopened letters piled up in his lap right to his chin.', 1.0),
}
