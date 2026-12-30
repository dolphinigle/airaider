# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Sun steps": "A round white marble temple with a golden dome, at the top of a broad half-round stair. Slender columns, golden fire bowls and cypress trees.",
"Porch of sandals": "A shady stone porch with wooden shelves up to its roof, full of sandals of every size. Low benches, woven mats and white columns.",
"Hall of pillars": ("A wide hall like a forest of white marble pillars, slanting sunlight falling between them. Golden sun discs, low stone benches and incense bowls.", "slanting sunlight between the pillars"),
"Golden washing court": "A small open sandstone court with a long shallow pool of golden tiles. Stone stools, brass jugs and folded white towels.",
"Striped corridor": ("A high curving corridor of light sandstone, narrow slits in its wall cutting the sunlight into stripes. Carved sun rays and tall clay vases.", "stripes of sunlight from the slits"),
"Brass lamp room": ("A low clay-walled room with hundreds of brass lamps on hooks and shelves, so brightly polished that everything gleams. Oil jars, polishing cloths and a wooden workbench.", "the flames of the brass lamps"),
"Sunbathing roof": "A flat white plaster roof beside a great golden dome, with rows of marble couches. Folded towels, oil jugs and big fans of palm leaves.",
"Dark punishment room": ("A bare room of rough black stone without windows, one thin ray of light falling through a crack in its roof. Iron rings, a hard stone bench and an empty bowl.", "the thin ray from the crack"),
"Cellar of sunlight jars": ("A vaulted brick cellar with shelves of glass jars full of glowing sunlight. Wooden ladders, funnels and crates of empty jars.", "the glowing sunlight jars"),
"Mirror flower court": "A walled garden planted with tall golden poles, each with a round mirror like a flower, all turned towards a golden dome. Golden leaves on the poles and low clay walls.",
"Golden sun wall": ("A high bright hall of white marble whose whole back wall is one golden sun with a calm, stern face. Golden rays, tall pillars and bowls of fire.", "the gleam of the golden sun"),
"Hall of the one beam": ("A gigantic round marble hall under a dome, dark but for one thick beam of sunlight falling through the hole in its top. Deep niches, columns and stone sun priests.", "the one beam of sunlight"),
}
C = {
"Holy water machine": ("A big bronze urn with a lion's head for a tap and a tin cup under it, so full that gold coins stick out of its slot.", "The belly of the bronze urn hangs open, and it is empty.", 1.5),
"Marble judge with scales": ("A blindfolded marble woman holding out golden scales, a small iron-bound treasure box in one pan and a stone in the other.", "The marble woman still holds out her golden scales, a plain stone in each pan. The box is gone.", 1.8),
"Warrior with blank eyes": ("A strong woman in a mercenary's worn armour, one eye blank and glowing. She pulls at the halo on her head and reaches out for help.", "Her eyes are clear and brown again, and she grins, the broken halo at her feet.", None),
"Fake priest with sausage": ("A big orc in a white priest's robe far too small for him, stolen golden candlesticks under his arm, roasting a sausage over a stand of holy candles.", "He sits with his hands tied behind him to the candle stand, the sausage lying just out of his reach.", None),
"Basin of thick sunlight": ("A marble basin full of glowing sunlight as thick as honey, a slow golden drop hanging from its edge.", "The marble basin is empty and dull, with no light left in it.", 1.0),
"Cloth with a golden sun": ("A wooden sewing frame as high as a person, with a white silk cloth and a half-finished sun of golden thread on it.", "The wooden sewing frame is empty, with only a few golden threads hanging from it.", 1.0),
"Red-hot holy grail": ("A golden cup set with big jewels on a small marble altar, red-hot and shining like a little sun.", "The small marble altar is bare, with a dark round mark where the cup stood.", 1.3),
"Beam of holy light": ("A round stone step with a column of warm golden light standing on it, twice as high as a person, little sparks floating in it.", "The round stone step is bare, and the light is gone.", 2.0),
"Angel in the bath": ("An angel guard with white wings and a halo in a golden bathtub, his eyes full of soap. His sword, shield and golden armour hang unwatched on a stand.", "He sits in the bathtub with crossed arms and an angry face beside a small heap of broken golden armour.", 1.5),
"Fire-breathing doves": ("A stone bird bath with a row of white doves with glowing eyes, breathing long jets of white fire.", "The doves sit around the stone bird bath in a quiet row, their heads under their wings.", 1.3),
"Priestess with a dove": ("A priestess in white and gold, a grim look on her face, holding up a white dove with a sealed letter tied to its leg.", "She strokes the white dove on her arm with a gentle smile, and the letter is gone from its leg.", None),
"Blindfolded sword dancer": ("A blindfolded woman in white, whirling like a top, her two curved swords slashing all around her.", "She kneels there quietly, still blindfolded, both swords laid on the ground in front of her.", None),
"Door with a golden sun": ("A stone doorway closed from post to post by a round golden sun with thick rays.", "The golden sun has parted down the middle, and its two halves stand wide open in the stone doorway.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Warrior with blank eyes": ("A strong man with short fair hair and a stubbly chin in a mercenary's worn armour, one eye blank and glowing. He pulls at the halo on his head and reaches out for help.", "A strong man with short fair hair and a stubbly chin, in a mercenary's worn armour, grins, his eyes clear and brown again, a broken halo at his feet.", None),
 "Fake priest with sausage": ("A big orc woman, strong and handsome, in a white priestess's robe far too small for her, stolen golden candlesticks under her arm, roasting a sausage over a stand of holy candles.", "A big, strong orc woman in a white priestess's robe far too small for her sits with her hands tied behind her to a stand of holy candles, a sausage lying just out of her reach.", None),
}
