# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Black rock road": "A road winding up a steep black rock, many golden roofs and towers of a palace shining at its top. Stone dragons on pillars, red flags and black pines.",
"Tower-high palace gate": "A golden palace gate as high as a tower, made for dragons, with a tiny ordinary door cut into its bottom corner. Carved dragons, black walls and fire bowls.",
"Dragons' landing court": "A vast round palace court between gilded walls, with deep claw marks in its stones and golden perches as big as bridges. Water basins and red banners.",
"Gallery of dragon lords": ("A long high gallery with portraits as big as houses, proud horned dragon lords in silk, each painted beside his own heap of gold. Golden frames and black marble pillars.", "golden lamps under the portraits"),
"Royal dressing room": ("A round room of tall golden mirrors, with silk robes, stands of horn rings and round brushes for polishing scales. A red velvet stool, perfume bottles and jewel boxes.", "candles beside the mirrors"),
"Dragon-mouth kitchen": ("A smoky kitchen with a row of black iron ovens shaped like dragon mouths, and a roasting spit as long as a ship's mast. Copper pots, cleavers and hanging hams.", "the fires in the dragon mouths"),
"Palace hothouse": ("A hot, misty glasshouse with black pools, orchids and warm flat rocks for lying on. Golden iron ribs, giant palms and hanging creepers.", "golden lamps in the mist"),
"Palace balcony": "A giant white marble balcony with a golden railing, high over a plain full of forges with a hundred thin columns of smoke. Stone urns, golden dragons and red awnings.",
"Council chamber": ("A round chamber with rising rings of high-backed stone chairs, a glowing map of gold mines laid into its back wall. Red marble pillars and golden dragon heads.", "the glowing golden map"),
"Golden coin bedroom": ("A quiet bedroom with a huge round bed made of gold coins, silk pillows on top and heavy red curtains around it. Carved chests and a golden washbasin.", "small lamps of red glass"),
"Hall of golden dragons": ("An enormous hall whose roof is held up by two rows of golden dragons with raised wings. Red silk banners, jewelled eyes and carved golden beams.", "fire in the golden dragons' mouths"),
"Hoardlord's throne hall": ("A hall of polished black stone with a throne on top of a hill of gold and jewels, light falling on it from a single round window. Black pillars and golden chains.", "light from the single round window"),
}
C = {
"Penniless noble": ("A handsome dragonkin man in red velvet, sitting with an empty face on a pile of packed trunks, a broken golden chain in his hand.", "He stands beside his trunks with one small bag and a sword on his shoulder, one corner of his mouth smiling.", None),
"Royal appraiser": ("A cool dragonkin woman in black silk on a stool, sticking price labels on iron shackles, a big iron ball in her lap.", "She sits on her stool with her wrists in irons, the iron ball chained to her ankle, a price label on her own nose.", None),
"Lord with coin tower": ("A bored dragonkin man in silk, kneeling before a tower of gold coins higher than himself and holding his breath as he adds one more.", "He kneels there with his chin in his hands, looking at the one single gold coin that is left to him.", 1.2),
"Robe with a heavy sleeve": ("A red silk robe on a golden stand, one long sleeve hanging straight down, the corner of a small locked box peeping out of it.", "The red silk robe hangs on its golden stand, both its sleeves loose, light and empty.", 1.6),
"Basket of golden scales": ("A tall basket full of shining golden dragon scales, with a broom and a long-handled brush leaning on it.", "The tall basket is empty, and the broom and the brush still lean on it.", 1.0),
"Roll of red carpet": ("A thick roll of red and gold carpet, standing upright and as high as a person, tied with a golden cord.", "Only a small red doormat and the golden cord are left on the ground.", 1.0),
"Dead lord's golden throne": ("A golden throne in purple smoke, a crowned skeleton still sitting on it with a ruby as big as an apple in its hands.", "The crowned skeleton leans back on the golden throne with empty hands, and the purple smoke is gone.", 1.7),
"Palace doctor": ("A dragonkin woman in a white silk coat beside a golden table of bandages and little bottles, holding up a long price list.", "She holds her rolled-up price list with a content little smile, the golden table beside her bare.", None),
"Maid with sleeping drops": ("A grinning kitchen maid tipping a small bottle of sleeping drops into a big soup kettle, a palace guard in gilded armour already snoring beside it.", "The soup kettle is empty, and three palace guards in gilded armour snore around the laughing maid.", None),
"Spoiled lap drake": ("A fat old purple drake on a velvet cushion, sweeping a hail of golden plates, cups and forks off with its tail.", "The drake lies on its velvet cushion with half-closed eyes, blowing one small white ring of smoke.", .9),
"Guards behind a curtain": ("A stiff man in gold-trimmed black, pulling open a red curtain on a golden stand. Three guards with halberds are already stepping out from behind it.", "The red curtain is closed, only the tips of the guards' boots under it, and the stiff man bows deeply before it.", 1.9),
"Short-sighted barber": ("An orc woman in a barber's apron beside an empty chair, squinting hard and snapping wildly at the air with giant scissors.", "She looks around in wonder through a pair of round glasses, the giant scissors lying closed on the chair.", None),
"Door for dragons": ("A closed golden double door in a black stone frame, three times as high as a person, its big ring handle out of reach.", "Both golden doors stand wide open in the black stone frame, a rope hanging from the high handle.", 2.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Penniless noble": ('A beautiful dragonkin woman in a red velvet gown, sitting with an empty face on a pile of packed trunks, a broken golden chain in her hand.', 'A beautiful dragonkin woman in a red velvet gown stands beside packed trunks with one small bag and a sword on her shoulder, one corner of her mouth smiling.', None),
 "Royal appraiser": ('A cool, tall dragonkin man in a high-collared black silk robe on a stool, sticking price labels on iron shackles, a big iron ball in his lap.', 'A tall dragonkin man in a high-collared black silk robe sits on a stool with his wrists in irons, an iron ball chained to his ankle, a price label on his own nose.', None),
}
