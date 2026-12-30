# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Giant ice stairway": "The foot of a giant stairway of blue ice that climbs a snowy mountain to a glittering palace far above. Carved ice railings and frozen lanterns.",
"Ice bridge": "A deep blue crack in a glacier, with a slender arched bridge of ice crossing it. Sharp ice cliffs, long icicles and heaps of snow.",
"Ice quarry": "A cliff of clear blue ice cut into giant steps, wooden cranes, long saws and sledges standing under it. Stacked blocks of ice and ropes.",
"Palace front": "The front of a palace of blue ice, with pointed towers and red banners frozen stiff. Two huge bats carved out of ice sit beside its high doorway.",
"Frost garden": "A palace garden where every hedge, rose bush and tree is made of white frost. Ice urns, a frozen pond and slender garden arches.",
"Hall of frozen banners": ("A narrow, very high hall of blue ice, long red banners frozen stiff between its pillars. Carved arches and silver candle stands.", "pale blue flames in silver stands"),
"Ice statue gallery": ("A long gallery of white and blue ice, with a row of ice statues of dancing lords and ladies beside tall frosted windows. Slim ice columns.", "silver chandeliers with pale blue flames"),
"Frozen kitchen": ("A low stone kitchen where everything has frozen: the soup in its kettles, the water from the pump, even the flames of the hearth fire. White frost on pots and hams.", "a faint glow inside the frozen fire"),
"Frozen waterfall hall": "A round hall of pale stone with a broken roof, where a great waterfall has come in and frozen on its way down. Icy balconies and curtains of icicles.",
"Winter bedroom": ("A round bedroom of ice with a big bed carved like a sleigh, heaped with white furs. Silver curtains and a small ice table.", "pale blue lamps"),
"Wall of ice coffins": ("A vast hall with walls of clear ice, in which hundreds of black coffins are frozen in rows up to the roof. Thick pillars of ice.", "a cold blue glow inside the ice"),
"Ice throne room": ("A shining hall of ice with a throne of ice as high as a house, sharp icicles spreading behind it like a crown. Red carpets and silver fire bowls.", "blue flames in silver bowls"),
}
C = {
"Frozen fountain": ("A round stone fountain frozen solid, hundreds of gold coins shining inside the clear ice of its basin.", "The basin of the fountain is full of crushed ice, without a single coin.", 1.1),
"Ice blocks": ("Three big blocks of clear ice stacked on each other, a small wooden box frozen inside the middle one.", "The middle block of the stack has a big hole in it, and the box is gone.", 1.2),
"Woman frozen in ice": ("A tall, strong woman in a warrior's leathers, frozen up to her shoulders in a block of clear ice, with blue lips and an angry face.", "She stands in a puddle with a few bits of ice around her feet, rosy and laughing, both fists raised.", None),
"Silver thief": ("A dragonkin man in a big fur coat, chiselling silver goblets out of a block of ice. A bulging sack of silver stands beside him.", "He kneels there grumbling, his fur coat on back to front, its long sleeves knotted behind him like a straitjacket.", None),
"Lamp post with frost roses": ("A black iron lamp post overgrown with big roses of pale blue frost crystal, which sparkle like diamonds.", "The black lamp post is bare, without a single frost rose.", 1.7),
"Frozen feast": ("A long table with a roast goose, pies and cakes on it, all frozen hard and white with frost.", "The long table is empty except for a few frosty plates.", .75),
"Crowned ice lady": ("An ice statue of a proud lady, wearing a real golden crown that is frozen to her hair.", "The ice lady stands there without her crown, the top of her head flat.", 1.1),
"Hot bath tub": ("A big round wooden tub full of steaming hot water, with thick white towels over its edge.", "The water in the tub is grey and no longer steams, and the wet towels lie in a heap against it.", .7),
"Sunbeam in the ice": ("A block of clear ice with a bright golden sunbeam frozen inside. A pale vampire guard with fangs covers his eyes before it, his cape already smoking.", "The ice is open, bright golden light streams out of it, and only an empty cape and two smoking boots lie there.", 1.1),
"Freezing wind head": ("A giant head carved out of blue ice, with puffed cheeks, blowing a storm of snow and sharp ice from its mouth.", "The ice head's mouth is stuffed full with one big ball of snow, and no wind comes out.", 1.5),
"Watching mirror": ("A tall mirror of ice in a silver frame. Behind the glass a pale vampire man with fangs and red eyes points outwards and blows a horn.", "A thick grey cloth covers the whole mirror, with only its silver feet showing.", 1.3),
"Ice cuckoo clock": ("A tall clock of blue ice, its frozen cuckoo as big as an eagle shooting far out of its little doors on a long spring, beak first.", "The ice clock's little doors are shut, and its hands stand just after twelve.", 1.6),
"Frozen gate": ("A silver double gate between two posts of ice, frozen shut under a thick, bulging sheet of ice.", "Both wings of the silver gate stand wide open between the posts, wet and free of ice.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman frozen in ice": ("A tall, strong man with a braided blond beard, in a warrior's leathers, frozen up to his shoulders in a block of clear ice, with blue lips and an angry face.", "The tall man with the braided blond beard, in a warrior's leathers, stands in a puddle with a few bits of ice around his feet, rosy and laughing, both fists raised.", None),
 "Silver thief": ('A dragonkin woman in a big fur coat, chiselling silver goblets out of a block of ice. A bulging sack of silver stands beside her.', 'The dragonkin woman kneels there grumbling, her big fur coat on back to front, its long sleeves knotted behind her like a straitjacket.', None),
}
