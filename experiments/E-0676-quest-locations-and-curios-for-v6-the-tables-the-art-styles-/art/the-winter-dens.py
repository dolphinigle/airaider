# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Snowy den door": "A low round wooden door in a snowy hillside, framed with thick logs, two torches burning beside it. Snowshoes, a sledge and a bone wolf charm.",
"Fur curtain tunnel": ("A low tunnel of brown earth hung with heavy fur curtains, one behind another, all drawn aside. Wooden props and boots along the walls.", "small clay lamps in the walls"),
"Winter coat cave": ("A small cave where hundreds of heavy fur coats hang on antlers up to the roof, wet and steaming. Rows of boots, mittens and fur hats.", "a glowing iron pan of coals"),
"Village of round doors": ("A high cave like a village street, with three rows of little round wooden doors in its rock wall, and ladders between them. Painted door frames and baskets on ropes.", "lit lanterns beside the doors"),
"Warm stove cave": ("A round cave with a clay stove as big as a house, rows of fur beds on its broad steps. Painted tiles, kettles and stacked firewood.", "the fire in the great stove"),
"Winter store cave": ("A cool cave with shelves cut into the rock, full of round cheeses, sacks, strings of onions and dried apples. Barrels, clay jars and hanging hams.", "one lantern on a hook"),
"Snow hole cave": "A tall cave of cold grey rock with a hole far up in its roof, pale daylight shining down on a white heap of snow. Long icicles and frost on the walls.",
"Weavers' cave": ("A cave with a row of tall wooden looms and half-finished blankets that show red running wolves. Baskets of wool, spindles and hanging skeins of yarn.", "many oil lamps on the looms"),
"Wall of winters": ("A long, smooth cave wall covered with neat rows of small painted pictures: hunts, wolves, snow and stars. Paint pots, brushes and a wooden ladder.", "a row of small clay lamps"),
"Storytellers' cave": ("A small round cave with fur cushions in a half circle and one tall carved wooden chair. Carved wolf figures, a drum and painted hides.", "a lamp hanging over the chair"),
"Great fire hall": ("An enormous round cave with a log fire as high as a house, rings of stone benches and dark tunnel mouths all around. Hide banners, furs and big drums.", "the huge log fire"),
"Chieftain's den": ("A cave lined with white furs up to its roof, with a giant bed built inside the skull of a cave bear. Spears, antlers and carved chests.", "bone lamps beside the bed"),
}
C = {
"Frozen barrel of gold": ("A block of clear ice in the shape of a barrel, the burst wooden boards around it. Many gold coins are frozen in it.", "Only the broken boards of the barrel are left, in a heap of ice splinters.", .9),
"Box in the lard": ("An open wooden barrel full of white lard, the corner of a small iron box sticking out of it.", "There is only a deep hole in the white lard in the barrel.", .8),
"Singer in a cage": ("An elf woman with a lute, sitting bored in a cage of thick bones tied with cords, its door locked.", "She stands in the open door of the bone cage with a wide smile, the lute on her back.", 1.5),
"Sausage thief": ("A big orc man in a black mask and a fur coat too small for him. He stuffs long strings of sausages into his sack and into his mouth.", "He sits there with roped hands, long strings of sausages wound around him up to his sour face, the empty sack beside him.", None),
"Snow bear pelt": ("The huge, thick white pelt of a snow bear over a wooden rack, snow and glittering frost falling out of its fur.", "The wooden rack is bare, with a small heap of snow under it.", 1.4),
"Pots of cloudberry jam": ("A pyramid of clay pots closed with cloth, golden berry jam running down from the open top one.", "Only one open clay pot is left, licked clean.", 1.0),
"Giant sleeping hedgehog": ("A hedgehog as big as a sheep, rolled up fast asleep, a golden necklace with jewels caught on its spines.", "The hedgehog sleeps on, with nothing on its spines but one brown leaf.", .7),
"Giant dog basket": ("A round wicker basket as big as a cart, full of fat pillows and soft woollen blankets.", "The blankets in the big basket are rumpled, and the pillows are flat.", .7),
"Basket of fleas": ("A big wicker basket tipped over, a black cloud of fleas pouring out of it over two wolfkin men in furs. They scratch themselves like mad, their axes thrown away.", "The basket is empty, and the two men roll on the ground, scratching with hands and feet.", 1.1),
"Wild loom": ("A big wooden loom standing in two halves with a wide gap between them. Iron-tipped shuttles shoot to and fro across the gap, trailing red threads.", "The two halves of the loom stand still, all the shuttles in a neat row at the foot of one.", 1.9),
"Woman opening a bear's den": ("A yawning wolfkin woman in a nightshirt, pulling straw out of a snowy den in a mound. A huge, hungry bear already pushes its head out.", "The den is stuffed shut with straw again, and she leans against it with closed eyes.", 1.4),
"Woken warrior": ("A huge wolfkin woman with tangled hair, sitting up in her fur blanket, furious and bleary-eyed, and swinging both fists.", "She is asleep again, still sitting, with the blanket pulled up to her chin.", None),
"Man stuck in doorway": ("A round doorway of thick logs, and stuck fast in it a big, broad wolfkin man, who fills it completely, embarrassed, with a chicken leg in his hand.", "He sits beside the round doorway and pats his belly. The doorway is open and empty.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Singer in a cage": ('A slim, handsome elf man with wavy, shoulder-length hair and a lute, in a colourful doublet, sitting bored in a cage of thick bones tied with cords, its door locked.', 'A slim elf man with wavy, shoulder-length hair, in a colourful doublet, stands in the open door of a bone cage with a wide smile, a lute on his back.', 1.5),
 "Sausage thief": ('A tall, strong orc woman with short, spiky red hair, in a black mask, dark shirt and trousers, and a fur coat too short for her. She stuffs long strings of sausages into her sack and into her mouth.', 'An orc woman with short, spiky red hair, in a black mask and fur coat, sits with roped hands, long strings of sausages wound around her up to her sour face, an empty sack beside her.', None),
}
