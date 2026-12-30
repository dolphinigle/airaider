# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Brown cave mouth": "A low cave mouth in brown rock, with fat brown mushrooms growing above it like roof tiles, warm mist rolling out. Hanging roots, ferns and fallen leaves.",
"Shelf mushroom cave": ("A wide cave whose brown walls are covered from the floor to the roof with fat brown mushrooms like shelves. Puddles, round pebbles and empty snail shells.", "faintly glowing white mushrooms among them"),
"Spore mist tunnel": ("A narrow cave tunnel full of golden floating spores, with round white puffballs crowded along its walls. Damp brown rock and fine hanging threads.", "the golden glow of the spores"),
"Old mushroom farm": ("A long cave with rows of wooden beds full of small white mushrooms, old shovels and baskets left between them. Sacks, watering cans and timber props.", "miners' lamps on the timber props"),
"Rotten root cave": ("A cave with huge rotten roots coming down through its roof, all overgrown with orange mushrooms. Crumbling bark, moss and dripping water.", "the glowing orange mushrooms"),
"Umbrella mushroom stream": ("An underground stream with flat red and brown mushrooms standing in it like open umbrellas. Round wet stones, thin waterfalls and pale moss.", "blue glowing moss along the stream"),
"Druids' moss beds": ("A low warm cave with round sleeping hollows full of soft green moss in its walls, a small lamp in each. Bundles of herbs, clay cups and woven blankets.", "a small lamp in every hollow"),
"Mushroom drying cave": ("A high cave hung with hundreds of long strings of drying mushrooms above iron pans of glowing coals. Ladders, wicker baskets and thin smoke.", "the glowing coals in the pans"),
"Cave of glowing rings": ("A black cave with tiny glowing green mushrooms growing in hundreds of rings all over its walls. Smooth dark rock, hanging stone teeth and still puddles.", "the green glowing mushroom rings"),
"Mouldy wine cellar": ("An old brick wine cellar broken open into a brown cave, its barrels and shelves covered with white mouldy fluff. Dusty bottles, fallen bricks and small mushrooms.", "an old lantern on a barrel"),
"Mushroom pillar hall": ("A huge cave with pale mushroom stalks like church pillars, their caps grown together into one brown roof. Rings of small mushrooms and hanging white threads.", "glowing yellow mushrooms around the stalks"),
"Mother mushroom": ("A round cave filled by one mushroom as big as a castle, with hundreds of small ones growing on its cap. Thick white root threads and drifting spores.", "a golden glow from under its cap"),
}
C = {
"Mouldy barrel of gold": ("An open barrel of gold coins, thick blue poisonous mould growing over them like fur.", "The barrel is empty, only a ring of blue fluff left around its edge.", .9),
"Mushroom with a door": ("A fat mushroom as high as a person, with a tiny locked wooden door. A small box shows through its round window.", "The tiny door of the fat mushroom stands open. The box is gone from behind the window.", 1.2),
"Lost cook": ("A catfolk woman in a white cook's hat, sitting unhappily on a full mushroom basket and holding up a burnt-out candle.", "She sits on her basket beaming, her cook's hat straight, a big ladle held high.", None),
"Drunk druid thief": ("A drunk man in druid's robes with a mushroom cap for a hat, hugging a big mushroom and grinning over a heap of stolen purses and wine jugs.", "He still hugs the mushroom, sober and sour now, his hands roped together around its stalk.", 1.2),
"Glowing mushroom": ("A blue mushroom as tall as a person, drops of glowing blue light running down from its cap.", "The mushroom is grey and dark, and its cap hangs down.", 1.2),
"Truffle pig": ("A big basket overflowing with black truffles, a fat pink pig sitting contentedly behind it with one more between its teeth.", "The pig lies on its side, fast asleep and smiling, beside the empty basket.", .9),
"Golden sickle": ("A golden sickle stuck up to its handle in a big brown mushroom that is as hard as wood.", "Only a deep cut is left in the big brown mushroom. The sickle is gone.", 1.1),
"Mushroom armchairs": ("Three fat soft mushrooms shaped like armchairs, a warm patched blanket lying over one of them.", "The three mushroom armchairs are pressed flat, the blanket crumpled over them.", .9),
"Snails on a mushroom warrior": ("Two giant snails, peacefully eating a walking mushroom warrior, who beats at them with bare fists. Half of his cap is already gone.", "The two snails sleep side by side with fat bellies. Only a club and a few crumbs of mushroom lie there.", 1.1),
"Popping poison mushrooms": ("A rotten log covered with red mushrooms, bursting one after another and shooting out jets of burning green powder.", "The red mushrooms hang shrivelled and brown on the rotten log.", .9),
"Miner with a mushroom": ("A man in miner's clothes with empty eyes and a big pale mushroom growing on his head, beating a pan with a spoon and pointing.", "He scratches his bald head and looks puzzled, the mushroom, the spoon and the pan at his feet.", None),
"Needle mushroom": ("A round mushroom as high as a person's chest, bristling with long needles and shooting them off to all sides.", "The mushroom stands there round and bald, without a single needle.", .8),
"Grumpy mushroom people": ("Three stout walking mushrooms with broad brown caps, arms and wrinkled, grumpy faces, standing hand in hand like a fence.", "The three stout mushrooms stand in a neat row, one behind the other, and bow with their broad caps.", 1.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lost cook": ("A broad-shouldered catfolk man in a white cook's hat, rolled-up shirt and apron, sitting unhappily on a full mushroom basket and holding up a burnt-out candle.", "He sits on his full mushroom basket beaming, his cook's hat straight, a big ladle held high.", None),
 "Drunk druid thief": ("A drunk, pretty woman in druid's robes, with long red curls and a mushroom cap for a hat, hugging a big mushroom and grinning over a heap of stolen purses and wine jugs.", 'She still hugs the big mushroom, sober and sour now, her hands roped together around its stalk.', 1.2),
}
