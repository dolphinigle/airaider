# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Theatre entrance hall": ("A red and golden entrance hall with a giant laughing mask and a giant crying mask above its doors. Little ticket windows, velvet ropes and marble pillars.", "golden lamps on the pillars"),
"Endless red seats": ("A dark theatre hall with rows of red velvet seats rising up and up until they are lost in the dark. Gilded balconies and heavy curtains.", "tiny golden lamps along the rows"),
"Painted castle stage": ("A wide wooden stage between red velvet curtains, with a castle of flat painted boards and canvas clouds on strings. Cardboard towers and a wooden drawbridge.", "a row of footlights"),
"Flat wooden forest": ("A stage forest of flat painted wooden trees on stands, one behind another, with a paper moon on a string. Cloth bushes and a flat wooden deer.", "the glowing paper moon"),
"Wooden sea": ("A stage sea of blue painted wooden waves, row behind row, a painted wooden ship stuck between them. Flat fish on sticks and canvas clouds.", "blue stage lanterns"),
"Crowded backstage": ("A crowded space behind the scenery, with racks of costumes, wooden swords, paper crowns and doors that lead nowhere. Trunks, ropes and backs of painted boards.", "bare lamps on hooks"),
"Under the stage": ("A low, dark cellar full of big wooden wheels, ropes and ladders. Thick posts, folded scenery and dusty stage trapdoors overhead.", "stage light falling through the trapdoors"),
"Rope loft": ("A high wooden gallery with hundreds of hanging ropes, sandbags and rolled-up painted skies. Pulleys, iron hooks and narrow bridges.", "lanterns on the wooden railing"),
"Puppet workshop": ("A dusty workshop with life-size wooden puppets hanging in rows from hooks. Shelves of painted heads and arms, workbenches and pots of paint.", "oil lamps over the workbenches"),
"Orchestra pit": ("A sunken space of dark varnished wood with a drum as big as a house. Golden chairs, music stands, tall harps and brass horns.", "small lamps on the music stands"),
"Giant puppet theatre": ("A red and white striped puppet theatre as high as a castle, its curtain open on a painted town. Two giant wooden hands hang above it on ropes.", "stage lanterns around the curtain"),
"Hall of threads": ("An endless dark hall where thousands of threads of light come down from giant wooden puppet handles far above. Dim folds of red velvet in the dark.", "the thousands of glowing threads"),
}
C = {
"Chest of stage gold": ("An open treasure chest full of dull, yellow-painted wooden coins, with real gold coins shining brightly between them.", "Only dull wooden coins are left in the open chest.", .7),
"Magician's cup trick": ("A magician's table with a starry cloth and three big golden cups. One of them tips up as it slides along, the corner of a small locked box showing under it.", "The three golden cups lie on their sides on the magician's table, and the box is gone.", 1.1),
"Actress in seven costumes": ("A tall woman in a crown, a pirate's coat, a clown's collar and one fairy wing, all at once. She sits on her suitcase in tears and waves for help.", "She stands in shirt and trousers and takes a deep bow with a wide smile, the bits of costume at her feet.", None),
"Puppet master": ("A thin man with a waxed moustache and a purple tailcoat, sitting on a stool with a wicked smile. In his hands is a wooden puppet cross with long threads of light.", "He sits tangled up in his own threads of light like a badly kept puppet, his wrists tied to the wooden cross.", None),
"Spool of light": ("A big wooden spool wound thick with shining purple thread of light.", "The big wooden spool is bare.", .6),
"Roasted almond cart": ("A red theatre cart with a copper pan full of sugared almonds and a stack of striped paper bags.", "The copper pan on the red cart is empty, and the paper bags are gone.", 1.2),
"Quarrelling masks": ("A wooden stand with two living masks of shining gold and rubies, one laughing and one crying. They stick their tongues out at each other.", "The wooden stand is empty, with only its two bare hooks left.", 1.5),
"Clown with a soup tray": ("A big orc man dressed as a clown with a red nose, sitting on a trunk. Kindly he holds out a tray of hot soup and cream cakes, rolls of bandage in his pocket.", "He sits on the trunk laughing with his head thrown back, his tray empty and his pocket too.", None),
"Tangled puppet guards": ("Two armed wooden puppet guards on a stand, hopelessly tangled up in their own glowing threads and hitting each other on the head.", "Both wooden puppets lie under the stand in a heap of loose arms, legs and heads.", 1.5),
"Fire-breathing stage dragon": ("A green stage dragon of wood and paper on little wheels, real fire roaring out of its mouth.", "The stage dragon's mouth is black and cold, with one thin wisp of smoke.", 1.5),
"Haunted puppet knight": ("A life-size wooden puppet knight without any threads, its eyes glowing green, swinging a real steel sword in a wide sweep.", "The wooden knight sits slumped on the ground with hanging arms and dark eyes, the sword beside it.", 1.1, "figure"),
"Angry critic": ("A catfolk woman in evening dress, sitting on a red theatre seat. Furiously she blows a whistle and points ahead with an outstretched arm.", "She sits on the red seat clapping with shining eyes, the whistle forgotten in her lap.", None),
"Painted brick wall": ("A high stage wall of wooden boards painted like red bricks, propped up on wooden feet.", "The painted wall has a real wooden door in it now, standing wide open.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Actress in seven costumes": ("A tall, handsome man with brown curls, in a crown, a pirate's coat, a clown's collar and one fairy wing, all at once. He sits on his suitcase in tears and waves for help.", 'He stands in shirt and trousers and takes a deep bow with a wide smile, the bits of costume at his feet.', None),
 "Puppet master": ('A slim, beautiful woman with a sleek black bob, a purple tailcoat and trousers, sitting on a stool with a wicked smile. In her hands is a wooden puppet cross with long threads of light.', 'She sits tangled up in her own threads of light like a badly kept puppet, her wrists tied to the wooden cross.', None),
}
