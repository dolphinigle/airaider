# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road of dropped trees": "A steep mountain road littered with whole tree trunks, dropped there roots and all. Splintered branches, grey boulders and a giant feather.",
"Crushed mountain hut": "A small stone hut for climbers, its slate roof torn open by the claws of something enormous. Broken beams, scattered slates and a bent stovepipe.",
"Feather snowfield": "A white snowfield between two rocky peaks, with fallen feathers as long as boats standing upright in it like sails. Giant bird tracks and blue ice.",
"Rock needles": "A field of thin grey rock needles as high as towers, their tips streaked with white. Loose slate, tufts of moss and a few snagged giant feathers.",
"Bird's dinner ledge": "A broad rock ledge below the peak, heaped with the bleached bones of oxen and the wrecks of two farm carts. Horned skulls and broken wheels.",
"Cave with windows": "A cave right through a mountain top, with big round holes in its grey rock wall that look out over far white peaks. Wind-smoothed stone and bits of down.",
"Climbers' camp": "A row of small red tents tied fast under a huge overhanging rock, with coils of rope and long ladders. Ice axes, rucksacks and a small cooking stove.",
"Giant eggshell slope": "A steep green slope below white peaks, with broken blue eggshells as big as boats lying all over it. Mountain flowers and mossy rocks.",
"Foot of the nest": "A wall of whole tree trunks, woven into each other like twigs, rising up the peak as high as a fortress. Hanging roots, snagged feathers and gaps like caves.",
"Tunnel through the nest": ("A low tunnel between the huge woven tree trunks of a nest. Peeling bark, dry moss, bits of white down and dangling roots.", "thin stripes of daylight between the trunks"),
"Giant bird's nest": "The inside of a vast round nest of whole tree trunks, lined with feathers as long as boats, open to the sky. Heaps of white down and pieces of blue eggshell.",
"Great bird's perch": "The very top of a mountain, with a huge dead tree on it, polished smooth by giant claws, high above the clouds. Deep scratches in the rock and lost feathers.",
}
C = {
"Stolen tax chest": ("An iron-bound oak chest with a golden crown on its lid and deep claw marks, gold coins shining through a crack.", "The broken lid with the crown hangs from one hinge, and the chest is empty.", .7),
"Box on a rock": ("A tall, thin needle of grey rock with a small iron box lying on its very tip.", "The needle of grey rock stands there with a bare tip.", 2.1),
"Explorer with a map": ("A man in a thick climbing coat sitting on his rucksack, scratching his head over a big map and looking up for help.", "He sits on his rucksack with a wide smile, the map rolled up under his arm.", None),
"Feather thief": ("An elf woman in a grey climbing suit and a half-mask, kneeling at a tall carrying basket and hastily stuffing it with giant feathers.", "She sits in the basket up to her shoulders, feathers in her hair, her roped hands hanging out over its edge.", None),
"Giant bird's feather": ("A giant shining blue feather standing upright, its thick quill stuck in a cracked rock.", "Only the rock is left, with a wide crack in its top.", 2.1),
"Carried-off wagon": ("A merchant's wooden wagon without wheels, deep claw marks on its sides, still piled high with flour sacks, hams and jars.", "The wagon without wheels is empty except for one burst sack of flour.", 1.3),
"Heap of shiny things": ("A heap of tin pots, spoons and broken mirrors, with one golden goblet full of rubies shining among them.", "Only tin pots, spoons and broken mirrors are left in the heap.", .6),
"Heap of down feathers": ("A high, wide heap of soft white down feathers, like an enormous fluffy bed.", "The heap of down is pressed flat, with a few deep hollows in it.", 1.0),
"Cage on a stick": ("A huge wooden cage, its front propped up on one thin stick. Right under it a giant bird busily pecks corn.", "The wooden cage has come down, and the giant bird glares out between its bars.", 1.9),
"Lightning bird": ("A dark blue bird as big as a horse, all its feathers on end, bolts of lightning shooting out of them.", "The blue bird sits there with smooth feathers and closed eyes, without a single spark.", 1.4),
"Whistling marmot": ("A marmot as big as a dog, standing on its hind legs on a flat rock and whistling with puffed cheeks, one paw pointing.", "The marmot sits on the flat rock with a red scarf tied around its snout, deeply offended.", 1.1),
"Giant bird's flea": ("A brown flea as big as a dog in mid-jump, stabbing forward with its long sharp trunk.", "The giant flea lies flat on its belly with all six legs stretched out, quite worn out.", .8),
"Giant empty eggshell": ("The empty, speckled blue shell of a giant egg, jammed tight between two rocks.", "A hole as big as a door leads right through the giant shell between the two rocks, a few broken pieces beside it.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Explorer with a map": ('A woman with curly dark hair in a thick climbing coat, sitting on her rucksack, scratching her head over a big map and looking up for help.', 'She sits on her rucksack in her thick climbing coat with a wide smile, the map rolled up under her arm.', None),
 "Feather thief": ('An elf man, lean, with short black hair, in a grey climbing suit and a half-mask, kneeling at a tall carrying basket and hastily stuffing it with giant feathers. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.', 'He sits in the basket up to his shoulders, feathers in his short black hair, his roped hands hanging out over its edge. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
}
