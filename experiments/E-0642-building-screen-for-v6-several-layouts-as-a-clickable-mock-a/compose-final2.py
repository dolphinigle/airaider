# Round 11: the building screen in the other finished screens' interface style (point 2198), five workers at most, and the upgrades open. Writes prompts/r11-*.txt
# refs in order: the mock's screenshot, then fort-4.jpg, quest-2-assignment.jpg, week-1-merc-company.jpg, quest-1-selection.jpg
import os
H = os.path.dirname(os.path.abspath(__file__))
FARM = """The room: the farm in close-up fills the whole screen, exactly as in the mockup, with its two workers.
Top bar: a round back arrow, "Orchard Farm", a small tag "T3", a round forward arrow; at the far right a gold coin "640", a purple gem "48" and a round close button.
Top left panel, two rows, each a small painted sack, a switch and level buttons. First row, switched on: "+50%" and "+70%", then "26" and a small red "▼9.2". Second row, switched off: "+70%", then "9".
Bottom left tray, five unit cards in a row: a dark-skinned woman with a black braid, level "9", "Ama", a green leaf "5", purple rarity band; a fair-skinned bearded man, dimmed, level "7", "Garrow", away; a green-skinned orc woman with tusks, level "5", "Ursa", a green leaf "2.4", plain grey rarity band; an empty card with a "+"; a dashed card with a "+" and a coin "186".
"""
D = {
 'farm': ('the farm', 'farm', FARM + """Right panel, its top row: two tabs, "Tiles" lit and "Upgrades" with a small "2"; the sum: a green leaf "7.4" × "1.7" = a hammer "13"; a switch "Auto", off, and a round gear button.
Under it the tiles, four rows of three equal squares, each a little field seen from above with its good's small round badge in the top left corner: three vegetable fields; three wheat fields; one blue flax field, one apple orchard "40%", one tulip field; one tulip field, one empty raked field, and a dashed gold square with a "+" and a coin "19". The first seven have a green rim and a full green bar along their bottom edge. The orchard has a gold rim, its right three fifths shaded behind a thin white line, and its bar two fifths full. The two tulip fields are fully shaded with a grey rim and a round blue badge "Zz".
Under the tiles, five rows for goods in two columns, each with the good's painted icon with its small tier number "1", "+8.4", its stock and its change: vegetables "34" green "▲11"; wheat "6" green "▲4.3", this row lit; flax "58" green "▲4.4"; apples "19" red "▼2.6"; tulips "0" red "▼5". At the bottom one small chip: a sack "26" red "▼5.2"."""),
 'farm-ups': ('the farm, its upgrades open', 'farm-ups', FARM + """Right panel, its top row: two tabs, "Tiles" and, lit, "Upgrades" with a small "2".
Under it the upgrades: four columns headed "T1", "T2", "T3", "T4". Every upgrade is a small plate with its painted icon and its name; the first plate of a column is the building's own step, larger, with a small picture of the farm growing from a hut to a great estate.
T1: "Farm"; "Grain"; "Flax"; "Fruit"; "Flowers"; "Smokeleaf" with a purple gem "2" and a coin "15".
T2: "Homestead" "+10%"; "Fertilizing" "+50%"; "Auto tiles".
T3: "Orchard Farm" "+10%"; "Weed Killer" "+70%"; "Fine supplies" "+70%".
T4: "Great Estate" "+10%" with a gem "25" and a coin "246"; "Mandrake"; "Growth Serum" "+90%"; "Lavish supplies" "+90%"; "Auto tiles II".
Bought plates are bright with a small green tick, as in the mockup. The two that can be bought now, "Smokeleaf" and "Great Estate", glow gold. The other four plates of T4 are dimmed with a small padlock and their price as in the mockup.
Under the columns, five small plates in two rows, one each for vegetables, wheat, flax, apples and tulips: the good's icon, "0", "+10%" and a coin "1,085"."""),
 'smithy': ('the smithy', 'smithy', """The room: the smithy in close-up fills the whole screen exactly as in the mockup, with its five workers, every one of them, feet included, clear above the tray of cards and left of the right panel.
Every panel, card, tile, row, number and icon stands exactly as in the mockup. Top bar: "Master Smithy", the tag "T4", a gold coin "3,120", a purple gem "61". The tray has exactly five cards: "Hesk", "Brannoc", "Dagny", "Zorai", "Holt"; the rest of the tray is empty. Every head, horns included, fits inside its card. The right panel's top row: the tabs "Tiles", lit, and "Upgrades" with a small "1"; the sum: an anvil "33" × "2.9" = a hammer "96", then a small moon "5"; the switch "Auto", on, and a gear.
The tiles, six rows of seven equal squares, are little work stations seen from above, each good's tiles side by side as in the mockup, with its small round badge in the top left corner. A worked tile has a green rim and a full green bar along its bottom edge; the one marked "15%" has a gold rim, the rest of it shaded, and the same bar filled for one sixth; the seven red-rimmed ones carry a small anvil and "10"; the last six are dashed empty places, the first with a "+" and a coin "44"."""),
}
for k, (place, ref, t) in D.items():
    open(f'{H}/prompts/r11-{k}.txt', 'w').write(f"""A screenshot of a finished desktop game, 16:9 landscape, 1920 x 1080: the screen of one building, {place}, in a fantasy mercenary company management game.

The first attached picture is a working mockup of this very screen. It decides what is on the screen and where: every panel's place and size, every number, every word, the room and its people. Its frames, buttons, tabs, plates and lettering are only placeholders.

The other four attached pictures are finished screens of the same game: the fort, a quest's assignment, the end of the week, the quest board. This screen belongs beside them, made by the same artists. Take the interface style from them:
- the panels are the fort's and the end of the week's dark see-through shades, with the same rounded corners and the same thin warm gold edge line;
- the lettering is their bold serif, cream on dark, dark brown on paper, names and titles in normal upper and lower case;
- the tabs and buttons are their dark brown rounded plates with a gold rim, and the lit one has their warm gold glow around it, its plate staying dark;
- the round buttons are their dark discs with a gold rim and a painted icon;
- the unit cards are exactly the fort's: the painted portrait, the coloured rarity band, the level on a dark disc at the top left, the name in bold serif on cream paper with the stat beside its icon under it;
- the icons are their glossy painted objects with a dark outline, green for up and red for down;
- the switches, tiles and rows, which those screens do not have, are made of the same plates, gold rims and painted icons.

{t}

Calm even gaps between the panels. All lettering is horizontal and easy to read. The people are the same persons as in the mockup, every one a grown adult with a mature face and an adult build. The only words and numbers are those in the mockup, each spelled exactly as there.

Background: opaque, painted to every edge.
""")
