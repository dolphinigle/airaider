# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Cracked mud road": "A straight desert road of cracked mud running up to a crooked wooden arch with ox skulls on its posts. A broken wagon wheel, dry bushes and a leaning fence.",
"Dusty main street": "A wide sandy street between two rows of grey wooden houses with porches, open doors and crooked shop signs. Hitching rails, empty barrels and a rocking chair.",
"Coach square": "A bare desert town square with a dry stone trough and an old wooden travelling coach sunk in the sand up to its windows. Grey wooden houses and a dead tree.",
"Sand-filled shop": ("A wooden shop with shelves up to its roof, its counter and brass scales half buried by a dune that has come in through the window. Tins, jars and lamp glasses.", "an oil lamp on the counter"),
"Sheriff's office": ("A plain wooden room with three barred cells, all their doors open, and faded wanted papers all over its wall. A worn desk, a gun rack and a ring of keys.", "a lamp on the worn desk"),
"Gambling saloon": ("A tall wooden bar room with round card tables, a wooden balcony and a long cracked mirror behind the bar. Dusty bottles, overturned chairs and brass lamps.", "the dim brass lamps"),
"Sandy bedroom floor": ("The upstairs corridor of a wooden inn with a row of open bedroom doors, a little dune of sand coming out of each one. Peeling wallpaper and brass door knobs.", "small lamps on the walls"),
"Empty town bank": ("A small bank with brass bars along its wooden counter and a round iron vault door hanging open. Empty shelves, burst money bags and drifted sand.", "green glass lamps on the counter"),
"Old horse stable": ("A tall stable of cracked grey boards with empty stalls and leather saddles on the rails. Horseshoes, hanging bridles and old hay.", "a hanging stable lantern"),
"Buried church": "A small white wooden church buried in a dune up to its windows, its thin tower leaning to one side. A tilted cross, half-buried fence posts and dry grass.",
"Buried courtroom": ("A high wooden courtroom with a judge's bench like a tower, and sand pouring down through a broken window. Half-buried benches, a wooden railing and brass scales.", "lamps on the judge's bench"),
"Graveyard hill": "A bare stony hill with hundreds of crooked wooden crosses around one dead tree, high above the grey roofs of a town. Dry thorn bushes and small heaps of stones.",
}
C = {
"Skeleton card player": ("A skeleton in a striped waistcoat, sitting at a small wooden card table. It hugs a whole pile of gold coins with both bony arms.", "The skeleton sits there with its arms spread out on the bare table.", 1.0),
"Barrel full of sand": ("An old wooden water barrel full of sand, the corner of a small iron box sticking out at the top.", "The barrel lies on its side in its own spilled sand. The box is gone.", 1.0),
"Bounty hunter": ("A sunburnt, tough woman in a striped poncho and straw hat, sitting on a keg with a faded wanted paper. Her bare feet are red and sore.", "She sits on the keg with her boots on and a grin, the wanted paper stuck in her hat.", None),
"Gambler in a trough": ("An elf man in a silk waistcoat, hiding in a dry wooden horse trough. He has aces in his hatband and other people's purses in his arms.", "He sits in the trough with a gloomy face, his hands tied, his boots roped to its end.", .9),
"Silver-white dead tree": ("A small dead tree without bark, polished by the blown sand until its white wood shines like silver.", "Only a short, shining stump is left.", 1.7),
"Rolls of blue cloth": ("A wooden shop table piled high with thick rolls of blue work cloth, a little sand on top of them.", "The table is bare, with a little heap of sand on it.", 1.1),
"Ghost horse": ("A see-through white ghost horse, its head hanging sadly under a heavy saddle covered with real, shining silver.", "The ghost horse stands with a bare back and its head held high.", 1.4),
"Cold water pump": ("An iron water pump with a long handle, clear cold water running from its spout into a full bucket. Tin cups stand around it.", "The bucket under the pump is wet and empty, a last drop hanging from the spout.", 1.1),
"Holy water tank": ("A wooden water tank with a white cross, brimful of glowing water, tilting on one cracked leg. Right under it dozes a ghost guard, a see-through man on a chair.", "The tank lies on its side in a shining puddle beside the chair. Only the ghost guard's hat is left on the chair.", 2.1),
"Ghosts in a duel": ("Two see-through ghost gentlemen in tall hats and long coats, leaping about in a wild duel, their swords slashing in all directions.", "The two ghosts shake hands, their swords back in their belts.", None),
"Haunted piano": ("An old upright piano, its keys moving by themselves. Two see-through ghost men with revolver belts and burning eyes climb out of its open lid.", "The piano stands closed, its lid shut over the keys. The ghosts are gone.", 1.7),
"Wild saloon doors": ("Two wooden saloon doors between two posts, flapping wildly to and fro by themselves, dust and splinters flying off them.", "Both saloon doors stand wide open between their posts, quite still.", 1.6),
"Wall of tumbleweed": ("A huge heap of dry, thorny tumbleweed, jammed tightly between two wooden posts.", "The two posts stand alone, a few dry twigs at their feet.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bounty hunter": ('A sunburnt, rugged human man with dark stubble, in a striped poncho and straw hat, sitting on a keg with a faded wanted paper. His bare feet are red and sore.', 'A sunburnt, rugged human man with dark stubble, in a striped poncho and straw hat, sits on a keg with his boots on and a grin, a faded wanted paper stuck in his hat.', None),
 "Gambler in a trough": ("An elf woman, elegant, with long blonde hair, in a blouse and silk waistcoat, hiding in a dry wooden horse trough. She has aces in her hatband and other people's purses in her arms.", 'An elegant elf woman with long blonde hair, in a blouse and silk waistcoat, sits in a dry wooden horse trough with a gloomy face, her hands tied, her boots roped to its end.', 0.9),
}
