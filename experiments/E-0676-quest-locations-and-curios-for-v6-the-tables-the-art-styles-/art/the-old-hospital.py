# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Boarded hospital front": "A long grey stone hospital with planks over all its windows, wide steps and a row of dead rose bushes. Iron lamp posts, a broken stretcher and tall chimneys.",
"Cold waiting hall": ("A high stone hall with rows of wooden benches, a big stopped clock and a long counter with closed shutters. Crutches, dead pot plants and scattered papers.", "a few dim hanging lamps"),
"Hall of iron beds": ("A very long hall with two rows of iron beds and torn white curtains. Tin bowls, thin mattresses and planks over the tall windows.", "thin daylight through the boarded windows"),
"Wheelchair corridor": ("A wide corridor with green walls and a long row of old wooden wheelchairs and stretchers. Swing doors, crutches and peeling paint.", "round white lamps on the ceiling"),
"Hospital pharmacy": ("A round room with white porcelain jars on its wooden shelves up to the ceiling, and a brass ladder on rails. Glass bottles, brass scales and a marble counter.", "a brass lamp on the counter"),
"Old operating room": ("A white-tiled room with a leather table, trays of saws and a ring of mirrors around one big lamp. Glass cabinets, buckets and stained aprons on hooks.", "the big lamp in its ring of mirrors"),
"Plaster room": ("A white room with hundreds of plaster legs, arms and heads on its shelves and hooks. Tubs of plaster, bandage rolls and a work table.", "white glass lamps on the walls"),
"Porridge kitchen": ("A tiled hospital kitchen with three giant iron porridge pots, towers of tin bowls and a row of serving hatches. Ladles, sacks of oats and dried drips of porridge.", "the fires under the pots"),
"Broken sun hall": "A long glass hall with broken panes in a white iron frame, a row of deck chairs and brown dead palms in pots. Blankets, wicker tables and climbing weeds.",
"Barricaded staircase": ("A grand stone staircase stuffed from top to bottom with iron beds, cupboards and mattresses. Carved railings, chair legs and ropes.", "two oil lamps on the railings"),
"Hall of the healer": ("A high domed hall with a giant stone healer holding out her hands, broken iron beds piled around her feet. Marble pillars and torn white curtains.", "candles around the healer's feet"),
"Sealed fever ward": ("A vast dark ward behind a torn-open iron gate, its yellow curtains and hundred beds covered in green mould. Broken chains and fallen lamps.", "a sick green glow from the mould"),
}
C = {
"Patient with his bill": ("A patient zombie in a nightshirt, sitting in a wooden wheelchair with a fat bag of gold on his knees, one finger politely raised.", "He waves happily with a paper bill in his hand, and the bag of gold is gone.", None),
"Doctors' skeleton with box": ("A skeleton hanging on an iron stand, a small locked box shut up inside its ribs.", "The skeleton stands there with its ribs wide open and nothing inside them.", 1.8),
"Man in plaster": ("A man standing stiff in white plaster from his neck to his toes, only his face looking out, pleading.", "He stands in a heap of broken plaster, stretching his strong arms and laughing.", None),
"Quack with slime bucket": ("A grinning dragonkin man in a top hat and a stained doctor's coat, sitting on a stool and filling medicine bottles from a bucket of green slime.", "He sits on the stool in a tightly tied cloth straitjacket, his top hat crooked and his face sulky.", None),
"Mould under glass": ("A loaf of bread under a glass dome on a small table, grown over with mould that glows blue and glitters like diamonds.", "Only a dry grey crust is left under the glass dome.", 1.2),
"Cart of bandages": ("A white wooden cart piled high with clean rolled bandages and folded linen.", "The white cart is empty except for one loose end of bandage.", 1.1),
"Snake on golden staff": ("A green snake coiled tightly around a shining golden staff, which stands upright in a heavy stone foot.", "The snake lies curled up around the stone foot, and the golden staff is gone.", 1.6),
"Medicine chest": ("A tall white cabinet with open doors and a painted red heart, full of bottles, ointments and bandages.", "The doors stand open, and only a few empty bottles are left inside.", 1.6),
"Bottle of strong medicine": ("A big bottle of glowing red medicine on a small table. Beside it a white mouse with bulging muscles lifts an iron dumbbell.", "The bottle is empty, and the white mouse sleeps on the table beside its dumbbell.", 1.3),
"Jar of giant leeches": ("A glass jar as big as a barrel, its lid pushed up from inside. Fat black leeches leap out of it in a long arc with open, toothy mouths.", "The lid of the glass jar is tied down tightly with rope, all the leeches inside.", 1.2),
"Howling zombie patient": ("A zombie in a nightshirt on a stool, one leg in thick white plaster, howling with his head thrown back and his mouth wide open.", "He smiles in silence, his plaster leg resting high on a rolled-up blanket.", None),
"Nurse with huge needle": ("A zombie nurse in a white cap and apron with a mad smile, stabbing forward with a syringe as long as an arm.", "She nods contentedly, the syringe lowered and a cork on its needle.", None),
"Quarantine door": ("A heavy iron door in a stone frame, a yellow skull painted on it and three thick wooden beams across it.", "The iron door stands wide open in its frame, the broken beams on the ground.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in plaster": ('A beautiful woman with short dark curls, standing stiff in white plaster from her neck to her toes, only her head free, her face pleading.', 'A fit, beautiful woman with short dark curls, in a short linen top and linen trousers, stands in a heap of broken white plaster, stretching her strong arms and laughing.', None),
 "Quack with slime bucket": ("A grinning, slender dragonkin woman in a top hat, a stained doctor's coat and a long dark skirt, sitting on a stool and filling medicine bottles from a bucket of green slime.", 'A slender dragonkin woman in a long dark skirt sits on a stool in a tightly tied cloth straitjacket, her top hat crooked and her face sulky.', None),
}
