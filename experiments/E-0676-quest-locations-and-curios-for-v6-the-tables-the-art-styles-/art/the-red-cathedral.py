# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Cathedral front": "The huge front of an old grey stone cathedral with two towers, long red banners hanging down from the top. A round window, pointed doorways and wide steps.",
"Row of headless saints": "A high old church wall with a long row of stone saints along it, all without their heads. Pointed windows, buttresses and ivy.",
"Great nave": ("A very long and high church hall with rows of grey stone pillars, a red banner on each of them. Pointed arches, red carpets and iron candle stands.", "red candles in tall iron stands"),
"Barred side chapels": ("A row of small stone side chapels behind iron bars. Red candles burn in them before marble saints without faces. Dripped wax, dry flowers and little altars.", "the red candles in the chapels"),
"Organ loft": ("A wide wooden church balcony with a giant organ, its pipes painted red all the way up to the roof. Carved railings, an organ bench and stone arches.", "candles on the organ"),
"Carved choir": ("Three rising rows of dark carved wooden seats, with pointed wooden roofs over them like little towers. Tall reading desks and red cushions.", "small candles along the rows of seats"),
"Baptism chapel": ("A small eight-sided chapel of pale stone with a wide round stone basin, filled to the edge with hard red wax. Slender columns and pointed niches.", "candles standing in the red wax"),
"Horn casting room": ("A low vaulted strongroom with a glowing furnace, heaps of golden church cups and a row of new golden horns. Iron-bound chests, tongs and clay moulds.", "the glow of the furnace"),
"Bell loft": "A high tower room with three giant bronze bells between heavy oak beams, its open stone arches looking out over the roofs. Thick ropes and iron wheels.",
"Cathedral roof": "A broad flat roof between two stone towers, with the cut-off heads of stone saints stacked up in heaps like cannonballs. Gargoyles, small spires and red banners.",
"Hall under the dome": ("A wide hall under a gigantic painted dome full of angels, all their faces scratched out. Massive pillars, golden arches and red fire bowls.", "the fires in the red bowls"),
"Red altar": ("A high altar draped in red cloth, and over it a giant horned god pieced together from broken stone saints. Hands, wings and folded robes stick out of him.", "rows of red candles on the altar"),
}
C = {
"Donation box": ("A tall iron-bound wooden box with a red demon's face on it, gold coins sticking out of its open mouth.", "The front of the tall box hangs open, and it is empty.", .95),
"Carved choir seat": ("A tall seat of dark carved wood with a pointed roof. The corner of a small box looks out from under its seat board.", "The board of the tall carved seat is folded up, and the space under it is empty.", 1.4),
"Wounded cathedral knight": ("A woman in dented silver armour, sitting on a church bench with a bleeding arm, her head bowed and her sword on the ground.", "She sits upright with a fierce smile, a clean bandage on her arm and both hands on her sword.", None),
"Statue breaker": ("A grim orc woman in a red hooded robe, cutting the face off a small stone saint with a hammer and a chisel.", "She kneels beside the saint with a sour face, her wrists roped and a red banner wound tightly around her arms.", None),
"Old blue window": ("A tall, pointed church window of magic blue glass in a wooden frame, glowing and sparkling like one huge sapphire.", "The wooden frame is empty, with a few bent strips of lead in it.", 1.5),
"Red banner cloth": ("A long wooden table with thick rolls of red cloth and a banner that is only half sewn, needle and thread still in it.", "The long table is bare except for a pair of scissors.", .8),
"Bishop's golden cloak": ("A bishop's splendid cloak of gold thread and pearls on a wooden stand, its hem splashed with red paint.", "The wooden stand is bare.", 1.1),
"Golden saint's hand": ("A big open golden hand, standing upright on a small marble pillar and glowing with warm light.", "The golden hand on its pillar is closed, and its glow is gone.", 1.2),
"Saint under red wax": ("A stone saint in armour, one hand raised in blessing, her whole head covered in thick red wax. Warm golden light streams out from under it.", "Golden light streams from the stone saint's kind face and her raised hand. The red wax lies in pieces at her feet.", 1.5),
"Burning glass eye": ("A round church window in an iron stand, its red glass made into a staring eye. A burning red ray shoots out of it.", "The glass eye is dark, with a big round hole in its middle. The ray is gone.", 1.7),
"Saint with sleepy smoke": ("A headless stone saint holding out a bowl of incense. Thick pink smoke pours out of it over two treasure hunters with backpacks, fast asleep on the ground.", "The saint holds out a covered bowl. The smoke is gone, and the two treasure hunters sit up and rub their eyes.", 1.5),
"Kicking church bench": ("A long carved church bench come to life, bucking like a wild horse and kicking out with its wooden feet. Its two ends glow with angry red eyes.", "The long carved bench stands quite still on its four wooden feet. The red eyes are gone.", 1.2),
"Fallen chandelier": ("A huge black iron chandelier that has crashed down, its rings bent and its chain broken, many of its candles still burning.", "The iron chandelier lies in two halves with a wide gap between them, its candles out.", 1.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wounded cathedral knight": ('A tall man with shoulder-length blond hair, in dented silver armour, sitting on a church bench with a bleeding arm, his head bowed and his sword on the ground.', 'The tall man with shoulder-length blond hair, in dented silver armour, sits upright on the church bench with a fierce smile, a clean bandage on his arm and both hands on his sword.', None),
 "Statue breaker": ('A grim, heavily muscled orc man with a shaved head and a thick black beard, in a red hooded robe, cutting the face off a small stone saint with a hammer and a chisel.', 'The heavily muscled orc man with a shaved head and a thick black beard, in a red hooded robe, kneels beside the small stone saint with a sour face, his wrists roped and a red banner wound tightly around his arms.', None),
}
