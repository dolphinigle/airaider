# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Fallen palace gate": "A broken gateway of white marble with fallen columns around it, one long torn banner of purple silk hanging from its top. Carved blocks, ivy and tall grass.",
"Silk-roofed street": "A ruined street between two rows of white marble columns, with sheets of purple silk stretched across as a roof. Broken walls, empty doorways and big clay pots.",
"Court of marble dancers": "A ruined court ringed by white marble dancers, long purple silk ribbons tied from hand to hand between them. Broken arches and a dry stone basin.",
"Staircase of lamps": "A great broken marble staircase that ends in the empty air, with hundreds of small clay oil lamps burning on its steps. Cracked railings, torn purple silks and fallen marble blocks.",
"Silk dye yard": "A yard of round stone basins full of purple dye, with long wet silks drying on high poles. Stirring paddles, clay jars and stained broken walls.",
"Silk moth orchard": "Old mulberry trees growing between fallen marble columns, every branch white with silk cocoons. White moths' webs, baskets and wooden ladders.",
"Roofless dance hall": "A grand marble hall open to the sky, with cracked mirrors between its columns and purple silk ribbons hanging from the last beams. Broken chandeliers and gilded plaster.",
"Blindfolded statues": ("A dim hall of giant marble kings and queens in a row, each with a purple silk cloth tied over the eyes. Cobwebs, withered garlands and fallen pieces of the ceiling.", "oil lamps at the feet of the statues"),
"Silk tent room": ("A palace room with cracked marble walls and a great tent of purple silk put up inside it. Heaps of velvet cushions, low brass tables and carved chests.", "glowing lamps inside the tent"),
"Giant reel cellar": ("A long vaulted stone cellar with shining silk thread wound on wooden reels as big as wagon wheels, one row behind another. Spindles, baskets and iron cranks.", "small oil lamps in the walls"),
"Velvet couch hall": "A ruined throne hall with an enormous purple velvet couch on a marble platform, inside a ring of tall burning lamps. Cracked walls, silk curtains and silver chains.",
"Broken silk dome": "A gigantic broken dome of white marble, where purple silks and threads of light run together from all sides like the petals of a flower. Cracked arches and golden tassels.",
}
C = {
"Lion with a full mouth": ("A huge stone lion's head, its wide open mouth heaped full of shining gold coins between its teeth.", "A thick wooden beam holds the stone lion's jaws apart, and its mouth is empty.", 1.0),
"Box on a column": ("A tall broken marble column, with a small locked box standing on its very top.", "The broken marble column stands there with nothing on its top.", 2.1),
"Spellbound dancer": ("An elf man in a dancer's silk clothes and a glowing collar, standing stiffly on one leg with his arms raised. His purple eyes are blank.", "He stands on both feet with a big smile and clear eyes, the broken collar in his raised hand.", None),
"Enchantress with glowing eyes": ("A dragonkin woman in black velvet and a purple veil, sitting on a stool. Her eyes glow, her lips whisper and purple light curls around her raised hands.", "She sits on the stool blindfolded and gagged with her own purple veil, her wrists tied with silk and her nose in the air.", None),
"Silk moth tree": ("A small dead tree covered with purple silk cocoons that glow from the inside like little lamps.", "The small dead tree is bare, with a few torn threads on its branches.", 1.4),
"Old wine jars": ("A wooden rack with six tall clay wine jars, dusty and old, their red wax seals still whole.", "The wooden rack is empty, a broken red seal lying on the ground beside it.", 1.1),
"Lamp holder": ("A huge orc man with blank eyes and a silver collar, kneeling and holding up a dainty golden lamp set with jewels.", "The huge orc man kneels with the same blank eyes, holding up only a tiny white candle.", None),
"Silk hammock": ("A wide hammock of purple silk between two wooden posts, with a soft pillow in it and a jug of water beside it.", "The silk hammock hangs limp from one post, and the jug lies empty.", 1.2),
"Guard in a cocoon": ("A cursing guard in a helmet, spun into white silk from his feet up to his chin. A fat giant silkworm sits on his head and goes on spinning.", "Only a big, round white cocoon is left, two cross eyes looking out of it. The silkworm sleeps on top.", 1.3),
"Whirling marble dancers": ("Three white marble dancers whirling on their toes like spinning tops, their stone arms stretched far out.", "The three marble dancers stand quite still, their hands folded on their chests.", 1.4),
"Cursed mirror": ("A tall standing mirror in a black frame, a long grey arm with claws slashing far out of its glass.", "The glass in the black frame is dark and full of cracks, and the arm is gone.", 1.7),
"Half-awake enchanter": ("A handsome man in a purple velvet coat, sitting up on a velvet couch, stretching and yawning. One eye is already open and glows purple.", "He sleeps deeply on the velvet couch with his mouth open and one arm hanging down.", None),
"Silk ribbons with a seal": ("A stone archway closed by broad crossed ribbons of purple silk, a seal of glowing purple wax as big as a plate where they meet.", "The silk ribbons hang down at both sides of the open archway. The seal lies on the ground, dark and broken.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Spellbound dancer": ("An elf woman with a long copper braid, in a dancer's silk top and long skirt and a glowing collar, standing stiffly on one leg with her arms raised. Her purple eyes are blank.", 'She stands on both feet in her silk top and long skirt, with a big smile and clear eyes, the broken collar in her raised hand.', None),
 "Enchantress with glowing eyes": ('A dragonkin man in a black velvet robe and a long purple silk scarf, sitting on a stool. His eyes glow, his lips whisper and purple light curls around his raised hands.', 'He sits on the stool his own long purple scarf wound over his eyes and once more over his mouth, his wrists tied with silk and his nose in the air.', None),
}
