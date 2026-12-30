# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road of broken trees": "A wide muddy path through a dark forest, lined with snapped trees and flattened bushes. Big boot prints, a broken cart and bones.",
"Sharpened log wall": "A high wall of sharpened logs with cow skulls on its points and a crooked gap where the gate should be. Hide shields, rags and forest trees beyond.",
"Rows of hide tents": "Crooked tents of patched cowhide in uneven rows between tree stumps, each painted with a red fist. Smoking campfires, bones and axe racks.",
"Loot tent": "A long hide tent with open sides, heaped with stolen ploughs, beds, cartwheels, barrels and a bronze church bell. Rolled carpets, milk cans and crooked poles.",
"Fighting ring": "A square ring of ropes and thick wooden posts, log benches rising around it, broken clubs piled in the corners. Beer kegs, painted fists and a dented gong.",
"Camp kitchen": "Three huge black iron pots over long fires, ribs of beef and strings of onions hanging on a wooden rack. Ladles as long as spears, turnips and chopping blocks.",
"Hide drying yard": "Tall wooden frames standing close together between forest trees, each with a cowhide stretched on it like a sail. Scraping knives, tubs and bundles of cord.",
"Axe-throwing trees": "A narrow, dark forest glade where dozens of axes stick in the thick trunks, around a crudely painted red target. Mossy roots, wood chips and beer mugs.",
"Muddy washing stream": "A brown stream under low willows, with stolen washtubs, washboards and heaps of dirty shirts. A sagging washing line and stepping stones.",
"Orcs' sleeping tent": ("A long, dark tent of black hides, with heaps of dirty furs and pillows stolen from fifty different beds. Clubs, boots and tent poles hung with bones.", "a smoky lantern on a tent pole"),
"Giant wooden orc": "A round forest clearing with a wooden orc as high as the trees, roughly carved and painted red, a bonfire between his feet. War drums, torches and skulls on poles.",
"War chief's tent": ("A huge round tent of patched hides, with a mountain of mattresses as a throne and a farm cart full of hams beside it. Red banners, axes and beer barrels.", "an iron fire basket and hanging lanterns"),
}
C = {
"Orc in love": ("A blushing green orc man at a barrel full of crumpled love letters. He holds out an open purse full of gold and an empty sheet of paper, with a pleading look.", "He hugs the finished letter with a red face. The purse is gone.", None),
"Box on a stump": ("A small iron box chained to a tree stump, three broken axes sticking in the wood around it.", "The chain hangs open from the stump between the broken axes. The box is gone.", .8),
"Beaten orc chief": ("A big, sad green orc man with a black eye and a crushed crown of bones, sitting on a log and reaching out one hand for help.", "He sits up on the log with a wide grin, one arm flexed, the crushed crown thrown on the ground.", None),
"Camp cook": ("A strong green orc woman in a war helmet and stained apron, leaning on a wooden post and plucking a chicken. A sack of stolen hens lies beside her.", "She stands roped to the post from her shoulders to her knees, her wrists bound, a sour face, feathers in her hair.", 1.3),
"Giant boar's head": ("The head of a giant boar on a thick wooden stake, its eyes shut, its long curved tusks glittering like crystal.", "The boar's head is still on its stake, two short stumps where the tusks were.", 1.5),
"Stolen laundry": ("A frame of crossed spears, hung with wet stolen shirts, flowery skirts and a priest's robe.", "The crossed spears stand bare, one torn sock left on a point.", 1.5),
"Harp full of sausages": ("A golden harp standing in the mud, sausages and hams hanging from its strings.", "The harp is gone. The sausages and hams lie in a neat heap.", 1.4),
"Stew in a helmet": ("A giant's iron helmet hanging upside down on a wooden tripod over a small fire, full of thick bubbling stew.", "The helmet hangs on its tripod, scraped clean, over cold ashes.", 1.4),
"War banner": ("A ragged red banner with a tusked white skull on it. The skull's eyes shine a red light down on a rack of orc axes, which glow red.", "A big pink pig with a silly smile is painted over the whole skull on the banner. The axes under it are dull and rusty.", 2.0),
"Goblin juggling bombs": ("A grinning green goblin man beside a bucket of water, juggling round black bombs with burning fuses. One explodes at his feet with a bright flash.", "He takes a bow with empty hands. The last bombs lie wet in the bucket.", 1.1),
"Barrel of orc axes": ("A shouting green orc man on a crate, handing huge axes out of a barrel to two grinning orc men in war paint.", "He sits alone on the lid of the barrel, his mouth shut, his hands in his lap. All the axes are back inside.", 1.6),
"Overstretched hide": ("A wet cowhide laced far too tightly into a frame of bent wooden poles, its torn laces lashing out like whips.", "The hide hangs loosely in its frame like a blanket, the poles straight again.", 1.7),
"Gatekeeper with a shield": ("A big green orc woman sitting in front of a closed log gate, holding out a dented iron shield with a challenging grin.", "The log gate stands open. She looks with wide eyes through a big hole in her shield.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Beaten orc chief": ('A tall, strong, sad green orc woman in a hide top and skirt, with a black eye and a crushed crown of bones, sitting on a log and reaching out one hand for help.', 'A tall, strong green orc woman in a hide top and skirt sits up on a log with a wide grin, one arm flexed, a crushed crown of bones thrown on the ground.', None),
 "Camp cook": ('A strong green orc man in a war helmet, shirt, trousers and stained apron, leaning on a wooden post and plucking a chicken. A sack of stolen hens lies beside him.', 'A strong green orc man in a shirt, trousers and stained apron stands roped to a wooden post from his shoulders to his knees, his wrists bound, a sour face, feathers in his hair.', 1.3),
}
