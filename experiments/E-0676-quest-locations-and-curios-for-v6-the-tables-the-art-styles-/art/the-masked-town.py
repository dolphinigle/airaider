# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Mask gate": "A town gate built like a huge painted wooden face, with its wide open mouth as the way in. Stone towers, ribbons and iron lanterns.",
"Street of silent doors": "A quiet street of pale plaster houses with closed shutters, a painted mask hanging over every door. Iron lamps, flower boxes and narrow stone steps.",
"Market square": "A market square with wooden stalls that sell nothing but painted masks. A small bonfire burns behind them. Striped awnings, baskets and tall plaster houses.",
"Costume lane": "A narrow lane between tall timbered houses, with washing lines full of bright costumes and feather cloaks high above it. Wooden balconies and hanging lanterns.",
"Painter's studio": ("An attic studio under old roof beams with one big slanted window. White masks dry on easels and shelves, among paint pots, brushes and splashed rags.", "oil lamps hanging from the beams"),
"Masked tavern": ("A dim tavern of dark wood with painted masks on all its walls. A long drinking straw stands in every mug on its tables. Benches, barrels and a brick fireplace.", "candles on the tables, and the fireplace"),
"Little theatre": ("A small round theatre seen from its stage, with a white mask on every empty red velvet chair, all of them looking this way. Golden balconies and heavy curtains.", "a row of lamps along the stage"),
"Masked fountain": "A small square with a fountain of four stone women, each holding a mask in front of her face. Pale houses, stone benches and potted trees.",
"Yard of broken masks": "A walled yard with a heap of broken old wooden masks as high as a house. Split noses, faded paint, feathers and a few wheelbarrows.",
"Graveyard of masks": "A graveyard with a painted mask on a wooden post over every grave, before tall black hedges. Withered wreaths, ribbons and small iron lanterns.",
"Great bonfire square": "A wide town square with a bonfire as high as a house and a ring of giant painted faces on poles. Timbered houses, stacked firewood and long ribbons.",
"Golden mask hall": ("A high town hall of dark wood with an enormous golden mask on its back wall, above a row of tall black chairs. Black pillars and long red banners.", "tall candles, shining on the golden mask"),
}
C = {
"Ball throwing game": ("A wooden wall with a giant painted laughing face, gold coins piled up in its open mouth. A basket of coloured balls stands before it.", "The open mouth of the painted face is empty. The basket of balls still stands there.", 1.6),
"Two masked ladies": ("Two ladies in ball gowns and the same smiling white mask, each holding out a small box. One box is real iron and wood, the other is only a painted wooden block.", "The two masked ladies curtsy. Only the painted wooden block is left in their hands.", None),
"Woman with a stuck mask": ("An elf woman in a simple dress, pulling desperately with both hands at a grinning painted mask that is stuck to her face.", "She holds the mask in one hand and laughs, her face free.", None),
"False flower seller": ("A woman in a smiling mask with a big basket of flowers. The hem of a red robe and a curved dagger show under her white apron.", "She kneels beside her basket, blindfolded and gagged with cloth, her wrists roped together. Her mask lies on the ground.", None),
"Firebird costume": ("A splendid costume of glowing red and gold feathers with a beaked mask, hanging on a wooden stand.", "Only a plain cloth coat and the beaked mask are left on the wooden stand.", 1.1),
"Mask seller": ("A cheerful, round man in a patched colourful coat, holding a tall pole that is hung all over with painted masks.", "He stands there with a happy smile, holding a bare pole.", 1.3),
"Doll with a necklace": ("A wooden doll as big as a person in a blue silk gown and a white mask, a splendid pearl necklace around its neck.", "The doll stands there in its gown and mask, its neck bare.", 1.0),
"Chestnut stove": ("A round iron stove on three legs, glowing inside, with a wide pan of split roasted chestnuts steaming on top.", "The pan on the stove holds only empty shells, and the fire is out.", .9),
"Guards with locked horns": ("Two guards in red robes and huge horned masks, their horns locked together like two stags'. They push in vain, their spears lying on the ground.", "The two sit on the ground nose to nose, their horned masks jammed together, the spears broken beside them.", None),
"Fire breather": ("A bare-chested man in a red half-mask, a torch in one hand, blowing a long stream of fire from his mouth.", "He bows deeply with a proud smile, his torch out and smoking.", None),
"Masked geese": ("Three white geese in little painted masks, their necks stretched out, honking loudly with open beaks and spread wings.", "The three geese sit in a row in silence, their heads tucked under their wings.", .7),
"Cursed mask": ("A red wooden mask with real, sharp teeth, shooting forward from its iron stand on a long neck of black smoke and biting.", "The mask hangs still on its iron stand, with a friendly face and a closed mouth.", 1.3),
"Guard at the mask gate": ("A big guard in a red robe and a grim painted mask, before a high closed wooden gate covered with masks. He shakes his head and points at his own mask.", "The high gate stands wide open, and the masked guard salutes beside it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman with a stuck mask": ('An elf man with long blond hair, in a simple shirt and trousers, pulling desperately with both hands at a grinning painted mask that is stuck to his face.', 'The elf man with long blond hair, in a simple shirt and trousers, holds the grinning painted mask in one hand and laughs, his handsome face free.', None),
 "False flower seller": ('A broad-shouldered man with short brown hair, in a smiling mask, with a big basket of flowers. The hem of a red robe and a curved dagger show under his white apron.', 'The broad-shouldered man in a white apron over a red robe kneels beside his flower basket, blindfolded and gagged with cloth, his wrists roped together. His smiling mask lies on the ground.', None),
}
