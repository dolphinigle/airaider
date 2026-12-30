# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Serpent's track": "A gap between two high grey cliffs, with one smooth, deep groove as wide as a road winding through the sand to the sea. Crushed driftwood and blue-green scales.",
"Ship graveyard": "A shallow bay full of broken wooden ships, leaning against each other with torn sails. Snapped masts, tangled ropes and seaweed.",
"Whale bone beach": "A long beach where the ribs of dead whales stand up like the arches of a church. Huge skulls, old harpoons and gulls' feathers.",
"Bitten lighthouse": "A white lighthouse with its top bitten off, standing on a rock with the broken stones around it. The smashed lamp, a bent railing and foaming waves.",
"Wreckers' huts": "A row of narrow huts on a beach, each one a rowing boat set upright on its end, with a crooked door cut into it. Nets, lanterns and heaps of ship's timber.",
"Upturned ship": "The inside of a big wooden ship lying upside down, its curved ribs like a roof and holes in its sides. Hanging ropes, barrels and a rusty anchor.",
"Shed scale rocks": "Wide steps of grey rock beside the sea, with blue-green serpent scales as big as shields lying all over them. Foam, limpets and small pools.",
"Sea cave mouth": "The mouth of an enormous sea cave, its edges worn smooth, with dark waves rolling in. Splintered masts, hanging weed and wet black rocks.",
"Barnacle tunnel": ("A low round tunnel, its walls thick with barnacles, mussels and dripping seaweed. Red sea flowers, starfish and small pools.", "faintly glowing blue jellyfish in the pools"),
"Tilted captain's cabin": ("The wooden cabin of a wrecked ship, tilted so far that its bed, books and sea charts have all slid into one corner. Brass telescopes and a cracked stern window.", "a crooked hanging oil lamp"),
"Blue sea grotto": ("A wide cave with a lake of glowing blue water, and a whole sunken ship lying clearly on its bottom. Pale rock pillars and hanging stone teeth.", "the glowing blue water"),
"Serpent's bed": ("A deep sea cave with an enormous ring of masts, anchors and wooden figureheads, piled up like a nest. Shed blue-green scales, whale bones and wet rock.", "glowing blue shells on the walls"),
}
C = {
"Sunken chest": ("An old sea chest, crusted shut with barnacles and seaweed, gold coins shining through a crack.", "The lid stands open, and only a red starfish is left in the chest.", .7),
"Giant clam with a box": ("A giant clam as big as a cart, open just a little. A small iron box lies inside where a pearl should be.", "The giant clam is wide open, and there is nothing in it.", 1.0),
"Stranded sailor": ("A catfolk woman in torn, dripping sailor's clothes, sitting on an empty crate and shivering, her arms around herself.", "She sits on the crate in a warm coat of white sailcloth and salutes with a big grin.", None),
"Wrecker with a false lamp": ("A sly orc woman in a captain's coat, sitting under a small upturned boat propped up on an oar. She holds up a bright lamp and a stolen sack of loot lies beside her.", "The boat has clapped down over her like a shell, only her sour face and her roped hands looking out. The lamp is dark.", 1.2),
"Giant serpent tooth": ("A giant curved tooth, clear as ice and glowing sea-blue, stuck in a broken piece of a wooden ship's side.", "The broken piece of the ship has a big hole in it, and the tooth is gone.", 1.2),
"Lobster baskets": ("A stack of round wicker baskets with big blue lobsters looking out between the twigs.", "The wicker baskets stand open and empty.", .9),
"Crab in a golden jug": ("A hermit crab as big as a dog, living in a golden jug set with jewels instead of a shell.", "The crab looks happily out of a little wooden barrel. The golden jug is gone.", .6),
"Rowing boat bed": ("A small rowing boat made up as a soft bed, with pillows, a blanket and a heap of broad green healing leaves.", "The blanket and the pillows in the boat are rumpled, and only a few short green stalks are left.", .7),
"Serpent biting its tail": ("A blue sea serpent lying in a ring. It has bitten into its own tail by mistake and cannot let go, tears in its eyes.", "The blue serpent's jaws are chained tight around its own tail, and it lies there limp with crossed eyes.", 1.1),
"Ghosts with hooked rope": ("Two drowned ghost sailors, pale green, see-through men in rags, standing far apart and swinging a long tarred rope full of iron fish hooks between them.", "The long rope with its hooks lies in a heap on the ground, and both ghosts are gone.", 1.3),
"Serpent in a steel skin": ("A sea serpent rearing up and slipping out of its old green skin. Its new one, already free down to its middle, shines like steel armour.", "The serpent is back in its old green skin up to the neck, tied up like a sack, and looks puzzled.", 1.7),
"Octopus with four swords": ("A big, angry purple octopus on a barrel, slashing wildly with four rusty swords.", "The octopus hugs the barrel with all its arms, and the four swords lie on the ground.", 1.4),
"Sea snail in the gap": ("A giant sea snail with a high striped shell, stuck fast between two tall rocks and plugging the whole gap.", "The gap between the rocks is free. The giant snail sits beside it with both feelers out, munching seaweed.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stranded sailor": ('A big, muscular catfolk man of about thirty-five with a full brown beard and hairy arms, in a dripping, torn white shirt and long trousers, sitting on an empty crate and shivering, his arms around himself.', 'The big, muscular catfolk man of about thirty-five with the full brown beard sits on the empty crate in a warm coat of white sailcloth and salutes with a big grin.', None),
 "Wrecker with a false lamp": ("A sly orc man in a captain's coat, sitting under a small upturned boat propped up on an oar. He holds up a bright lamp and a stolen sack of loot lies beside him.", 'A small upturned boat has clapped down over an orc man like a shell, only his sour face and his roped hands looking out. The lamp beside him is dark.', 1.2),
}
