# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
S = "a burning orange sky"
R = {
"Floating anvil rocks": ("Black rocks shaped like giant anvils, floating in the air, their flat tops still glowing from the hammer. Hanging chains and drifting sparks. A burning orange sky.", "the burning sky and the glowing rocks", S),
"Ore ship landing": ("A stone pier in the sky with a row of fat flying wooden ships, their bellies full of iron ore and their red sails rolled up. Cranes and ore baskets. A burning orange sky.", "the glow of the burning sky", S),
"Chain bridge ledge": ("An iron ledge below a great floating forge, a bridge made of one enormous chain leading over to its glowing gate. Black rock and iron spikes. A burning orange sky.", "the glowing gate and the burning sky", S),
"Giant bellows": ("A row of patched leather bellows as big as barns, between turning wooden wheels and fat copper pipes. Iron levers and jets of steam. A burning orange sky.", "the glow of the burning sky", S),
"Forge of flying tools": ("A round smithy of black stone where hammers, tongs and files float in the air, and one hot sunbeam falls on the hearth. An anvil, horseshoes and water tubs.", "one hot sunbeam on the hearth"),
"Hall of sun lenses": ("A bright golden hall with glass lenses as big as mill wheels, passing one beam of sunlight from wall to wall. Brass stands, cogwheels and golden pillars.", "the beam of sunlight in the lenses"),
"Steaming water steps": ("A stair of grey stone pools where hot iron is cooled, each one breathing out a white cloud that floats away. Glowing iron bars and long tongs. A burning orange sky.", "the glow of the burning sky", S),
"Giant grindstones": ("A deep hall of black rock with a row of turning grindstones as high as houses, high fountains of golden sparks shooting up from them. Big belts, cogs and blades.", "the fountains of golden sparks"),
"Frosty night side": ("The dark shadow side of a floating black rock, thick frost on its walls and pale stars showing through the glow all around it. Icicles and frozen chains. A burning orange sky.", "cold starlight and a far orange glow", S),
"Gallery of glowing blades": ("A long dim gallery of blue slate with finished swords and spears standing in rows, each shining faintly in its own colour. Iron racks and velvet stands.", "the shine of the blades"),
"Hammer square": ("A great open square around an iron anvil as big as a house, a giant hammer hanging above it on chains from the sky. Iron pillars and huge tongs. A burning orange sky.", "the glow of the burning sky", S),
"Little sun hearth": ("A vast round forge hall of black stone with a small roaring sun floating in its hearth, held by three golden rings. Splashes of gold, chains and giant bellows.", "the small roaring sun"),
}
C = {
"Blacksmith without a forge": ("A big wolfkin man in a singed leather apron, a little smoke rising from him, sitting sadly with both arms around his anvil.", "He stands grinning with the anvil under one arm and a hammer in his belt.", None),
"Sunlight thief": ("A sly man in dark glasses, kneeling at a bowl of glowing liquid sunlight and filling it into glass jars.", "He kneels there with one horseshoe bent tightly around his wrists and another around his ankles, his dark glasses crooked.", None),
"Basket of golden sparks": ("An iron basket full of jumping, hissing golden sparks that are cooling into little lumps of gold.", "The iron basket is empty, with a few black burnt spots on its bars.", .9),
"Flying tongs with a box": ("A pair of big iron tongs hovering in the air over an anvil, holding a small iron box tightly in their jaws.", "The iron tongs lie open on the anvil, and the box is gone.", 1.6),
"Splinter of the sun": ("A long, sharp splinter of the sun, glowing white-hot, stuck deep in a black block of iron.", "The black iron block has a deep dark hole in its top, and nothing in it glows.", 1.4),
"Crate of sun stones": ("An open wooden crate full of smooth yellow stones, glowing softly and warm.", "The wooden crate is empty except for one grey, cold stone.", .7),
"Golden sun armour": ("A suit of golden armour on a wooden stand, shining like the sun, a golden sword raised in its empty glove.", "The wooden stand is bare, and the glow is gone.", 1.3),
"Cloud on a chain": ("A small fat grey rain cloud, held by a thin chain on a stone water basin, a few cool drops falling from it.", "The cloud is small, white and thin on its chain, and the stone basin is full of clear water.", 1.6),
"Star iron whetstone": ("A great round whetstone of black iron, blue sparks leaping from it onto a glowing sword that has just cut an anvil in two.", "The great whetstone is plain dull grey without a spark, only the two halves of the anvil beside it.", 1.4),
"Runaway grindstone": ("A round grindstone twice as high as a person, rolling along all by itself in a shower of sparks.", "The huge grindstone lies flat on its side and does not turn any more.", 2.0),
"Brass watchdog": ("A living dog made of brass plates, as big as a pony, its eyes glowing red and its mouth opening for a bark.", "The brass dog lies with its chin on its paws, its eyes a soft gold and a little smoke at its nose.", 1.2),
"Kicking anvil": ("An old black anvil on four short iron legs with hooves, bucking and kicking out hard, sparks under its feet.", "The anvil stands still with its hooves together, its top polished and shining.", .9),
"Wall of sunlight": ("Two tall brass posts set with round lenses, a solid wall of white-hot sunlight burning between them.", "The two brass posts stand there dark, with nothing at all between them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Blacksmith without a forge": ('A wolfkin woman, tall and strong, in a singed leather apron over a shirt and trousers, a little smoke rising from her, sitting sadly with both arms around her anvil.', 'A tall, strong wolfkin woman in a singed leather apron over a shirt and trousers stands grinning with an anvil under one arm and a hammer in her belt.', None),
 "Sunlight thief": ('A sly human woman with a sleek black bob, in dark glasses, a fitted jacket and trousers, kneeling at a bowl of glowing liquid sunlight and filling it into glass jars.', 'A sly human woman with a sleek black bob, in a fitted jacket and trousers, kneels with one horseshoe bent tightly around her wrists and another around her ankles, her dark glasses crooked.', None),
}
