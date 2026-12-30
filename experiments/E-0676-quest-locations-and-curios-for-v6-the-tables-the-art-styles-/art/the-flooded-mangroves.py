# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of the mangroves": "The edge of a warm green swamp, where the first mangrove trees stand in shallow water on roots as high as a person. Driftwood, green reeds and a half-sunk dugout boat.",
"Crooked plank paths": "A crooked path of wooden planks on posts, winding away between mangrove trees over brown water. Lamps made of shells, rope railings and hanging moss.",
"Huts on the roots": "Round palm-leaf huts sitting high up on the roots of huge mangroves, joined by ladders and rope walkways. Fish drying on lines, shell curtains and small boats tied below.",
"Arched root tunnel": "A low tunnel of mangrove roots closing overhead like the ribs of a basket, with green light falling between them. Puddles, little crabs and small ferns.",
"Crab basket yard": "A yard at the edge of a mangrove swamp, with wicker crab baskets stacked as high as houses and rows of wicker pens in the shallows. Coils of rope and bamboo poles.",
"Palm weavers' platform": "A wide platform of bamboo under a high palm-leaf roof, hung with half-woven mats, sails and baskets. Bundles of dry leaves, low stools and wooden looms.",
"Low-tide mud flat": "A wide, open flat of shining grey mud with thousands of thin little roots sticking up like spikes, and the sea far away. Stranded boats and lone mangroves.",
"Dark lily creek": "A narrow creek of still black water under mangrove trees so thick that it is always dusk, with big white lilies along it. Hanging vines and arching roots.",
"Vegetable rafts": "A calm green pool full of long rafts that carry earth, with pumpkins, beans and red peppers growing on them in rows. Bean poles, watering cans and a straw-roofed shed.",
"Oyster shell bank": "A high white bank built up from millions of empty oyster shells, with mangrove roots crusted with living oysters behind it. Wicker baskets, rakes and a wooden sorting table.",
"Chief's root hall": ("A huge round hall woven out of living mangrove roots, with a throne made from the shell of a giant crab. Woven curtains, drums and crossed fishing spears.", "hanging lamps made of shells"),
"Giant old mangrove": "One gigantic mangrove standing over the water on roots like a spider's legs, with a whole village of lit huts in its crown. Rope bridges, long ladders and hanging moss.",
}
C = {
"Crocodile with gold teeth": ("A fat old crocodile in a collar of shells, grinning broadly with a mouth full of gold teeth.", "The fat old crocodile grins just as broadly with bare pink gums, without a single gold tooth.", .7),
"Basket without a lid": ("A round basket of woven palm leaves, as high as a person's chest, closed all around, a small box showing through its gaps.", "The round basket has a big hole in its side, and nothing in it.", .8),
"Orc in a crab trap": ("A big orc man squeezed into a giant wicker crab trap, his knees at his ears, a sausage in his hand.", "He stands laughing beside the open wicker trap, bits of wicker in his hair and the sausage in his mouth.", 1.0),
"Thief on stilts": ("An elf man in dark clothes and a mask, standing on two high wooden stilts, a sack of silver spoons over his shoulder.", "He sits on the ground, muddy and sour, his wrists roped together and his ankles tied to his own two stilts.", 1.9),
"Bush of golden beetles": ("A round leafy bush as high as a person's chest, covered all over with big beetles whose wings are shining pure gold.", "The leafy bush is plain and green, without a single beetle on it.", .8),
"Mango boat": ("A narrow little wooden boat on two logs, heaped with mangoes, pineapples and green bananas.", "The little boat is empty except for a few leaves and one banana peel.", .8),
"Fish idol on a pole": ("A fat wooden fish god on top of a high carved pole, a big golden fish hook in its mouth.", "The wooden fish sits on its high pole with its mouth open. The golden hook is gone.", 2.2),
"Herb woman": ("A friendly grey-haired woman with strong arms, sitting between baskets of fresh green leaves and crushing herbs in a stone bowl. Clean bandages lie ready beside her.", "She sits between her empty baskets and waves with green hands.", None),
"Heron with a merman": ("A white heron twice as high as a person, tied by one leg to a post. A kicking merfolk man in a guard's helmet hangs from its beak by his belt.", "The heron stands free with spread wings, one foot on the flattened guard, his helmet in its beak.", 2.1),
"Burning milk tree": ("A crooked grey tree with deep cuts in its bark, hissing white acid milk spurting out of them in long jets and smoking where it lands.", "All the cuts in the crooked tree are wrapped tightly in cloth bandages.", 2.0),
"Merwoman with an electric eel": ("A merfolk woman in an apron, winding a long electric eel around the spear of a merfolk man in guard's armour. The spear's tip already crackles with thick blue lightning.", "The eel lies curled up in a bucket of fish, the woman beside it, and the guard holds a plain wooden spear.", None),
"Quicksand sign": ("A crooked wooden warning sign with a sinking man on it, beside a wide patch of bubbling brown mud. Muddy hands reach up out of the mud, grabbing.", "A row of firm planks lies across the brown mud beside the crooked sign. The hands are gone.", 1.3),
"Folded root gate": ("Two short mangrove trees whose thick roots have grown into each other like folded fingers, closing the way between them.", "The thick roots of the two trees are spread wide open like two hands, with a clear way between them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Orc in a crab trap": ('A big, strong orc woman with a dark ponytail, in a leather top and trousers, squeezed into a giant wicker crab trap, her knees at her ears, a sausage in her hand.', 'She stands laughing beside the open wicker trap, bits of wicker in her dark ponytail and the half-eaten sausage held up in her hand.', 1.0),
 "Thief on stilts": ('An elf woman with short silver-blonde hair, in dark clothes and a mask, standing on two high wooden stilts, a sack of silver spoons over her shoulder.', 'She sits on the ground in her dark clothes, muddy and sour, her wrists roped together and her ankles tied to her own two stilts.', 1.9),
}
