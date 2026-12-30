# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Wizard's crooked garden": "A garden of odd plants under glass bells, below a tall, thin, crooked stone tower with dozens of little balconies. Curly vines, watering cans and spotted toadstools.",
"Blue tower door": "The foot of a round stone tower, with a small blue door full of painted stars between two stone owls as big as horses. Climbing roses and a brass bell.",
"Hall of pointed hats": ("A narrow entrance hall with hundreds of pointed hats, cloaks and crooked staffs hanging on its walls up to the ceiling. Dark wood and heaps of boots.", "floating candles"),
"Hall of moving stairs": ("A round hall as high as a tower, with a dozen stone stairs swinging slowly through the air from door to door. Coloured doors and little landings.", "blue lanterns beside the doors"),
"Potion kitchen": ("A round stone kitchen, its walls covered with glass pipes, copper kettles and bubbling flasks in every colour. Bundles of herbs, jars and a big cauldron.", "the fire under the cauldron"),
"Wizard's study": ("A cosy, cluttered study with a huge carved desk, stacks of old books, a globe and a stuffed crocodile. Quills, scrolls and a high armchair.", "green candles"),
"Library of turning shelves": ("A deep round library whose tall wooden bookshelves turn slowly like merry-go-rounds, one ring inside the other. Rolling ladders and leather-bound books.", "floating golden lamps"),
"Parlour of coloured fires": ("A pretty round parlour with five fireplaces side by side, an armchair before each. Flowered wallpaper, footstools and small tea tables.", "blue, green, pink, violet and white fires"),
"Workshop of strange inventions": ("A long wooden attic full of half-built machines, such as wings, a walking bathtub, a glass fish and a chair with six legs. Tools, springs and scorched beams.", "a sparking glass lamp"),
"Telescope balcony": "A wide round balcony of white stone high above the clouds, with a brass telescope as long as a ship's mast on a stand. Carved railings and star globes.",
"Lightning room": ("A high room of black stone with a giant copper coil reaching up through the roof. Glass balls, thick cables and iron rods.", "blue lightning jumping from the copper coil"),
"Star dome": ("The top of a tower under a great glass dome, with a giant brass machine that holds up hundreds of stars on thin arms. Golden rings and slim columns.", "hundreds of glowing stars"),
}
C = {
"Gold-making machine": ("A small brass furnace with twisted glass pipes, grey lead bars going in and a bowl heaped with shining golden lumps under its spout.", "The brass furnace is dark and cold, and the bowl under its spout is empty.", 1.2),
"Box in a bubble": ("A big shining soap bubble resting on an iron stand, a small locked box floating inside it.", "Only the iron stand is left, with a few drops of soap on it.", 1.4),
"Man in a mirror": ("A tall golden mirror on two feet. Inside its glass a wolfkin man in travelling clothes knocks and calls for help.", "He stands before the empty golden mirror, stretching both arms with a big smile.", 1.5),
"Burglar in a birdcage": ("An elf woman in tight black clothes and a mask, kneeling in the open door of a giant golden birdcage and picking the jewels off its bars.", "She sits sulking on the perch behind the locked cage door, her wrists roped together.", 1.7),
"Floating rock": ("A glowing blue rock as big as a barrel, floating in the air at the end of a chain on an iron stand.", "The chain hangs down from its iron stand with nothing on it.", 1.6),
"Shelf of potions": ("A crooked wooden shelf on two carved feet, full of round, square and twisted potion bottles in every colour.", "The crooked shelf is bare except for one black bottle shaped like a skull.", 1.4),
"Grumpy wizard's hat": ("A tall pointed blue hat with a big sapphire on a wooden hat stand, its folds making a grumpy old face.", "The wooden hat stand is bare.", 1.4),
"Old wizard at rest": ("An old wizard with a long white beard and a pointed hat, sitting on a chair with his bare feet in a steaming tub of glowing blue water.", "He sits there snoring happily, his feet in woollen slippers, the tub beside him empty.", None),
"Glowing spell book": ("A thick spell book lying open on a tall reading stand, golden shields of light rising from its pages one after the other.", "The pages of the book on its stand are blank white, and nothing glows.", 1.5),
"Duelling spell books": ("Two open spell books on two wooden stands facing each other, hurling red and blue magic bolts at each other.", "Both books lie shut on their stands, a last wisp of smoke between their pages.", 1.3),
"Wizard's parrot": ("A big blue parrot in a tiny pointed hat, sitting on its perch with raised feathers and screaming with its beak wide open.", "The blue parrot sleeps on its perch, its head under one wing and its hat over its eyes.", 1.3),
"Angry flying broom": ("A flying broom sweeping wildly through the air above a tin bucket, its bristles on end, dust whirling around it.", "The broom stands quietly in the tin bucket with drooping bristles.", 1.3),
"Riddle door": ("A round wooden door, shut tight in a stone frame, with a big, stern bronze face on it, its mouth open to speak.", "The round door stands wide open in its stone frame, and the bronze face looks surprised.", 2.0, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a mirror": ('A tall golden mirror on two feet. Inside its glass a wolfkin woman in a travelling dress, short cloak and boots knocks and calls for help.', 'A wolfkin woman in a travelling dress, short cloak and boots stands before an empty golden mirror on two feet, stretching both arms with a big smile.', 1.5),
 "Burglar in a birdcage": ('An elf man, slim, with a black ponytail, in close-fitting black clothes and a mask, kneeling in the open door of a giant golden birdcage and picking the jewels off its bars.', 'An elf man with a black ponytail, in close-fitting black clothes and a mask, sits sulking on the perch of a giant golden birdcage behind its locked door, his wrists roped together.', 1.7),
}
