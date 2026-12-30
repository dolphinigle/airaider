# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Door in the clouds": ("A single tall doorway of carved pale stone, standing all alone among towering pink clouds. Its two stone doors are half open, with nothing but more clouds behind them.", "soft, even daylight", "towering pink clouds"),
"Stairs to nowhere": ("White marble staircases climbing out of towering pink clouds in all directions and ending in empty air. Curled marble banisters and a few broken columns.", "soft, even daylight", "towering pink clouds"),
"Giant candles": ("A row of burning wax candles as high as towers, among towering pink clouds. The wax runs down them like frozen waterfalls and lies in smooth pools and drops.", "soft, even daylight", "towering pink clouds"),
"Wall of closed eyes": ("A high curved wall of pale pink stone with dozens of huge closed eyes in it, each with long lashes. Carved brows, fine cracks, and towering pink clouds over the wall.", "soft, even daylight", "towering pink clouds"),
"Hall of beds": ("An endless hall with rows of white beds, floating one above another up to its high roof. Plump pillows, hanging blankets and thin white curtains.", "little night lamps on the beds"),
"Twisted corridor": ("A long wood-panelled corridor that turns like a screw further back, so that its walls become floor and ceiling. Lamps and golden picture frames hang on all of them.", "the lamps along the corridor"),
"Hall of counted sheep": ("A dark round hall of black stone with hundreds of white sheep painted on its wall, all jumping over the same little fence. Thin black pillars and silver candle stands.", "candles in silver stands"),
"Hall of giant keyholes": ("A hall of polished violet stone, its walls full of keyholes as big as gates. Light in another colour shines through each of them. Golden rims and violet pillars.", "the coloured light from the keyholes"),
"Cloud garden": ("A garden of giant white flowers on curling stems, growing out of towering pink clouds between broken marble columns. Silver leaves, curled tendrils and huge closed buds.", "soft, even daylight", "towering pink clouds"),
"Room of caged dreams": ("A tall round room full of silver birdcages on long chains. A small glowing dream floats in each of them like a little pink cloud. Dark blue walls and thin silver ladders.", "the pink glow of the dreams"),
"Great eye hall": ("A huge round hall of pink marble whose whole back wall is one giant golden eye, half open under a heavy stone lid. Marble pillars and golden bowls of incense.", "a golden glow from the giant eye"),
"Sleeping god": ("A god of white stone as big as a mountain, asleep on a bed of towering pink clouds between two rows of marble columns. A calm, bearded face and one huge open hand.", "soft, even daylight", "towering pink clouds"),
}
C = {
"Money tree": ("A small tree in a white pot, with shining gold coins growing on its branches instead of leaves.", "The branches of the little tree in its white pot are bare.", 1.2),
"Box in a candle": ("A thick white candle, higher than a person. A small locked box is stuck halfway into its wax.", "The thick candle has a square, empty hole in its side.", 1.3),
"Enchanted sleeper": ("A handsome elf man in a fine white shirt, fast asleep on a stone bed, a veil of pink mist lying over him.", "He sits on the edge of the stone bed, stretching both arms and smiling. The mist is gone.", .7),
"Dream thief": ("A sly dragonkin woman in a dark blue robe, stuffing small glowing pink dreams into a big white pillowcase.", "She sits there grumpily, tied up in the white pillowcase to her waist, her hands roped together.", None),
"Melting clock": ("A big round clock of pure, sparkling moon silver, soft as warm cheese. It hangs over a broken marble column in long shining drops.", "Only the two hands of the clock lie on the broken marble column.", 1.2),
"Cloud spinning wheel": ("A wooden spinning wheel with a ball of fluffy pink cloud on it, and a fat spool of shining pink yarn.", "The spinning wheel stands empty, without any cloud or yarn.", .95),
"Jumping golden sheep": ("A little sheep of pure, shining gold, leaping high over a small white wooden fence.", "The small white fence stands there alone. The golden sheep is gone.", .8),
"Cloud bed": ("A wide, puffy bed made of soft pink cloud, with plump white pillows and the blanket turned back.", "The cloud bed is rumpled, with the dents of several sleepers in it.", .75),
"Knight in a dream catcher": ("A shining knight of blue light, caught in the threads of a huge round dream catcher like a fly in a web. He shakes his sword angrily at a red banner with a closed eye.", "The dream catcher is torn open. The shining knight stands before it with raised sword, the red banner in rags at his feet.", 1.7),
"Stamping foot in cloud": ("A giant bare foot, as big as a cart, coming down out of a small, low pink cloud. Its big toe is red, and dust flies up all around it.", "The giant foot rests quietly on the ground in a thick red woollen sock, the small cloud above it.", 1.9),
"Floating eye": ("A giant floating eyeball with long thin feelers hanging down to the ground. A bright red beam shines out of it like a searchlight.", "The giant eyeball sleeps with its big eyelid closed, resting on its curled feelers. The beam is gone.", 1.6),
"Monster under a bed": ("A small white bed with two glowing eyes in the dark under it. Two long furry blue arms shoot out from there with grabbing claws.", "Only two furry blue paws lie limp under the edge of the small white bed. The glowing eyes are gone.", .8, "figure"),
"Wall of giant pillows": ("A high wall of giant white pillows, piled up tightly between two marble columns.", "The wall of pillows has a wide gap in it, with white feathers all around it.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Enchanted sleeper": ('A beautiful elf woman with long black hair, in a long white nightgown, fast asleep on a stone bed, a veil of pink mist lying over her.', 'The elf woman with long black hair, in a long white nightgown, sits on the edge of the stone bed, stretching both arms and smiling. The mist is gone.', 0.7),
 "Dream thief": ('A sly dragonkin man, lean and handsome, in a dark blue robe, stuffing small glowing pink dreams into a big white pillowcase. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.', 'The dragonkin man in the dark blue robe sits there grumpily, tied up in the white pillowcase to his waist, his hands roped together. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
}
