# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Flag gate": "A town gate of pale stone with two round towers, hung from top to bottom with bright flags of lions, boars and eagles. Garlands, painted shields and open oak doors.",
"Striped tent field": "Rows of striped tents in every colour below a stone town wall, each with a painted shield at its door. Lances, saddles on wooden stands and small flags.",
"Jousting field": "A long sandy track with a painted wooden fence down its middle, before high wooden stands full of flags. Racks of striped lances and bales of straw.",
"Armourers' street": "A narrow street of open timbered workshops with glowing forges, shining steel helmets hanging in rows over every door. Anvils, water barrels and half-finished breastplates.",
"Jousters' practice yard": "A fenced yard with wooden horses on wheels, straw knights on posts and iron rings hanging from ropes. Broken lances, buckets and dented shields.",
"Archery range": "A long, narrow lawn between clipped green hedges, with a row of round straw targets far away at its end. Bow racks, baskets of arrows and little striped flags.",
"Jousting horse stable": ("A high stable with painted wooden stalls, a horse's chequered coat and a feathered horse helmet hanging in each. Saddles, golden straw and brushes.", "brass lanterns on the posts"),
"Adventurers' guild hall": ("A timbered hall with long tables, a dragon skull over the fireplace and a notice board covering a whole wall. Rucksacks, beer mugs and old swords.", "the fire in the big fireplace"),
"Balcony square": "A small square of tall, brightly painted timbered houses, with garlands, carpets and silk ribbons hanging from every balcony. Flower baskets, a small fountain and strings of little flags.",
"Broken Lance tavern": ("A low brick cellar tavern with barrels for tables, broken striped lances along its walls and painted shields on its vault. Beer mugs, stools and a small bar.", "candles on the barrels"),
"King's stand": "A towering wooden stand with a blue velvet roof and a giant golden crown, high above a round sandy arena. Rows of benches, blue banners and garlands.",
"Hall of champions": ("A long, high stone hall with a row of empty suits of armour on wooden horses, their lances raised under old flags. Golden cups and laurel wreaths on shelves.", "big iron rings of candles"),
}
C = {
"Straw dragon with purse": ("A big straw dragon on wheels, a fat purse in its open jaws with gold coins shining out of it.", "The straw dragon's jaws are empty, loose straw sticking out of its nose.", 1.6),
"Box under an anvil": ("A heavy black anvil on a thick block of wood. A small iron treasure box with a golden lock is wedged under one end of it.", "The anvil stands flat on its block of wood, with nothing under it.", 1.1),
"Adventurer nobody picked": ("A huge, shy dragonkin man in patched travelling clothes, sitting all alone and sad on a long empty bench, a packed rucksack at his feet.", "He sits on the bench beaming with both thumbs up, the rucksack on his back.", None),
"Impostor knight": ("A big orc man with a crooked false moustache, squeezed into a silver knight's armour far too small for him, bowing with great elegance.", "He stands there sourly, his iron gloves chained together, a ball and chain at his foot. The false moustache lies on the ground.", None),
"Dragon's foot stand": ("A real dragon's foot, green and scaly with long golden claws, cut off flat at the top. Wet umbrellas stand in it.", "The umbrellas still stand in the dragon's foot, but all its claws are gone.", 1.1),
"Flag maker's cart": ("A small roofed cart full of thick rolls of bright flag cloth, golden tassels hanging from its roof.", "The cart is empty, with only the golden tassels left on its roof.", 1.7),
"Champion with trophy cup": ("A mighty, muscular woman with a laurel wreath on a stool, proudly hugging a golden trophy cup as big as a bucket.", "She sits there laughing with her wreath on her head and shows the muscles of her empty arms.", None),
"Champion's breakfast": ("A sturdy wooden table with a hill of fried eggs, sausages and bacon and a big jug of milk.", "The plates and the jug on the table are empty, with only eggshells between them.", 1.1),
"Fine armour on stand": ("A suit of shining silver armour on a wooden stand, magic runes glowing all over it. Three lances that broke on it lie at its feet.", "The wooden stand is bare, with only the three broken lances lying at its foot.", 1.1),
"Toppling lance rack": ("A tall wooden rack toppling over, its many heavy striped lances crashing down from it one after the other.", "The rack stands straight, a thick rope around all its striped lances.", 2.1),
"Noblewoman with battle flag": ("A noblewoman in yellow silk standing on a stool, waving a huge red battle flag and shouting with all her might.", "She blows a kiss, the red flag tied around her head like a pirate's scarf.", 1.6),
"Archer with foggy glasses": ("A cheerful archer in thick, foggy glasses, shooting arrow after arrow in every direction. Some of them are stuck in his own hat.", "He laughs with clear, shining glasses, his bow on his back and all his arrows in their quiver.", None),
"Two polite knights": ("Two knights in polished armour, stuck side by side in a narrow gate between two wooden posts. Both bow deeply, each waving the other forward.", "They stand one beside each post of the gate, still bowing to each other. The gate between them is free.", 1.4),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Adventurer nobody picked": ('A tall, strong, shy dragonkin woman in patched travelling clothes, sitting all alone and sad on a long empty bench, a packed rucksack at her feet.', 'She sits on the bench beaming with both thumbs up, the rucksack on her back.', None),
 "Impostor knight": ("A tall, strong orc woman with a black braid and a crooked false moustache, squeezed into a silver knight's armour far too small for her, bowing with great elegance.", 'She stands there sourly, her iron gloves chained together, a ball and chain at her foot. The false moustache lies on the ground.', None),
}
