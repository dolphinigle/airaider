# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Drowned city gate": "A great old stone gate standing in thick green slime up to half its height, yellow jelly dripping from its arch. Broken towers and stone lions half sunk.",
"Jelly-capped columns": "Two long rows of broken stone columns leading away through green slime, each with a cap of bright blue jelly. Fallen blocks and slow bubbles.",
"Flooded temple hall": "A long stone temple hall under a broken roof, its pillars mirrored in the green slime that covers its floor. Cracked statues, hanging vines and drips of jelly.",
"Jelly bell tower": "The top of a stone church tower looking out of green slime, its bronze bell hanging inside a ball of yellow jelly. Roof tips, a weathercock and broken beams.",
"Dripping aqueduct": "A high row of old stone arches crossing green slime, a dripping curtain of jelly in another colour under each one. Cracked pillars and a half-sunk rowing boat.",
"Sunken theatre": "A half circle of old stone seats going down into a round pool of purple jelly, with a broken stage wall behind. Stone masks, columns and weeds.",
"Blue fish baths": ("An old bath hall with blue fish on its walls in tiny coloured stones, and a pool full of orange jelly. Marble benches, bronze taps and arches.", "oil lamps around the pool"),
"Camp on the roof": "A flat stone temple roof above green slime, with treasure hunters' tents, ropes and small boats tied to its edge. Shovels, crates and a cold fire pit.",
"Green window corridor": ("A long marble corridor with tall windows, green jelly pressing against them from outside. Cracked panes, trickles of slime and marble busts between the windows.", "green light through the tall windows"),
"Sunken stone god": "A giant bearded stone god lying on his back in green slime, only his face, his hands and his knees looking out. Broken temple roofs and drips of jelly.",
"Temple of dripping arches": "A high round stone temple of arches upon arches, each hung with shining jelly in another colour. Marble pillars, a broken dome and carved garlands.",
"Swallowed temple": "A wide square of broken stone towers around a giant dome of clear green jelly, a whole white temple inside it. Fallen columns and jelly dripping from every arch.",
}
C = {
"Golden sun mosaic": ("A broken piece of temple wall as high as a person, with a great shining sun of thick gold pieces on it.", "The sun on the piece of wall is bare grey mortar, without any gold.", 1.0),
"Shrine with stone block": ("A small stone shrine, a shining treasure box behind its iron bars. Before it lie a heavy stone block and a raised square stone plate.", "The block stands on the pressed-down plate. The bars are gone, and the little shrine is empty.", 1.2),
"Archer in two buckets": ("A catfolk woman with a bow on her back, wobbling with each foot in a wooden bucket, her arms waving for help.", "She stands beside the two empty buckets in high new boots, beaming, a travel bag in her hand.", None),
"Temple looter": ("A sly elf man hammering together a big diving barrel with a round glass window, stolen silver temple cups and plates at his feet.", "He is stuck in his own barrel, only his sour face and his roped hands looking out at the top.", None),
"Rainbow jelly dripstone": ("A pointed pillar of hard, shining jelly, taller than a person, dripped together in red, yellow, green and blue layers.", "Only a low, flat stump of jelly with coloured rings is left.", 1.4),
"Cart of jelly cubes": ("A wooden handcart stacked with neat clear cubes of sweet green jelly.", "The wooden handcart is empty except for one squashed green cube.", 1.1),
"Jelly drinking wine": ("A clear green jelly with a merry face, as high as a person's chest, holding up a golden goblet set with rubies. Red wine floats in its belly.", "The green jelly drinks happily from a clay mug.", .8),
"Healing snake": ("A white temple snake wound around a marble bowl of clear, softly glowing water on a short pillar.", "The marble bowl is empty, and the white snake sleeps contentedly around its foot.", 1.2),
"Frosty winter god": ("A white marble statue of the god of winter with a long icy beard, freezing mist streaming from his hands. A slime at his feet is turning to ice.", "The white marble god stands there without mist, the slime a cracked block of ice at his feet.", 1.8),
"Arch held by jelly": ("An old stone arch held together only by sagging yellow jelly, its loose blocks crashing down one after another.", "Thick iron clamps hold all the blocks together, and the stone arch stands firm.", 2.1),
"Jelly double": ("A soldier made of clear blue jelly, helmet and sword too, splitting in two, a second one already climbing out of its back.", "The jelly soldier has melted into a round blue lump with a dizzy face.", None),
"Statue with jelly arms": ("A marble hero on a low base with two huge red jelly arms, slamming their fists down with a splash.", "The marble hero stands there without arms, bits of red jelly around his feet.", 1.6),
"Giant jelly cube": ("A clear green cube of jelly, twice as high as a person, squeezed tightly between two stone columns, an old helmet floating in it.", "The jelly lies in pieces at the foot of both columns, a clear path between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Archer in two buckets": ("A lean, handsome catfolk man in a green archer's tunic and trousers, a bow on his back, wobbling with each foot in a wooden bucket, his arms waving for help.", "A lean, handsome catfolk man in a green archer's tunic stands beside two empty wooden buckets in high new boots, beaming, a travel bag in his hand.", None),
 "Temple looter": ('A sly elf woman with a short black bob, in a shirt and leather trousers, hammering together a big diving barrel with a round glass window, stolen silver temple cups and plates at her feet.', 'An elf woman with a short black bob is stuck in a big barrel with a round glass window, only her sour face and her roped hands looking out at the top.', None),
}
