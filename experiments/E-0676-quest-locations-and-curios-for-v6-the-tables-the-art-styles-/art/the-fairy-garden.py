# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Grass forest": "A lawn that has grown as tall as a forest, dewdrops as big as barrels hanging on its thick green blades. Giant clover and curled dry leaves.",
"Giant daisy meadow": "A meadow of white daisies as tall as trees, their flowers making a bright roof with the sky between them. Thick hairy green stalks and broad leaves.",
"Tulip street": "A street of giant tulips used as houses, red, yellow and pink, with round wooden doors in their thick stalks and lamps glowing in their cups. Leaf awnings and little steps.",
"Strawberry patch": "Rows of red strawberries as big as barrels under broad green leaves, little wooden ladders leaning against them. White strawberry flowers and big baskets.",
"Tea party lawn": "A long tea table with a white cloth and odd chairs, under one giant pink flower. Leaning towers of china cups, teapots of every size and plates of cake.",
"Dandelion hill": "A round open hill with dandelion clocks as high as towers, like white moons on thin stalks. Some of their feathery seeds float in the air.",
"Butterfly stables": "A long open stable woven from giant grass, with wide stalls. Small leather saddles hang on the wall over troughs of golden nectar and bundles of flowers.",
"Seed cellar": ("A round earth cellar with sunflower seeds, beans and hazelnuts as big as barrels, stacked up between thick white roots.", "glowing mushrooms on the walls"),
"Rose garden": "Round flower beds with roses of every colour, each flower as big as a cart, around a tall marble sundial. Low clipped hedges and marble urns.",
"Thorn maze": "A narrow, gloomy path between high walls of old rose stems, woody and as thick as pillars, with thorns as long as swords. A few dark red roses.",
"Fairy queen's court": "A round royal lawn with a golden throne inside a giant white lily. Tall purple foxgloves stand around it like guards, with silver lanterns among them.",
"Heart of the rose maze": "A dark round court walled in by giant thorny stems, with one red rose as big as a castle growing out of its thorns. Fallen petals as large as carpets.",
}
C = {
"Garden gnome": ("A painted clay garden gnome with a pointed red hat, so full that gold coins spill out of the money slot in it.", "The gnome's red hat lies beside him, and he is hollow and empty.", 1.0),
"Caterpillar around a box": ("A fat green caterpillar as long as a rowing boat, curled up tightly around a small wooden box.", "The caterpillar lies there stretched out at full length, and the box is gone.", .7),
"Man in a teacup": ("A tiny man in adventurer's clothes, no bigger than a hand, sitting crossly in a china teacup on a small table.", "He sits on the small table, now as big as anybody else, laughing, the teacup in his hand.", .6),
"Butterfly thief": ("A sly wolfkin woman in a black mask, creeping along with a huge butterfly net. The big jars on her belt are crammed with stolen glowing butterflies.", "She stands with her own net pulled over her down to the elbows, her wrists roped to its handle, sulking.", None),
"Flower of seven colours": ("A single tall flower, its seven big petals glittering like jewels, each in a different colour.", "Only the green stalk with the bare round middle of the flower is left.", 2.0),
"Giant strawberry": ("A giant ripe red strawberry, sitting in a nest of golden straw.", "Only the green leaves of the strawberry lie in the straw.", .75),
"Dormouse in a silver teapot": ("A huge, gleaming silver teapot with golden flowers on a low table, a fat dormouse as big as a dog asleep in its opening.", "The dormouse sleeps on a fat cushion on the low table, and the teapot is gone.", .95),
"Bluebell full of dew": ("A giant bluebell bending down on its stalk, its upturned cup full to the edge with clear, sparkling dew.", "The bluebell hangs there empty, with one last drop at its edge.", 1.3),
"Bumblebee on a thread": ("A bumblebee as big as a pony, straining at the golden thread that ties it to a red toadstool. A fairy guard's torn coat is stuck on its sting.", "The bumblebee stands on top of the toadstool with humming wings, free and eager, the cut thread below it.", 1.2),
"Frightened giant butterfly": ("An orange butterfly as big as a horse, tied to a post with a rope. Its wildly beating wings blow a storm of long thorns before them.", "The butterfly sits quietly beside the post with folded wings, the rope lying on the ground.", 1.7),
"Fairy with a giant hedgehog": ("A cross fairy woman in a huge flowered hat and a silk gown, tapping a hedgehog with her wand. It has already grown as big as a bear.", "She beams with joy, a croquet hammer in her hand. The hedgehog lies at her feet, as small and round as a ball.", None),
"Giant garden rake": ("A giant iron garden rake as long as a boat, lying with its teeth up, its long wooden handle flying up with a mighty swing.", "The rake lies flat and still, its teeth stuck deep in a heap of earth.", 1.5),
"Walking wall of thorns": ("A high hedge of thorny red roses, walking on thick roots like legs, its thorny branches spread wide.", "The hedge stands still on its roots, with a gap in it that is wide enough to walk through.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a teacup": ("A tiny woman with short red hair, in adventurer's clothes, no bigger than a hand, sitting crossly in a china teacup on a small table.", "A woman with short red hair, in adventurer's clothes, sits on a small table, now as big as anybody else, laughing, the teacup in her hand.", 0.6),
 "Butterfly thief": ('A wolfkin man, sly, lean and in his prime, in a black mask and a dark jerkin, creeping along with a huge butterfly net. The big jars on his belt are crammed with stolen glowing butterflies.', 'A wolfkin man in a black mask and a dark jerkin stands with his own butterfly net pulled over him down to the elbows, his wrists roped to its handle, sulking.', None),
}
