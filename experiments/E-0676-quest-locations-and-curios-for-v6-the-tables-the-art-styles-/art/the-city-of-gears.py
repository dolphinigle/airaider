# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Broken brass gate": "A broken city gate shaped like half a giant brass gear, with bent brass towers and weeds behind it. Fallen cogs, cracked walls and rusty chains.",
"Street of turning gears": "A street of crooked brass houses with their fronts torn open, showing big gears still turning inside them. Bent pipes, crooked balconies and puffs of steam.",
"Ruined glass arcade": "A long shopping arcade with a high broken glass roof on iron arches, dusty shop windows and fallen iron lamps. Broken glass, brass benches and toppled hat stands.",
"Spring and screw shop": ("A tiny, narrow shop whose walls are nothing but small wooden drawers up to the ceiling, springs and screws spilling out of them. A rolling ladder and brass scales.", "a brass lamp on the counter"),
"Enchanted forge": ("A smithy of black stone where three heavy hammers beat red-hot iron by themselves. Anvils, leather bellows and swords in water troughs.", "blue flames in the hearth"),
"Copper leaf park": "A small park of metal trees with green copper leaves, around a dry fountain of brass swans. Curly iron benches and copper roses.",
"Canal of folding bridges": "A dry stone canal with a row of brass bridges folded up over it like fans. Iron cranks, stranded boats and leaning brass houses.",
"Fallen clock tower": "A square where a tall stone clock tower has fallen across the houses, its cracked white face leaning against a wall. Bent hands, a big bell and rubble.",
"Inventor's loft": ("A messy wooden loft under slanted windows, with a half-built flying machine hanging from the beams and drawings pinned everywhere. Workbenches, cloth wings and brass tools.", "a jointed brass work lamp"),
"Hall under the streets": ("A low, wide stone hall below a city, with gears turning slowly behind rows of fat pillars, under iron gratings. Oil puddles, chains and pipes.", "small gas flames on the pillars"),
"Roofless gear palace": "A palace hall of brass columns with no roof left, only a dome of great golden rings turning against the open sky. Broken statues and torn red curtains.",
"Great city engine": ("A round hall with an engine as high as a cathedral, all boilers, chimneys and pumping brass arms, in clouds of steam. Iron stairs, valves and huge gears.", "orange fire glowing in the boilers"),
}
C = {
"Gambling machine": ("A tall brass gambling machine with three painted wheels, one long arm, and a glass belly full of gold coins.", "Three golden suns stand in a row on the wheels of the brass machine, and its glass belly is empty.", 1.5),
"Metal postman": ("A rusty metal postman in a painted blue cap and coat, clutching a small locked box with both hands.", "The metal postman stands there with both hands open and empty.", 1.0),
"Man at a crank": ("A muscular orc man, dripping with sweat, leaning tiredly on the crank of a tall brass machine.", "He stands beside the brass machine with a huge grin, its broken-off crank over his shoulder.", None),
"Mad inventor": ("A woman with wild red hair standing on end and a burnt white coat, laughing madly over a small brass machine on a stand, which smokes and sparks.", "She sits offended beside the dead little machine, her wrists in irons and a big iron ball chained to her ankle.", None),
"Clockwork parts": ("An open iron-bound crate, heaped with glittering gears, springs and screws that glow softly blue.", "Only a few rusty screws are left at the bottom of the open crate.", .7),
"Bread machine": ("A tall brass oven with a moving belt, golden loaves of bread riding out of its glowing mouth.", "The belt stands still and bare, and the mouth of the brass oven is dark.", 1.5),
"Dancing metal lady": ("A shining metal lady on a round base, dancing on one toe, with a real diamond necklace around her neck.", "The metal lady stands still on her round base in a deep bow, and her neck is bare.", 1.2),
"Doctor machine": ("A padded chair with six thin brass arms around it, holding bandages, spoons and little bottles, and a glowing white lamp on top.", "The brass arms around the chair hang down with empty hands, and the lamp is dark.", 1.5),
"Guards on a magnet": ("A giant red horseshoe magnet with two clockwork guards stuck to it, keys in their bellies and red eyes glaring. They reach in vain for their axes on the ground.", "The two guards hang limp on the magnet with dark eyes, and their wind-up keys lie on the ground.", 1.4),
"Ticking bomb": ("A big round black bomb on an iron stand, a small clock on its front, long sparks shooting from its many coloured wires.", "One wire of the black bomb hangs down in two pieces, and there are no sparks any more.", .8),
"Watching street lamp": ("A tall brass street lamp bending down to stare with one big glowing red eye, the alarm bell on its head already swinging.", "The glass eye of the street lamp is pitch black, its head hangs down, and the bell is still.", 2.0),
"Iron-eating beast": ("A scaly brown beast as big as a boar, snapping forward with strong iron-grey teeth. A sword with bites taken out of it lies before its feet.", "The scaly beast sits on its thick tail and happily chews a lump of old iron, the bitten sword beside it.", .9),
"Gate of grinding gears": ("Two giant iron gears turning against each other between two brass posts, filling the whole gap with their grinding teeth.", "The gears stand still, raised by a thick root stuck between their teeth, with room to walk through below.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man at a crank": ('A muscular orc woman with short black hair, in a sleeveless top and trousers, dripping with sweat, leaning tiredly on the crank of a tall brass machine.', 'A muscular orc woman with short black hair, in a sleeveless top and trousers, stands beside a tall brass machine with a huge grin, its broken-off crank over her shoulder.', None),
 "Mad inventor": ('A handsome, lanky man with wild blond hair standing on end and a burnt white coat, laughing madly over a small brass machine on a stand, which smokes and sparks.', 'A lanky man with wild blond hair and a burnt white coat sits offended beside a dead little brass machine, his wrists in irons and a big iron ball chained to his ankle.', None),
}
