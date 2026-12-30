# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of the board": "The place where a flowery meadow suddenly ends, and giant black and white stone squares begin behind it. Poppies, tufts of grass and far-off stone chess pieces.",
"Row of white pawns": "A row of white stone chess pawns, each as high as a house, standing side by side like a street of towers. Fine cracks and polished round heads.",
"Endless chess squares": "A floor of black and white stone squares running to the horizon on all sides, with a few lonely chess pieces like far-off castles. Polished stone and thin mist.",
"Black and white camp": "A soldiers' camp of round tents, half of them black and half white, with a dead straight line between them. Black and white banners, shields and stools.",
"Inside the white tower": ("The round inside of a hollow white castle chess piece, as high as a tower, with rows of kings and horses carved into its marble wall. A winding stair and white benches.", "torches in white marble holders"),
"Stone horse garden": "A park of square clipped hedges, with giant black and white stone horse heads rising behind them. White gravel paths, stone bowls and square flower beds.",
"Stone bishop's chapel": ("A tall narrow chapel inside a black stone bishop, with one slanting slit in its dark wall. Black benches, a white altar and tall candle stands.", "candles and one slanting slit of light"),
"Giant chess clock": "Two clock faces as big as houses, side by side in a dark wooden case like a palace front, with huge brass buttons on top. Carved columns and brass wheels.",
"Broken floating squares": "The broken end of a giant chessboard, where loose black and white stone squares float away one by one into the open sky. Jagged edges, drifting splinters and a tilted pawn.",
"Green velvet box": "The inside of a gigantic wooden box lined with green velvet, in which black and white chess pieces lie like fallen towers. Brass hinges and velvet folds.",
"White king's square": "A white stone chess king as high as a mountain, a wide marble stair leading up to his round foot. Smaller white chess pieces, marble railings and white banners.",
"Black queen's court": "A court between two black castle towers, with a giant chess queen of dark stone above them, red light burning in her crown. Black steps and iron fire bowls.",
}
C = {
"Stone chess player": ("A stone golem behind a small chess table, its chin on its fist, waiting. A big heap of gold coins lies beside the chessboard.", "The stone golem bows its head, its king lying on its side on the board. The gold is gone from the table.", 1.3),
"Pawn with loose head": ("A big white stone chess pawn, its round head sitting crooked, a small box showing in its hollow neck.", "The pawn's round head lies at its foot, and its hollow neck is empty.", 1.3),
"Horse-headed knight": ("A tired woman in shining knight's armour, a big wooden horse's head over her own, standing on a round chess base. She waves for help.", "She stands on the round base with the wooden horse's head under her arm, laughing, her hair a mess.", None),
"Bribed referee": ("An orc woman in a black and white checkered coat with a whistle, sitting on the edge of a hollow chess tower. She counts a double handful of coins.", "She is stuck in the hollow chess tower up to her chest, her hands roped together and her own whistle in her mouth.", 1.9),
"Fallen ivory crown": ("The broken tip of a giant chess king's crown, made of ivory that shines like the moon.", "Only a rough broken stump of the ivory crown is left.", 1.1),
"Cart of board paint": ("A handcart full of pots of black and white paint, with long brushes sticking out.", "The handcart is empty except for black and white splashes.", 1.0),
"Pawn with golden crown": ("A little stone chess pawn with a proud living face, wearing a golden crown that is far too big for it.", "The little stone pawn stands there prouder than ever, with a small paper crown on its head.", .85),
"Checkered cake": ("A big square cake on a stone table, made of black and white chocolate squares like a chessboard, with thick cream between its layers.", "Only an empty plate with black and white crumbs is left on the stone table.", .95),
"Chained white queen": ("A living chess queen of white stone with a crown and a sword, chained to a stone block. Under her foot lies the broken head of a golem guard.", "The white stone queen stands free beside the block with raised sword and crown held high, the broken chain at her feet.", 1.3),
"Fighting stone pawns": ("A black and a white stone chess pawn with angry faces and stone arms, hurling heavy stones at each other across a wide gap.", "The two pawns stand with their backs to each other in silence, their stones on the ground.", 1.1, "figure"),
"Pawn hatching a knight": ("A round black stone chess pawn cracking open like an egg. A much bigger stone knight with a sword climbs out of it.", "The black pawn is held shut by three tight bands, only the tip of a sword sticking out of the crack.", 1.5),
"Strict stone bishop": ("A big living stone bishop with a pointed chess bishop's hat, beating down hard with his heavy staff, a strict frown on his face.", "The stone bishop nods contentedly, his staff standing on the ground beside him.", 1.9),
"Row of black pawns": ("Five black stone chess pawns with grim faces, standing shoulder to shoulder like a wall.", "The middle pawn has stepped out of the row, leaving a wide open gap between the other four.", 1.1, "thing"),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Horse-headed knight": ("A tired, broad-shouldered man in shining knight's armour, a big wooden horse's head over his own, standing on a round chess base. He waves for help.", "A handsome, broad-shouldered man in shining knight's armour stands on a round chess base with a big wooden horse's head under his arm, laughing, his short blond hair a mess.", None),
 "Bribed referee": ('An orc man with a black topknot and a black and white checkered coat, a whistle around his neck, sitting on the edge of a hollow chess tower. He counts a double handful of coins.', 'An orc man with a black topknot and a black and white checkered coat is stuck in a hollow chess tower up to his chest, his hands roped together and his own whistle in his mouth.', 1.9),
}
