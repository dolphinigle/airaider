# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Castle moat": "A wide blue moat below high walls of white stone, with a lowered wooden drawbridge and golden lions on the gate towers. White water lilies and blue flags.",
"White courtyard": "A courtyard of white stone between slender towers with pointed blue roofs. A marble fountain, arched galleries and blue banners.",
"Castle rose garden": "A walled garden with arches of red and white roses, and round green bushes clipped into the shape of crowns. White marble benches and big stone vases.",
"Royal kitchen": ("An enormous white vaulted kitchen with six hearths, walls of copper moulds and a half-iced cake as high as a tower. Ladders, sacks of sugar and bowls of cream.", "the fires in the six hearths"),
"Blue carpet stairs": ("A grand staircase of white marble with a blue carpet, parting to both sides below a giant painting of the King. Golden railings and marble vases of roses.", "tall crystal lamps on the railings"),
"Royal wardrobe": ("A long, high room with a row of carved wooden kings, each wearing another royal robe, from a nightgown to a fur cloak. Hat boxes, golden shoes and velvet curtains.", "golden wall lamps"),
"Court mages' study": ("A round tower room hung with dark blue velvet, with brass instruments and big glass jars of small, flashing storm clouds. Star globes, old books and a telescope.", "the flashing storm clouds in the jars"),
"Castle battlements": "The top of a high white castle wall, with battlements, blue flags and pointed blue roofs above far green fields. Round watch towers and piles of stone balls.",
"King's breakfast room": ("A sunny yellow room with tall windows and a table long enough for fifty, with one single golden chair. A white tablecloth, silver egg cups and towers of toast.", "daylight through the tall windows"),
"Guards' ready room": ("A plain white vaulted room with straight rows of halberds, blue coats on hooks and perfectly made bunk beds. Polished boots, helmets and folded blankets.", "iron lanterns on the walls"),
"Round table hall": ("A round hall of white stone under a high dome, with a gigantic round oak table and tall carved chairs. A knight's flag hangs over each chair.", "a great golden ring of candles"),
"White throne room": ("A shining hall of white marble with blue banners, coloured windows and a golden throne at the top of many steps. White pillars and golden lions.", "golden chandeliers"),
}
C = {
"Sleeping treasurer": ("An old treasurer in black velvet, fast asleep at a small table, his cheek on neat stacks of gold coins.", "He sleeps on with a smile, his cheek on the bare table.", None),
"Leaf horse with a box": ("A green bush in a white tub, clipped into the shape of a prancing horse. The corner of a small golden box shines in its leafy belly.", "The leaf horse has a dark hole in its belly, and the box is gone.", 1.7),
"Princess with straw knight": ("A lively princess in a blue ball gown and a knight's helmet beside a battered straw knight. She holds out her broken fire poker with a pleading look.", "She laughs with a real sword raised high beside the straw knight. The broken fire poker lies at her feet.", None),
"Evil royal adviser": ("A cold woman in black velvet with a thin smile, sitting at a small desk and stamping a big golden seal on one paper scroll after another.", "She sits sourly at her desk, her hands and waist tied to the chair with red ribbon, a big wax seal on the knot.", None),
"Velvet rose tree": ("A little rose tree in a white pot, its big blue roses made of soft velvet, glowing gently and shedding golden dust.", "The little tree in its white pot has only its green leaves left.", 1.2),
"Rack of fine cloaks": ("A tall rack hung full of costly cloaks of fur, silk and velvet with golden buttons, a feathered hat on top.", "The rack is bare, with one long feather lying at its foot.", 1.3),
"Duchess under necklaces": ("A duchess in blue silk on a chair, bent nearly double under a heap of thick gold and pearl necklaces. Suffering, she holds out a glittering handful of them.", "She sits up straight with a happy sigh, a light silk scarf around her neck in place of the necklaces.", None),
"Rose petal bath": ("A white marble bathtub on golden feet, full of steaming water and red rose petals.", "The marble tub is empty, a few wet petals stuck to its edge.", .8),
"Guards' strength potion": ("A big iron pot of glowing red potion on a small stove, a bulging strong arm painted on it. Tin mugs hang all around its rim.", "The pot on the stove is dry and full of black crust, without any glow. The mugs hang there empty.", 1.2),
"Crumbling stone king": ("A huge, cracked, leaning stone statue of a king with a crown and a sceptre. Big blocks break off it and crash down in a hail of stone.", "Two strong wooden beams under his chest hold the cracked stone king up. Nothing falls any more.", 2.3, "figure"),
"Squire lifting a knight": ("A sweating squire in a blue tunic, hauling a fallen knight in huge silver armour back to his feet. The knight is already half up, his sword drawn.", "The knight lies on his back like a beetle. The squire sits on a crate beside him and eats a sandwich.", None),
"Poisoned rose": ("A giant dark red rose in a silver pot, whipping its long stem about. The stem is full of long thorns that drip green poison.", "The rose stands quietly in its silver pot with a smooth green stem, without a single thorn.", 1.4),
"Stuck round table": ("A huge round oak table standing on its edge, jammed tight in a white stone doorway and filling it from side to side.", "The white stone doorway is free, the round table leaning beside it.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Princess with straw knight": ("A lively, handsome prince in a blue silk ball suit and a knight's helmet beside a battered straw knight. He holds out his broken fire poker with a pleading look.", 'He laughs with a real sword raised high beside the straw knight. The broken fire poker lies at his feet.', None),
 "Evil royal adviser": ('A cold, handsome man with sleek auburn hair, in black velvet, with a thin smile, sitting at a small desk and stamping a big golden seal on one paper scroll after another.', 'He sits sourly at his desk, his hands and waist tied to the chair with red ribbon, a big wax seal on the knot.', None),
}
