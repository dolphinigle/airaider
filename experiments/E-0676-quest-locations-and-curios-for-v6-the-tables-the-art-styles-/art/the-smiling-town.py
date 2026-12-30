# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Smiling town gate": "A pretty white town gate with a huge painted smiling face above its arch. Flower boxes, little round towers and pink flags.",
"Identical houses": "A spotless street of identical little painted houses in pink, yellow and blue, each with the same white door, the same curtains and the same bench. Round lamp posts and flower pots.",
"Town bakery": ("A warm bakery with a big brick oven shaped like a smiling mouth, long kneading tables and stacked sacks of flour. Bread baskets, rolling pins and trays of buns.", "the fire in the smiling oven"),
"Tulip gardens": "A row of tiny front gardens, each with the same white fence, five red tulips and one clay gnome. Pastel house fronts and lawns as smooth as carpets.",
"Grinning fountain square": "A round square with a giant white marble head as its fountain, grinning and spouting water between its teeth. Pastel houses and flower tubs.",
"Collar shop": ("An elegant little shop with silver collars on velvet stands and a pink counter. Tall mirrors, striped wallpaper and ribboned boxes.", "a small crystal chandelier"),
"Smile practice hall": ("A plain, bright hall with rows of small mirrors on stands, and big paintings of one perfect, toothy smile on its walls. Hard little stools and pink curtains.", "round white lamps overhead"),
"Perfect parlour": ("A neat, spotless parlour with flowered wallpaper and a table laid for guests with cups and cake. Stiff armchairs, lace covers and a cupboard of china.", "a lamp with a flowered shade"),
"Behind the house fronts": "The back of a pretty street, where the houses are only painted boards held up by wooden beams. Poor grey huts, washing lines and broken fences behind them.",
"Bandstand park": "A small park with trees clipped as round as balls, white benches and a golden bandstand. Tidy flower beds and pink paper garlands.",
"Grinning clock tower": "A tall white clock tower, its huge clock face painted as a wide grin. Rows of pastel houses and striped shop awnings around it.",
"Smile machine cellar": ("A huge cellar with a brass machine as big as a castle, sending threads of light up through a forest of pipes. Turning wheels, levers and a big brass grin.", "the threads of light in the pipes"),
}
C = {
"Giant piggy bank": ("A pink china pig as big as a cow with a big painted smile, gold coins sticking out of the slot in its back.", "Only a heap of pink china pieces is left, with the smiling snout on top.", .9),
"Biting letterbox": ("A red letterbox on a post with a mouth full of sharp teeth, clamped around a small locked box.", "The mouth of the red letterbox hangs wide open and empty.", 1.1),
"Man with a false smile": ("A wolfkin man in a flowery apron with worried, pleading eyes. He holds a painted wooden smile on a stick before his mouth.", "He grins with all his real teeth, the wooden smile broken in two at his feet.", None),
"Lucky necklace seller": ("A slick man in a checked coat, standing between the shafts of a wooden handcart full of glowing silver collars. With an oily smile he holds one out like a necklace.", "He stands between the shafts like a donkey, his wrists roped to them and a carrot in his mouth, and rolls his eyes.", None),
"Smiling sunflower": ("A giant sunflower with a smiling face, its seeds glowing like gold.", "The giant sunflower hangs its head and sleeps, without a single seed left in its face.", 2.0),
"Rack of pies": ("A tall wooden rack on wheels full of fresh, steaming pies, a smiling face cut into every crust.", "The tall rack is empty, with a few crumbs on its shelves.", 1.2),
"Statue with golden teeth": ("A marble statue of a fat, proud town mayor, grinning from ear to ear with big teeth of real gold.", "The marble mayor grins from ear to ear, without a single tooth.", 1.5),
"Lemonade stall": ("A small striped stall with a big glass jar of cold lemonade, a bowl of lemons and a row of cups.", "The big glass jar in the striped stall is empty, and the cups lie upside down.", 1.4),
"Cream pie machine": ("A wooden throwing machine with a cream pie as big as a cartwheel in its sling. It is aimed at two stiffly smiling guards in silver collars, who stand right before it.", "The machine's sling is empty. The two guards sit buried in cream, only their smiles sticking out.", 1.2),
"Sweet old lady with cakes": ("A sweet old lady in a rocking chair, holding out a plate of pink cakes. Thick green poison smoke rolls down from them in a long cloud.", "She rocks grumpily with an empty plate on her knees. The pink cakes lie in a waste bucket beside her, without any smoke.", None),
"Smile-pulling machine": ("A brass machine with a grinning metal face and two long jointed arms, their pincers snapping greedily at the air.", "The machine's two long arms hang down limp, its pincers open.", 1.3),
"Neighbour with garden tools": ("A smiling woman with a silver collar, handing out sharp rakes and shears. Two blank-eyed, smiling men in collars already raise theirs like weapons.", "All three kneel happily around a big pot of roses, the rakes and shears lying beside them.", None),
"Smile inspector": ("A big dragonkin man in a guard's uniform and a silver collar before a closed white gate between two posts. He smiles perfectly and points at his teeth.", "The white gate stands wide open between its posts, and he salutes beside it with an empty smile.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man with a false smile": ('A wolfkin woman in a neat blue dress and a flowery apron, with worried, pleading eyes. She holds a painted wooden smile on a stick before her mouth.', 'She grins with all her real teeth, in a neat blue dress and a flowery apron, the wooden smile broken in two at her feet.', None),
 "Lucky necklace seller": ('A slick, pretty woman with black curls, in a checked coat, standing between the shafts of a wooden handcart full of glowing silver collars. With an oily smile she holds one out like a necklace.', 'She stands between the shafts like a donkey, her wrists roped to them and a carrot in her mouth, and rolls her eyes.', None),
}
