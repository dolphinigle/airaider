from pathlib import Path
import json
source = next(Path('..').glob('E-0596-*/prompts/B.txt')).read_text().splitlines()
style = '\n'.join(source[9:14])
light = source[1]
ui = source[7].replace('Week 58','Week 280')
depth = """Depth from back to front: the furnished room, its working merc, the room’s own foreground prop, a separate continuous walking corridor, a travelling merc, then very low stretches of railing and flower boxes along the corridor’s outer edge. Leave gaps at stairs and the gate. Workers stand behind their furniture. Walkers pass in FRONT of the furniture, behind the low near rail."""
overview = """Paint a single 1920 × 1080 landscape strategy game concept screen. MAXIMUM ZOOM OUT. A huge, crowded eleven-storey medieval mercenary stronghold cut open, seen straight on. One narrow vertical building centred in the landscape with ALL floors in view from roof tiles to bedrock. Five construction columns, ELEVEN stacked horizontal rows, 55 little wide compartments. The building fills the screen vertically between the slim controls. Extensive countryside to either side above ground, cut rock to either side below.
The central horizontal street is halfway down the picture. Draw FIVE complete floors above it, the street itself and FIVE basement floors below. Every floor has a continuous level front walkway with a strongly defined horizontal edge. Keep the storeys equal in height. Small side flights of stairs. Straight beams, 16:9 room proportions and an energetic stepped roofline.
Rows from top to bottom:
+5 Red pennants and roof garden, blue dormitories, sunlit command gallery.
+4 Library, desks, brass globes, blue bunk rooms.
+3 White infirmary curtains, herbs, laundry.
+2 Archery butts, shield racks, training dummies.
+1 Gold bookshelves, navy bunks, red War Room with a map over the gate, mess hall, green common room.
Street: outdoor green crops, golden saw yard, open stone gate with red flags in the exact centre framing a winding road to a lakeside castle, orange smithy, pasture.
−1 Copper kitchens, ovens, pantries.
−2 Barrel vaults and brewery vats.
−3 Armoury and metal workshops.
−4 Packed warehouses, jewel vault and treasury.
−5 Mine galleries, blue crystals, carts of ore.
Keep every level busy with dozens of tiny independent adult mercenary sprites, scattered among the rooms and walking the landings. Use distinctive pools of colour per workplace, glowing lanterns descending into dark earth, chimneys and fluttering laundry."""
close = """Paint a single 1920 × 1080 landscape strategy game concept screen. ZOOMED IN on the middle three bays of a much bigger eleven-storey fort. The world continues offscreen on all four sides. Straight-on side elevation, cutaway. Three generously sized 16:9 rooms span the entire width. Two complete storeys stacked with slivers of the neighbouring levels at top and bottom.
Upper level, left to right: navy dormitory with blue bunks, crimson War Room with brass globe and wall map directly over the gate, amber Mess Hall. In the War Room a grey wolfkin captain in a blue coat points over an oak map table masking his legs. A cook serves soup behind a counter. The upper outdoor gallery spans ALL THREE rooms. A separate silver-haired messenger in green strides across it in front of the table. Thin red geranium boxes on the nearest gallery rail overlap just his boots. Show the table, messenger and flowers directly one in front of the other.
Street, left to right: golden saw yard with a carpenter behind a workbench, open stone gate flanked by two red pennants framing the road to a lakeside castle, orange smithy with a broad red dragonkin man hammering behind an anvil. A paved public promenade across the front. Another mercenary walks past the smith, partially behind a low curb with grass and flowers. The centre passage stays open.
All characters are adults. Independent outlined game sprites half as tall as a room. Keep the faces and actions clear."""
for key,idea in [('A',overview),('B',close)]:
    parts=[idea,light,depth,style,ui,'Background: opaque full-bleed painted scenery to the edges.']
    (Path('prompts')/(key+'.txt')).write_text('\n'.join(parts)+'\n')
