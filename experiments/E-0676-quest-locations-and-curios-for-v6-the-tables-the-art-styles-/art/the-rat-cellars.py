# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Fallen house": "The broken walls of a brick house in a ruined town, with an open cellar hatch among weeds and roof beams. A crooked chimney and smashed tiles.",
"Cellar stairs": "The foot of a wide brick stair coming down into a cellar, with broken steps and damp walls. Rusty handrails, an old broom and rat holes.",
"Chewed barrel cellar": ("A long brick cellar with rows of big oak barrels, each with a round hole chewed through its front. Red wine puddles, wood chips and cobwebs.", "an old lantern on a barrel"),
"Cheese cellar": ("A narrow stone cellar with wooden shelves up to the roof, full of round yellow cheeses with bites taken out of them. Crumbs, cheese cloths and a ladder.", "a hanging oil lamp"),
"Laundry cellar": ("A wide low cellar with stone washtubs, a copper kettle and torn sheets hanging on lines from wall to wall. Washboards, baskets and chewed soap.", "the fire under the copper kettle"),
"Oven cellar": ("A cellar of warm red brick with three big bread ovens in its back wall and burst flour sacks beside them. Baking shovels and gnawed loaves.", "the embers in the ovens"),
"Old sewer": ("A round brick tunnel with a channel of green water behind a walkway, and iron pipes in its walls. Rusty grates, wet bricks and driftwood.", "faintly glowing green slime"),
"Wall of rat holes": ("A low brick cellar whose whole back wall is chewed full of round holes, from the size of a fist to the size of a door. Rubble and gnawed bones.", "one candle lamp on the rubble"),
"Chewed archive": ("A cellar of tall wooden shelves where a town's old papers have been chewed into soft white heaps. Leather bindings, ribbons and gnawed scrolls.", "a green-shaded reading lamp"),
"Old town jail": ("A corridor of stone cells, the bottoms of their wooden doors gnawed away and the bars hanging loose. Torn blankets, gnawed stools and tin bowls.", "two smoky wall torches"),
"Fallen bell vault": ("A high round stone vault under a ruined tower, with a giant cracked bronze bell lying tilted in it. Broken beams, thick ropes and rubble.", "light falling from far above, and candles"),
"Rag nest hall": ("A huge brick vault with nests of rags and torn curtains piled up in it as big as houses. Stolen spoons, buttons and gnawed chairs.", "stolen lamps glowing in the nests"),
}
C = {
"Leaking money sack": ("A huge cloth money sack on a wooden handcart, gnawed full of holes, with gold coins running out on all sides.", "The handcart is empty, with a few loose threads on it.", 1.2),
"Nest of rags": ("A big round nest of torn, knotted clothes, the corner of a small iron box sticking out of it.", "The nest of rags is torn open with a big hole, and the box is gone.", .8),
"Rat catcher": ("A catfolk man in a long leather coat, sitting on a crate in pain, one boot caught in a giant iron rat trap.", "He sits on the crate with a wide grin, his foot free and the rat trap open beside him.", None),
"Convict in a cupboard": ("A man in striped prison clothes, a broken chain on his ankle, eating a stolen sausage in an open wooden cupboard. Its door has two round rat holes.", "The cupboard is locked, his sour face looking out of one rat hole and his roped hands out of the other.", 1.3),
"Crystal-covered pillar": ("A broken red brick pillar, covered all over with fine, glittering white needles of crystal, like frost.", "The bricks of the broken pillar are bare and red.", 1.0),
"Caged cheese wheel": ("A big yellow cheese wheel locked in an iron cage, tooth marks on all its bars.", "The iron cage is empty except for a few yellow crumbs.", .8),
"Rat with a bracelet": ("A fat grey rat as big as a dog on a red velvet cushion, wearing a sparkling diamond bracelet around its neck.", "The fat grey rat sits on the cushion with a bare neck and a sulky face.", .7),
"Supper under a glass bell": ("A small wooden table with a huge glass bell over bread, sausages and apples.", "Only crumbs and one apple core are left under the glass bell on the table.", 1.1),
"Six hungry cats": ("Six fierce cats of all colours sitting proudly on a beaten giant rat, licking their lips.", "Only the giant rat lies there, flat and beaten, and the cats are gone.", .9),
"Rats on a sofa": ("A big torn velvet sofa with a swarm of black rats pouring out of it, their teeth bared.", "Only the torn velvet sofa is left, without a single rat.", 1.0),
"Rat at a cage rope": ("An iron cage held shut by one rope, a grey rat gnawing it nearly through. Inside, a red-eyed rat as big as a bull pushes against the door.", "The cage is tied shut with thick new rope, and the giant rat sulks inside it. The grey rat is gone.", 1.6),
"Rat in a saucepan helmet": ("A giant rat on its hind legs with a saucepan on its head, stabbing forward with a long iron roasting fork.", "The giant rat sits there dizzily with the saucepan down over its eyes. The fork lies on the ground.", .8),
"Cracked brick wall": ("A thin brick wall between two pillars, with a big jagged crack through its middle and bright light shining through it.", "There is a hole as big as a door in the wall between the pillars, broken bricks lying beside it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Rat catcher": ('A catfolk woman, slim and beautiful, in a long leather coat, sitting on a crate in pain, one boot caught in a giant iron rat trap.', 'She sits on the crate with a wide grin, her foot free and the rat trap open beside her.', None),
 "Convict in a cupboard": ('A pretty woman with a straight black bob in striped prison clothes, a broken chain on her ankle, eating a stolen sausage in an open wooden cupboard. Its door has two round rat holes. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'The cupboard is locked, her sour face looking out of one rat hole and her roped hands out of the other. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 1.3),
}
