# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Door in the red cliff": "A square stone doorway cut into a red desert cliff, with wide steps half buried in drifted sand. Worn carvings around it, and a few fallen red boulders.",
"Court of flower pillars": "A roofless sandstone court with thick pillars shaped like bundles of flowers, sand piled up between them. Traces of bright paint, carved walls and a fallen stone king.",
"Painted tomb hall": ("A long stone hall whose walls are painted all over with bright pictures of gods, boats and harvests. A blue ceiling full of golden stars, and square painted pillars.", "torches in bronze holders"),
"Cat mummy room": ("A narrow stone room with hundreds of little cat mummies standing on stone shelves up to the ceiling. Bronze cat figures, milk bowls and painted wooden cat coffins.", "small clay oil lamps on the shelves"),
"Hall of animal gods": ("A high dark stone hall with a row of giant stone gods with the heads of a falcon, a jackal, a cat and a ram. Stone altars at their feet, and thick carved pillars.", "great bronze fire bowls"),
"Room of false doors": ("A wide, low room with a long row of painted stone doors along its wall, one beside the other, all of solid stone. Carved frames, offering tables and clay jars.", "stone lamps between the doors"),
"Royal furniture room": ("A rock-cut storeroom stacked to the ceiling with golden beds, chairs, feather fans and chariot wheels. Painted chests, rolled carpets and lion-footed stools.", "oil lamps hanging from the ceiling"),
"Tunnel of giant coffins": ("A long tunnel in sandstone with a row of arched side rooms, each holding one black stone coffin as big as a wagon. Heavy lids pushed askew, and ropes.", "torches between the side rooms"),
"Water steps": ("A square pool deep inside the sandstone rock, with steps leading down into blue water between carved stone reeds. Stone crocodiles and painted water birds on the walls.", "oil lamps on the steps"),
"Sand-filled stairway": "A grand sandstone stairway half drowned in sand, light falling on it through a hole high above. Painted walls, buried stone lions and streams of trickling sand.",
"Hidden treasure chamber": ("A secret rock chamber heaped with golden statues, chests and necklaces, and a whole golden boat. Jewelled masks, tall vases and piles of coins.", "golden oil lamps"),
"Pharaoh's burial chamber": ("A golden chamber with a giant golden coffin shaped like a sleeping king, between four golden goddesses with spread wings. Blue enamel, painted walls and tall incense stands.", "tall golden fire bowls"),
}
C = {
"Wooden tomb servants": ("Three painted wooden servant figures, each half as tall as a person, holding up plates heaped with gold coins.", "The three wooden figures still stand there, holding up empty plates.", .5),
"Stone beetle with a box": ("A big beetle of blue stone, as high as a waist, holding a small locked wooden box tightly between its front legs.", "The front legs of the blue stone beetle are spread wide, and the box is gone.", .55),
"Woman under a pillar": ("A big, strong orc woman bent under a fallen stone pillar, holding it up on her shoulders with her last strength, sweating, her teeth clenched.", "The stone pillar lies on the ground. She stands behind it, laughing and showing her muscles.", 1.1),
"Mummy maker": ("A bald man in a leopard skin, sitting on a stool beside a heap of bandages. With a wicked smile he holds a strip of bandage stretched out between his hands.", "He sits on the stool wrapped in his own bandages from neck to toes, only his sour face looking out.", None),
"Mummy jars": ("Four white stone jars, their lids carved as the heads of a man, a jackal, a baboon and a falcon. Shining golden resin oozes out under the lids.", "The four white jars stand open and empty, their carved heads beside them.", .55),
"Pharaoh's hundred sandals": ("A long wooden rack with row above row of fine leather sandals with golden buckles.", "The long wooden rack is empty except for one old sandal.", 1.3),
"Sleepy mummy": ("A drowsy mummy sitting up in its painted coffin, its eyes nearly shut. A big shining mask of gold and blue jewels is slipping out of its arms.", "The mummy sits in its coffin fast asleep, its chin on its chest and its arms empty.", 1.0),
"Pharaoh's ointments": ("A small painted chest on carved lion feet, standing open, full of white stone pots of creamy ointment.", "The painted chest stands open with only empty white pots in it.", .7),
"Mummy coming undone": ("A helpless mummy guard, its long bandage caught in the teeth of a stone crocodile. It is unwound from head to chest, with nothing but air inside, its spear on the ground.", "Only a high heap of loose bandages is left beside the stone crocodile, the spear on top.", 1.0),
"Curse tablet": ("A black stone tablet, as high as a person, green smoke full of screaming faces pouring out of its carved signs.", "The black stone tablet stands there with dull grey signs, and the smoke is gone.", 1.1),
"Crying cat mummy": ("The mummy of a cat as big as a wolf, crying with a wide open mouth. A skeleton soldier with a bronze sword is climbing out of the painted coffin beside it.", "The cat mummy lies curled up with closed eyes and purrs. The painted coffin beside it is shut.", 1.1),
"Whirling bronze scales": ("Bronze scales as high as a person, their two heavy pans whirling round and round on their chains in a wide circle.", "The two bronze pans hang still and level, a white feather in one of them.", 1.3),
"Golden door with a knot": ("A golden double door in a golden stone frame, its handles tied together with thick rope in one enormous knot.", "Both golden doors stand wide open in their frame, the loose rope on the ground.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman under a pillar": ('A big, strong orc man with a bald head and a thick black beard, in a sleeveless brown tunic and trousers, bent under a fallen stone pillar, holding it up on his shoulders with his last strength, sweating, his teeth clenched.', 'The stone pillar lies on the ground. A big, strong orc man with a bald head and a thick black beard, in a sleeveless brown tunic and trousers, stands behind it, laughing and showing his muscles.', 1.1),
 "Mummy maker": ('A slender woman with a straight black bob, in a leopard skin dress, sitting on a stool beside a heap of bandages. With a wicked smile she holds a strip of bandage stretched out between her hands.', 'A slender woman with a straight black bob sits on the stool wrapped in her own bandages from neck to toes, only her sour face looking out.', None),
}
