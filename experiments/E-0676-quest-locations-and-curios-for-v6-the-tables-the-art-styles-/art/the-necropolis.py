# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Gate of the dead city": "A high grey stone city gate between two hooded stone giants, the pointed roofs of tombs rising in rows behind it. Iron gate wings, carved skulls and stone urns.",
"Street of tombs": "A straight street of grey stone tombs like town houses, each with its own steps, door and pointed roof. Iron railings, unlit lanterns and little stone balconies.",
"Veiled lady square": "A small town square between tombs, with a dry round fountain. A stone woman under a long veil stands in the middle of it. Stone benches, dead leaves and bare rose bushes.",
"Lane of stone drawers": "A narrow lane below a high wall of small square stone graves, one above the other like the drawers of a cupboard. Bronze rings, dry flowers and a tall ladder on wheels.",
"Black cypress avenue": "A broad avenue of tall black cypress trees, a stone urn on a pillar between every two of them. Low hedges, stone benches and grey tomb roofs.",
"Yard of angels": "A stonecutter's yard crowded with grey stone angels of every size, some still without a face, some without wings. Rough blocks, a wooden crane and stone chips.",
"Marble parlour": ("The inside of a rich man's tomb, made like a living room, with sofas, a fireplace and a piano all cut from white marble. Marble curtains, cushions and potted palms.", "candles on the marble fireplace"),
"Tower of urns": ("The inside of a round stone tower, its wall full of little niches up to the roof, an urn in every one. A narrow winding stair and iron railings.", "small oil lamps between the urns"),
"Fallen quarter": "A street of collapsed grey tombs overgrown with black ivy, old wooden coffins sliding out of their broken walls. Cracked columns, tilted roofs and heaps of stone.",
"Terraces of the rich": "A steep hillside of grey stone tombs like little temples, terrace above terrace, with stone stairs between them. Columns, bronze doors and stone lions.",
"Black needle square": "A huge round square with a needle of polished black stone as high as a tower. Streams of green light run from it to every tomb around the square.",
"Palace of the first king": "A grey stone tomb as big as a palace, with a hundred columns and giant bronze doors standing open. Broad steps, stone kings on their thrones and bronze fire bowls.",
}
C = {
"Overfull burial urn": ("A huge stone urn on a square base, so full of gold coins that its lid sits crooked on top.", "The stone urn stands open and empty, its lid leaning against the base.", 1.5),
"Little cat tomb": ("A stone tomb no higher than a waist, with a sleeping stone cat on its roof. A small wooden box shows behind its tiny barred door.", "The tiny barred door stands open, with nothing behind it. The stone cat sleeps on.", .6),
"Loyal grave guard": ("A strong wolfkin man in an old, worn cloak, sitting faithfully before a tall gravestone, tired and sad, his shield on his knees.", "He stands beside the gravestone with his shield on his back, smiling and ready to go.", 1.2),
"Necromancer's helper": ("A big orc woman in a patched black robe, sitting on a crate of bones and screwing an arm onto a skeleton, a sandwich between her teeth.", "She sits on the crate in iron shackles, hand and foot, sour, with crumbs on her chin. The skeleton lies in pieces beside her.", None),
"Angel with moonstone wings": ("A grey stone angel on a low base, its two great wings made of milky white moonstone, glowing softly.", "The grey stone angel stands on its base without wings, two square holes in its back.", 1.9),
"Black hearse": ("A black funeral carriage without horses, hung all over with thick velvet curtains, silver tassels and silk ribbons.", "Only the plain black frame of the carriage is left on its four wheels.", 1.7),
"Princess in a glass coffin": ("A skeleton princess in a ball gown and a small crown, asleep in a glass coffin on a stand, a golden rose in her hands.", "The glass lid stands open. The skeleton princess sleeps on, her hands empty.", 1.1),
"Grave full of herbs": ("An old raised stone grave overgrown with thick green sage, thyme and white healing flowers.", "Only bare earth and short cut stems are left on the stone grave.", .8),
"Skeletons like skittles": ("Three skeleton guards asleep on their feet, standing close together like skittles. A big round stone ball lies before them.", "The three skeletons lie in one heap of loose bones, the stone ball on top.", None),
"Crowned lich": ("A crowned skeleton sorcerer in a torn purple robe, hurling violet fire from one hand. In the other he holds a staff with a glowing ghostly face in its glass ball.", "Only a quiet heap of bones is left, with the robe and the crown on it. The glass ball of the staff is dark.", None),
"Necromancer with a book": ("A pale man in a black robe, reading aloud from a thick old book. Green light and bony fingers rise out of the earth around his feet.", "He stands there pouting, the thick book shut under his arm. The earth around his feet is dark and still.", None),
"Widow with an umbrella": ("A furious skeleton widow in a black dress and veil, swinging her closed black umbrella over her head to strike.", "The skeleton widow sits on a small stone, the umbrella beside her, and dabs her eye holes with a handkerchief.", None),
"Skeleton gatekeeper": ("A skeleton gatekeeper in an old blue uniform before a closed iron gate full of skulls, shaking its head, one hand raised to stop.", "The iron gate stands wide open, and the skeleton gatekeeper waves everyone through with a bow.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Loyal grave guard": ('A wolfkin woman, strong and fit, in an old, worn cloak over a leather breastplate and skirt, sitting faithfully before a tall gravestone, tired and sad, her shield on her knees. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'A wolfkin woman in an old, worn cloak over a leather breastplate and skirt stands beside the gravestone with her shield on her back, smiling and ready to go. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 1.2),
 "Necromancer's helper": ('A big, muscular orc man with a short black topknot, in a patched black robe, sitting on a crate of bones and screwing an arm onto a skeleton, a sandwich between his teeth.', 'A big, muscular orc man in a patched black robe sits on the crate in iron shackles, hand and foot, sour, with crumbs on his chin. The skeleton lies in pieces beside him.', None),
}
