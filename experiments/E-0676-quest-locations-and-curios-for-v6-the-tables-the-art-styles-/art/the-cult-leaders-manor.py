# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Manor drive": "A long straight drive between two rows of old lime trees and white marble statues. Low clipped hedges and stone flower urns.",
"Hedge animal garden": "A garden of thick dark green hedges, clipped into giant lions, swans, bears and elephants. White stone benches and round rose beds.",
"Lily pond": "A round pond full of pink and white water lilies, with a small white marble pavilion on its far bank. Reeds, willows and stone vases.",
"Manor front": "The front of a white country house with tall columns, wide marble steps and rows of high windows. Round clipped bushes and iron lamp posts.",
"Orchid house": ("A round glass house with a small white marble temple in it. Orchids of every colour hang down all around, among palm leaves and copper watering cans.", "little glass lamps among the orchids"),
"Entrance hall": ("A hall of white marble with a high marble fountain that pours out red wine. A giant crystal chandelier hangs over it, and a curved staircase leads up between tall columns.", "the candles of the chandelier"),
"Blue salon": ("A pale blue salon with golden sofas, tall mirrors and a piano painted with flowers. Silk wallpaper, a white marble fireplace and little golden tables.", "candles in golden wall lamps"),
"Candlelit dining room": ("A dining room panelled in dark wood, with a very long table full of red candles. A folded red robe lies on every high-backed chair. Silver plates and heavy sideboards.", "the red candles on the table"),
"Secret library door": ("A library of dark wooden bookcases up to the ceiling. One of them has swung open like a door, and a rough stone passage with candles shows behind it. Leather armchairs and a rolling ladder.", "reading lamps, and candles in the passage"),
"Leader's dressing room": ("A dressing room with two giant open wardrobes, one full of fine suits, the other full of red robes. Hat boxes, rows of polished shoes and a velvet stool.", "a small crystal chandelier"),
"Leader's ballroom": ("A grand golden ballroom where every painting and every marble statue shows the same handsome bearded man. Golden pillars, red velvet curtains and crystal chandeliers.", "hundreds of candles in the chandeliers"),
"Secret altar room": ("A round room of black marble without windows, with a golden altar on two steps. Heavy red curtains, tall red candles and golden bowls.", "the tall red candles"),
}
C = {
"Bust with a locked door": ("A big bronze bust of a bearded man on a marble column. A gold coin sticks out of the little locked door in his chest.", "The little door in the bust's chest stands open, and the space behind it is empty.", 1.4),
"Grandfather clock": ("A tall old clock of carved dark wood. A small locked box stands behind its glass door, where the pendulum should hang.", "The glass door of the tall clock stands open, and the case behind it is empty.", 1.3),
"Tired gardener": ("A catfolk man in a gardener's green apron, sitting worn out on a heap of cut leaves with huge hedge shears in his hands.", "He sits laughing on the heap of leaves, a travel bag on his back. The shears stick upright in the leaves.", None),
"Rich noble": ("A rich man in a curled white wig, velvet and golden rings, sitting in a gilded armchair. With a feather pen he signs a big cheque, a red demon mask on his knee.", "He sits tied to the armchair with rope, his wrists bound with a silk scarf, his wig crooked.", None),
"Dragon scale screen": ("A tall folding screen covered all over with real dragon scales, glittering like green emeralds.", "The folding screen shows only bare cloth in its wooden frame.", 1.0),
"Silver cabinet": ("A glass cabinet of dark wood, full of shining silver plates, jugs and candlesticks.", "The cabinet stands open and empty, except for one bent tin spoon.", 1.15),
"Leader's golden wig": ("A thick curly wig of real, shining gold thread on a wooden head.", "The wooden head wears a wig of plain yellow wool instead.", .5),
"Leader's pudding": ("A tall wobbling strawberry pudding in the shape of a bearded man, with whipped cream and a cherry for a nose. It stands on a silver dish with six spoons.", "Only the two pink feet of the pudding are left on the silver dish, among used spoons.", .6),
"Butler with silver tray": ("A grim old butler in a black tailcoat with rolled-up sleeves, holding a badly dented silver tray. One foot rests on a guard in a red robe, knocked out flat.", "He bows with a thin smile, his tray bent in two. Two guards in red robes lie in a heap behind him.", None),
"Poisoned wine": ("A small golden table with a crystal jug of poisoned wine. It boils over, and thick green fumes pour out of it.", "The crystal jug lies empty on its side on the golden table. The fumes are gone.", 1.1),
"Shouting portrait": ("A big painting of a bearded man on an easel, come to life. He leans out of his golden frame and shouts with his mouth wide open, one hand cupped beside it.", "He is only a flat painting in the golden frame again, his lips tightly closed.", 1.4),
"Meat-eating plant": ("A huge green plant in a painted pot, its long stem bent forward. Its red mouth, full of long teeth, snaps and drips.", "The plant's red mouth is shut tight, and its head hangs down limply over the pot.", 1.7),
"Hedge bear": ("A giant bear clipped out of one thick green hedge, its leafy arms spread wide and its mouth open in a roar.", "The hedge bear still stands there, with a round archway through its belly, big enough to walk through.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tired gardener": ("A catfolk woman, slim and pretty, in a gardener's green apron over a blouse and trousers, sitting worn out on a heap of cut leaves with huge hedge shears in her hands.", 'The catfolk woman in the green apron sits laughing on the heap of leaves, a travel bag on her back. The shears stick upright in the leaves.', None),
 "Rich noble": ('A rich, beautiful woman in a tall curled white wig, a velvet gown and golden rings, sitting in a gilded armchair. With a feather pen she signs a big cheque, a red demon mask on her knee.', 'The rich woman in the velvet gown sits tied to the gilded armchair with rope, her wrists bound with a silk scarf, her tall white wig crooked.', None),
}
