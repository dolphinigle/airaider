# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Explorers' camp": "A neat camp of white canvas tents at the foot of huge, tilted black stones. Folding tables, brass lamps, shovels and wooden crates.",
"Tilted black gate": "A gateway of three gigantic black stones, leaning so far to one side that it should have fallen long ago. Smaller black blocks and tufts of dry grass.",
"Street of leaning towers": "A wide, dead street between high towers of smooth black stone without doors or windows, each leaning in a different direction. Dead thorn bushes and drifts of grey dust.",
"Octopus statues": "An avenue of black stone statues as high as houses, all of them figures in long robes with the heads of octopuses. Cracked pedestals and broken stone tentacles.",
"Giant stairs": "The foot of a gigantic black stone stair whose every step is twice as high as a person, climbing up and out of sight. Worn edges, deep cracks and fallen boulders.",
"Sunken black bath": "A round, empty bathing hall of black stone with half its dome fallen in. Rings of steps go down into a dry basin, and its drains are shaped like open mouths.",
"Hall of leaning pillars": ("A dim hall of grey stone where all the thick pillars lean the same way. A great heap of broken clay jars has slid into one corner.", "a few forgotten explorers' lamps"),
"Rune hall": ("A long, narrow hall of polished black stone, its walls covered from bottom to top with rows of glowing green signs. Low stone benches and tall, thin arches.", "the green glow of the walls"),
"Hall of round doors": ("A high hall of worn grey stone with round stone doors all over its walls, some as small as a plate and some as big as a house. Stone hinges and heavy stone rings.", "pale fires in stone bowls"),
"Edge of the crack": "The broken end of black ruins at a bottomless crack, with giant stone chains stretched across it into the dark. Snapped pillars and half a bridge.",
"Giant's throne": "A black stone throne as high as a tower, with six armrests, at the end of a hall without a roof. Giant stone bowls and high, bare black walls.",
"Temple of the deep hole": ("A round black temple with no altar but a huge, deep hole, thin mist rising out of it. A ring of black pillars and carved stone tentacles.", "green light from the deep hole"),
}
C = {
"Pillar with golden rings": ("A broken pillar of black stone with five thick golden rings around it.", "The black pillar is bare, with five pale stripes where the golden rings were.", 1.0),
"Tower of blocks": ("A crooked tower of loose black stone blocks. A small locked wooden box is stuck tightly among them.", "The crooked tower still stands, with a square hole in its middle where the box was.", 2.0),
"Woman afraid to sleep": ("A frightened, worn-out dragonkin woman in dusty explorer's clothes, sitting on her pack with dark rings under her eyes. She props both eyes open with two matches.", "She stands beside her pack, stretching both arms and laughing with bright eyes. The two matches lie on the ground.", None),
"Priest with a big hood": ("A man in a black robe with a very big hood, kneeling on a purple cushion. He raises his arms in prayer with a mad smile, and green mist creeps around his knees.", "He kneels on the cushion with drooping shoulders, the hood tied shut over his whole face and his wrists roped together.", None),
"Octopus dripping oil": ("A black stone octopus with raised arms, thick oil in all the colours of the rainbow dripping from every one of them.", "The black stone octopus is dry and dull, without one drop of oil.", 1.0),
"Pallet of camp gear": ("A wooden pallet stacked high with folded canvas chairs, thick blankets and shining brass lamps.", "The wooden pallet is empty except for one canvas chair with a broken leg.", 1.1),
"Cursed idol": ("A golden idol with a beard of tentacles on a block of black stone, green smoke creeping around it.", "The block of black stone is bare, and the smoke is gone.", 1.3),
"White candle shrine": ("A little shrine of white-painted wood with a pointed roof, full of burning candles and fresh flowers.", "The little white shrine is dark. Its candles have burnt down to stumps, and the flowers hang their heads.", 1.4),
"Pillar over a horror": ("A tall black stone pillar, leaning far over and held up only by one small stone. Right under it sleeps a horror, a dark lump all eyes and feelers.", "The black pillar lies flat on the ground, and only a few limp feelers stick out from under it.", 2.0),
"Giant cave crickets": ("A fallen stone head and a swarm of blind white crickets as big as cats. They leap from it in wild jumps and kick out with their long legs.", "The fallen stone head lies there bare, without a single cricket.", 1.3),
"Bewitched explorer": ("A woman in explorer's clothes with glowing green eyes, reading aloud from a stone tablet in her hands. Monstrous dark feelers already creep out of the stone.", "She stands rubbing her brown eyes in surprise. The stone tablet lies on the ground without a feeler.", None),
"Swinging stone block": ("A huge black stone block on thick ropes between two high wooden posts, swinging like a hammer.", "The black block rests on two strong beams between the posts, and its ropes hang slack.", 2.3),
"Magic seal": ("A round stone door between two thick stone posts, a big star of glowing green light floating before it and holding it shut.", "The round stone door stands wide open between its posts, and the green star is gone.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman afraid to sleep": ("A frightened, worn-out dragonkin man, lean and fit, in dusty explorer's clothes, sitting on his pack with dark rings under his eyes. He props both eyes open with two matches. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth, broad shoulders.", 'He stands beside his pack, stretching both arms and laughing with bright eyes. The two matches lie on the ground. He is plainly a man of about forty: a long face with a square jaw and stubble, narrow eyes and lines beside the mouth.', None),
 "Priest with a big hood": ('A beautiful woman with pale blonde curls, in a black robe with a very big hood, kneeling on a purple cushion. She raises her arms in prayer with a mad smile, and green mist creeps around her knees.', 'She kneels on the cushion with drooping shoulders, the hood tied shut over her whole face and her wrists roped together.', None),
}
