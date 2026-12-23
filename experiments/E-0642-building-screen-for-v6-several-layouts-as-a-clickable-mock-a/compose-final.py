# Round 10: the whole building screen drawn as final concept art from the mock's screenshots (raw/refs/final-*.png). Writes prompts/r10-*.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
D = {'farm': ("a farm", """The room: the farm in close-up fills the whole screen, exactly as in the mockup, with its two workers.
Top bar: a round back arrow, "Orchard Farm", a small tag "T3", a round forward arrow; at the far right a gold coin "640", a purple gem "48" and a round close button.
Top left panel, two rows, each a small painted sack, a switch and small level buttons. First row, switched on: "+50%" and "+70%", then "26" and a small red "▼9.2". Second row, switched off: "+70%", then "9".
Bottom left tray, five unit cards in a row, level at the top left corner: a dark-skinned woman with a black braid, level "9", "Ama", a green leaf "5"; a fair-skinned bearded man, dimmed, level "7", "Garrow", away; a green-skinned orc woman with tusks, level "5", "Ursa", a green leaf "2.4"; an empty card with a "+"; a dashed card with a "+" and a coin "186".
Right panel, its top row: two tabs, "Tiles" lit and "Upgrades" with a small "2"; the sum: a green leaf "7.4" × "1.7" = a hammer "13"; a switch "Auto", off, and a round gear button.
Under it the tiles, four rows of three equal squares, each a little field seen from above with its good's small round badge in the top left corner: three vegetable fields; three wheat fields; one blue flax field, one apple orchard "40%", one tulip field; one tulip field, one empty raked field, and a dashed gold square with a "+" and a coin "19". The first seven have a green rim and a full green bar along their bottom edge. The orchard has a gold rim, its right three fifths shaded behind a thin white line, and its bar two fifths full. The two tulip fields are fully shaded with a grey rim and a round blue badge "Zz".
Under the tiles, five rows for goods in two columns, each with the good's painted icon, "+8.4", its stock and its change: vegetables "34" green "▲11"; wheat "6" green "▲4.3", this row lit with a gold rim; flax "58" green "▲4.4"; apples "19" red "▼2.6"; tulips "0" red "▼5". At the bottom one small chip: a sack "26" red "▼5.2"."""),
 'smithy': ("a smithy", """The room: the smithy in close-up fills the whole screen as in the mockup, with its six workers, the same people at the same work, all moved up and slightly smaller so that every one of them, feet included, stands clear above the tray of cards and left of the right panel.
Every panel, card, tile, row, number and icon stands exactly as in the mockup. Top bar: "Master Smithy", the tag "T4", a gold coin "3,120", a purple gem "61". The tray has eight cards: "Hesk", "Brannoc", "Dagny", "Zorai", "Holt", "Kesh", an empty one with a "+", a dashed one with a "+" and a coin "723". The right panel's top row: the tabs "Tiles", lit, and "Upgrades" with a small "1"; the sum: an anvil "37" × "2.9" = a hammer "108"; the switch "Auto", on, and a gear.
The tiles, rows of seven equal squares, are little work stations seen from above, each good's tiles side by side as in the mockup, with its small round badge in the top left corner. A worked tile has a green rim and a full green bar along its bottom edge; the one partly worked has a gold rim, the rest of it shaded, and "15%"; the red-rimmed ones carry a small anvil and "10"; the last are dashed empty places, the first with a "+" and a coin "44"."""),}
for b, (place, t) in D.items():
    open(f'{H}/prompts/r10-{b}.txt', 'w').write(f"""A screenshot of a finished desktop game, 16:9 landscape, 1920 x 1080: the screen of one building, {place}, in a fantasy mercenary company management game.

The first attached picture is a working mockup of this very screen. Keep its layout, every panel's place and size, every number and every word; redraw all of it as the finished, polished game. The second attached picture is another finished screen of the same game: take its finish, its lettering, its thin see-through dark panels, its painted icons and the look of its unit cards.

{t}

The panels are dark see-through shades with soft edges and a thin light rim, with calm even gaps between them. Every icon is a small painted object, crisp and easy to recognise. The lettering is crisp, horizontal, white or cream. The people in the room and on the cards are the same persons as in the mockup, every one a grown adult with a mature face and an adult build. The only words and numbers are those in the mockup, each spelled exactly as there.

Background: opaque, painted to every edge.
""")
