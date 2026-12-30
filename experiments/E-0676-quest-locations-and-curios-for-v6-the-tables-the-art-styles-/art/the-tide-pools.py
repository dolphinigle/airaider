# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Fishing boat cove": "A pebble cove with bright wooden fishing boats pulled up in a row under low green cliffs. Nets on poles, lobster baskets and small pools of coloured jelly.",
"Bright jelly pools": "A wide shelf of dark rock at low tide, with hundreds of round pools full of jelly in bright colours. Barnacles, seaweed and a strip of sea.",
"Mussel rocks": "Huge black boulders covered all over with blue mussels, orange jelly shining in the cracks between them. Barnacles and long wet seaweed.",
"Blowing rocks": "A rocky terrace full of holes by the sea, tall jets of sea spray and pink foam shooting out of them. Wet boulders, driftwood and flakes of foam.",
"Long-haired rocks": "A row of tall round rocks on a beach, long green and red seaweed growing on their tops and hanging down like hair. Shells and puddles of jelly.",
"Boat full of jelly": "A big wooden fishing boat stuck high between two rocks, yellow jelly bulging out of every hatch and window. Torn nets, a bent mast and yellow drips.",
"Shell hills": "White hills made of millions of sea shells, the masts of old boats sticking out of them. Giant snail shells, frayed ropes and tufts of beach grass.",
"Cave of glowing pools": ("A low sea cave of smooth dark rock, full of small glowing pools of jelly, their green and violet light dancing on the roof. Shells and coral.", "the glowing pools"),
"Bathing huts": "A row of small striped wooden bathing huts on wheels, standing under pale sand dunes. Towels on lines, little steps, buckets and beach grass.",
"Oyster farm": "Long rows of flat oyster baskets on wooden legs, narrow plank walks between them and shallow green water below. Mooring posts, rakes and a flat boat.",
"Giant round pool": "An enormous round pool between tall black stone columns, its jelly shining in rings of blue, green and gold. Wet steps of rock and red starfish.",
"Ship in the jelly": "A hill of clear blue jelly on the bare sea bed, a whole wooden sailing ship stuck inside it. Coral, rusty anchors and shallow puddles.",
}
C = {
"Seal on money sack": ("A fat grey seal lying on a burst sack of shining gold coins as if it were a cushion.", "The seal lies on its back with a happy face, the flat, empty sack beneath it.", .7),
"Slime in diving helmet": ("An old brass diving helmet standing on a small locked box, a yellow slime stuck inside and looking unhappily out of its round window.", "The yellow slime sits happily beside the empty helmet, and the box is gone.", .8),
"Stung pearl diver": ("A dragonkin man in short trousers, sitting on a rock in pain, red jellyfish stings all over his arm and leg.", "He sits there with a grin and a thumb up, clean white bandages around his arm and leg.", None),
"Slime poacher": ("A sunburnt man in a straw hat with a big fishing net, kneeling greedily over a bucket with three sad little slimes in it.", "He kneels there wrapped tightly in his own net, his hands bound and his face sour, the bucket empty.", .8),
"Boulder of blue amber": ("A boulder of clear blue amber, tiny shells and starfish shining inside it.", "Only the rough grey foot of the boulder is left, with a few blue splinters on it.", .9),
"Sledge of oysters": ("A wooden sledge with four big baskets full of fresh oysters on it.", "The four baskets on the sledge are empty, one open shell lying beside them.", .8),
"Giant clam with pearl": ("A giant clam standing wide open, a small blue slime inside it, hugging a shining pearl as big as itself.", "The small blue slime sits in the open clam and giggles, and the pearl is gone.", .9),
"Canvas beach chairs": ("Three folding chairs of striped canvas under a big straw sunshade, with a jug of lemon water on a little table.", "The jug is empty, and one of the striped chairs has fallen over.", 1.5),
"Sponge drinking a slime": ("A huge blue slime struggling helplessly, half of it already soaked up by a giant yellow sea sponge.", "The giant sponge is thick, round and dark blue, and the slime is gone.", 1.2),
"Slime full of urchins": ("A big green slime with black sea urchins in its jelly, their long spines shooting out of it like arrows.", "The green slime sits there clear and calm, the black urchins in a heap beside it.", 1.0),
"Drumming crab": ("A giant red crab beating an empty barrel with its claws like a drum. Small coloured slimes come creeping up to it.", "The crab sits behind its barrel with thick rags around both claws, and the slimes are gone.", 1.1),
"Boxing shrimp": ("A bright green and red shrimp as big as a person, punching out with two hard, round fists.", "The shrimp looks in surprise at the two big yellow sponges on its fists.", 1.0),
"Stranded jellyfish": ("A giant violet jellyfish, higher than a person, stranded and wedged between two wet rocks, its long tentacles spread out.", "The two wet rocks stand alone, with a free way between them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stung pearl diver": ('A dragonkin woman in a short top and short trousers, sitting on a rock in pain, red jellyfish stings all over her arm and leg.', 'A dragonkin woman in a short top and short trousers sits on a rock with a grin and a thumb up, clean white bandages around her arm and leg.', None),
 "Slime poacher": ('A sunburnt woman with short blonde hair, in a straw hat, shirt and rolled-up trousers, with a big fishing net, kneeling greedily over a bucket with three sad little slimes in it. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'A sunburnt woman with short blonde hair, in a straw hat, shirt and rolled-up trousers, kneels wrapped tightly in her own big fishing net, her hands bound and her face sour, an empty bucket beside her. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 0.8),
}
