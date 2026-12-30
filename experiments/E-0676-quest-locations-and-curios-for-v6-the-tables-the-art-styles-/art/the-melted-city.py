# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Sagging gate towers": "Two high stone gate towers of a city, melted and leaning against each other like old candles. A bent iron gate, thick stone drips and scorched walls.",
"Dripping street": "A street of tall houses, their stone fronts run down in long drips over doors and windows. Sagging balconies, squeezed shop windows and stone puddles.",
"Sagging bridge": "A stone bridge that hangs down in its middle like a rope, over a dry river bed. Melted railings, stranded boats and long stone drips.",
"Wilted lamp square": "A small round square where all the iron street lamps are bent down like wilted flowers. Melted house fronts, a sagging bench and a dry well.",
"Melted church": "A church with thin, crooked stone pillars and half a roof, its coloured windows run down the walls in bright stripes. A sagging bell and bent benches.",
"Avenue of melted heroes": "A wide avenue with bronze heroes and horses on high stone bases, all melted out of shape. Long bronze drips, bent swords and ruined houses.",
"Ash park": "A city park under deep grey ash, with black bare trees and the backs of iron benches looking out. A buried fountain and bent iron fences.",
"Broken bank": ("The marble hall of a rich bank, where a flood of melted gold and silver has run over the counters and set hard. Pillars, brass grilles and burst safes.", "brass lamps, shining on the gold"),
"City sewer": ("A long, dry brick sewer, with melted stone hanging from its roof like icicles. Side tunnels, rusty ladders and iron pipes.", "old lanterns on the walls"),
"Street of flat houses": "A street of small houses that have sunk down into low round lumps like fallen cakes, their doors and windows squeezed flat. Crooked chimneys and flattened fences.",
"Bent tower square": "A big square where the highest stone tower of the city has bent right over, until its top touches the ground. Melted houses, black glassy puddles and fallen bells.",
"Melted throne hall": "A roofless palace hall with sunken golden domes around it, its golden throne melted and run down the steps. Sagging red pillars and burnt curtains.",
}
C = {
"Melted safe": ("An iron safe, sagged and crooked like a melted candle, gold coins shining through a hole in its side.", "The crooked safe still stands there, with nothing but darkness behind the hole.", 1.0),
"Fireplace without a house": ("A brick fireplace with its chimney, standing all alone. A small iron box looks out behind a loose brick.", "There is a dark empty hole in the chimney, with the loose brick lying below it.", 1.8),
"Man under rubble": ("A dusty man in a builder's apron, stuck up to his waist under a heap of stones, his chin resting glumly in his hand.", "He sits on top of the heap of stones, laughing and showing off his strong arms.", .9),
"Looter with silver lump": ("A grinning wolfkin woman with a full sack on her back, dragging away a big lump of silver candlesticks melted together.", "She sits beside the lump of silver and sulks, both her wrists chained to one of its candlesticks.", None),
"Glass flower bush": ("A black bush growing out of a heap of ash, covered with big flowers of coloured glass that glitter like jewels.", "The black bush stands in the ash without a single flower.", 1.1),
"Cart of roasted nuts": ("A wooden handcart full of burst sacks of nuts, roasted golden brown and steaming.", "The handcart is empty except for a few nutshells.", .95),
"Ghost jeweller": ("The pale blue, see-through ghost of a woman behind a small counter, guarding a sparkling diamond necklace on a velvet stand.", "She smiles at a single coin on the counter, and the velvet stand is empty.", 1.1),
"Half-melted fountain": ("A small stone fountain, half melted like wax, clear cold water still running into its round basin.", "The basin of the half-melted fountain is empty, and only one last drop hangs from the spout.", 1.2),
"Old fire engine": ("An old red fire engine on four wheels, its hose spraying a red drake, a small dragon whose fire goes out in a cloud of steam.", "The hose only drips. The red drake sits before the fire engine, soaked and shivering, a wisp of smoke at its nose.", 1.2),
"Kobold on a powder barrel": ("A cackling little lizard kobold on a barrel of black powder, a basket of firecrackers on its knees, hurling one that already burns and sparks.", "The kobold sits very still on the barrel with wide eyes, and the last firecracker lies dead on the ground.", 1.3),
"Drake with a stuck foot": ("A brown drake, a small dragon as big as a horse, one foot stuck in a lump of melted stone. It roars loudly, its head thrown back.", "The brown drake lies there quietly and licks its free foot, the broken lump of stone beside it.", 1.4),
"Living statue": ("A half-melted bronze statue of a warrior on a stone base, come to life with glowing eyes and swinging its big fist.", "The bronze warrior stands stiff on its base, its arm hanging down and its eyes dark.", 1.9, "figure"),
"Melted archway": ("A stone archway closed by a thick curtain of melted grey stone, run down like wax.", "The stone curtain in the archway has a big hole in it, high enough to walk through.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man under rubble": ("A dusty, strong woman with short red curls, in a shirt and builder's apron, stuck up to her waist under a heap of stones, her chin resting glumly in her hand.", "A dusty, strong woman with short red curls, in a shirt and builder's apron, sits on top of a heap of stones, laughing and showing off her strong arms.", 0.9),
 "Looter with silver lump": ('A grinning wolfkin man, broad-shouldered, in a patched vest and trousers, with a full sack on his back, dragging away a big lump of silver candlesticks melted together.', 'A wolfkin man, broad-shouldered, in a patched vest and trousers, sits sulking beside a big lump of melted silver candlesticks, both his wrists chained to one of them.', None),
}
