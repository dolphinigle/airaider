# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Fort wall full of holes": "A high fort wall of old grey stone, bored through by giant ants with so many round tunnels that one can see right through it. Broken battlements and heaps of crumbled red earth.",
"Dry moat": "Down in a deep dry moat, between two steep stone banks. An old grey fort stands high above, and a wide ramp of red earth climbs to a round hole in its wall. Brambles, a broken drawbridge and rusty chains.",
"Courtyard of anthills": "The courtyard of an old stone fort, with pointed red anthills standing higher than the roofs of its wooden stables. A stone well, a hay cart and racks of old spears.",
"Leaf-filled stable": "An old brick stable with a row of wooden stalls, every one of them packed up to the roof with fresh green leaves. Hay forks, old saddles and iron feeding racks.",
"Ham larder": ("A cool vaulted larder of pale stone, with hundreds of hams, sausages and round cheeses hanging from iron rails in perfectly straight rows. Barrels, clay jars and a heavy butcher's block.", "iron lanterns hanging between the hams"),
"Barracks full of tunnels": ("A long barracks room of plain stone with a neat row of wooden bunks, a round earth tunnel dug through the wall behind every single one. Grey blankets, soldiers' chests and spears.", "oil lamps hanging from the beams"),
"Crumbling wall top": "The top of an old grey fort wall, half of its battlements broken away, with thick pipes of red earth running along it. A small watchtower, a rusty cannon and a torn flag.",
"Ants' main road": ("A wide tunnel of brown earth, polished smooth by thousands of feet, with round side tunnels in neat rows on two levels. Roots in the roof and small heaps of leaves and grain.", "glowing yellow mushrooms on the tunnel walls"),
"Green vine cellar": "A round cellar of old stone with a hole in its vault, thick green vines climbing up through it into a shaft of sunlight. Broken wine barrels, ferns and mossy steps.",
"Ants' sorting room": ("A big stone storeroom where giant ants have sorted what they found into separate, perfect heaps: helmets, boots, spoons and candles. Round tunnel mouths in the walls and thick wooden pillars.", "iron lanterns on the wooden pillars"),
"Anthill in the great hall": ("The great stone hall of a fort, with a gigantic red anthill grown up through its floor to the old flags under the roof. Broken oak tables, a cold fireplace and carved pillars.", "torches on the carved pillars"),
"Ant queen's chamber": ("A huge oval chamber of smooth red earth, with white eggs as big as barrels stacked in high pyramids. Round tunnel mouths, thick roots and heaps of leaves and fruit.", "large glowing mushrooms between the pyramids"),
}
C = {
"Soldier dressed as an ant": ("A tired man in a homemade ant costume, with wire feelers on its hood and iron pot lids on his back, slumped on a wooden crate.", "He sits on the crate in his soldier's shirt, laughing, the head of the ant costume under his arm.", None),
"Ants' sugar woman": ("A sly dragonkin woman with false feelers on her headband, sitting on a barrel of sugar and stirring a big pot of golden syrup.", "She sits on the sugar barrel looking sour, her hands bound, wound round and round with white kitchen string like a ham.", None),
"Buried pay chest": ("An iron pay chest, stuck up to its lock in a mound of hard red earth. Gold coins shine through a crack in its lid.", "The iron chest still sits in the red earth, its lid open and nothing in it.", .8),
"Ant with a box": ("A red ant as big as a donkey, standing still and holding a small locked wooden box in its jaws.", "The red ant stands there happily with a round honey cake in its jaws. The box is gone.", .8),
"Shed ant shell": ("The empty shell of a giant ant on its six legs, clear as red glass, glowing and glittering like one giant ruby.", "Only the six thin red legs still stand there, with no shell on them.", .9),
"Stack of fruit crates": ("Five wooden crates in a very neat stack, full of fresh apples, pears and grapes.", "The five crates stand there empty except for one brown apple.", 1.1),
"Golden eagle on an anthill": ("A big gleaming eagle of solid gold with spread wings, on top of a waist-high anthill of red earth. Small red ants swarm around its foot.", "The anthill of red earth has a deep hole in its top. The golden eagle is gone.", 1.2),
"Ants' milk bug": ("A fat, friendly green plant bug as big as a cow. A wooden stool and a bucket full of its sweet white milk stand beside it.", "The green bug chews contentedly on a leaf beside the empty bucket.", .85),
"Oil for fire arrows": ("An open barrel of oil stuck full of brightly burning arrows, and two giant red ants cowering before the flames.", "The barrel is empty. The two giant ants lie beside it on their backs, their feelers smoking.", 1.1),
"Trough of ant acid": ("A long stone trough full of bubbling green acid, which spits out of it in high, hissing jets.", "The long stone trough is full of dry white crumbs.", 1.3),
"Ghost with a bugle": ("The pale blue, see-through ghost of an old soldier, a man in a ragged uniform, lifting a brass bugle to his lips with puffed cheeks.", "The ghost stands at ease with a small smile, the bugle under his arm.", None),
"Ant with open jaws": ("A red soldier ant as big as a horse, lunging forward and snapping its long jaws like a bear trap, low above the ground.", "The red ant stands there puzzled, its long jaws shut tight around a thick branch.", 1.1),
"Ant with a door head": ("A round doorway in a wall of red earth, plugged by a giant ant with a flat round head like a shield, which fits it exactly.", "The round doorway in the earth wall is open. The giant ant, just as big as before, stands politely beside it.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soldier dressed as an ant": ("A broad-shouldered, middle-aged woman soldier with a square jaw, wrinkles round her eyes and long grey-streaked hair, sitting tired on a wooden crate. Over her soldier's shirt and trousers she wears a homemade ant shell of iron pot lids on her back, and she holds the ant's head with wire feelers on her knee.", "The broad-shouldered, middle-aged woman soldier with a square jaw and long grey-streaked hair stands laughing in her soldier's shirt and trousers, one foot on the crate, the ant's head under her arm.", None),
 "Ants' sugar woman": ('A sly, lean dragonkin man in a sugar-dusted waistcoat, with false feelers on his headband, sitting on a barrel of sugar and stirring a big pot of golden syrup.', 'A lean dragonkin man in a waistcoat sits on the sugar barrel looking sour, his hands bound, wound round and round with white kitchen string like a ham.', None),
}
