from pathlib import Path
import json

unit = Path('../../v5/src/unitart')
cel = json.loads((unit / 'illustration-style.json').read_text())
mini = ' '.join(json.loads((unit / 'sprite-prompt.json').read_text())['style'].values())
source = next(Path('..').glob('E-0595-*/prompts/3B.txt')).read_text().splitlines()
gate = source[2].split('. ')[2] + '.'
light = 'A prosperous terraced mercenary fort at golden hour. White lime plaster, oak beams, red cloth, terracotta tiles, blue shadows. Apricot sunlight from the left, warm oil lanterns and richly coloured rooms.'
side = 'Straight-on side elevation with the front wall removed. Level floors. Each standard room is a wide 16:9 cutaway. Leave a clear walkway along its near edge.'
war = 'War Room: a huge campaign map pinned to a crimson back wall, brass globe at left and a sunlit tall arched window on the right. A muscular grey wolfkin captain with silver mane and navy coat with gold trim stands BEHIND a low oak war table. Unrolled parchment and three little red game pieces on the tabletop. The near edge crosses his belt. His face, chest, forearms and pointing hand show above it.'
cast = 'All mercenaries are adults. Show individually outlined game sprites, about half the height of their room, in simple reusable poses.'
layers = 'Stage in depth: back wall and equipment, then the working sprite, then the near prop hiding part of its legs. Keep faces and gestures easy to see. Any passerby on the public walkway appears in front of everything.'
work = [
    'Farm outdoors: a human woman in a straw hat tips a watering can above a low near row of cabbages. Climbing tomatoes at the back.',
    'Work Yard: a brown-haired man in a blue shirt leans forward with a hand plane above a low workbench masking his thighs. Neat stacked golden lumber and saw at the back.',
    'Smithy: a broad red scaled dragonkin man wearing a leather apron lifts a hammer behind a black anvil. Blazing copper hooded forge at the back.',
    'Mess Hall: a dark-haired human woman in a white apron lifts a steaming bowl behind a long serving bench. Brass pans and cream crockery on the back shelves.'
]
brief = {
'A': ['Paint the finished home screen of a fantasy strategy game. Show the WHOLE late-game Hold. Five wide equal bays across, two levels above street and two cellars below. The central ground-floor bay is the open gate.',side,gate,
      'At street level, from left: green crops in front of a farmer, saw bench in front of a carpenter, entrance, anvil in front of a red dragonkin smith, pasture. Immediately above the arch: '+war,
      'Surround it with blue bunks, linen infirmary, library and Mess Hall. Roof gardens and pennants, below ground casks, armour, copper kitchen and a mine. Distinctive large silhouettes and a few small workers. A courier walking along the front path.', layers,source[-2]],
'B': ['Paint a closer playable view of the Hold. Fill the entire screen with just THREE wide rooms across and TWO storeys, six rooms total. The rest of the building extends out of frame.',side,
      'Upper row: blue bunk room on the left, War Room in the middle, Mess Hall on the right. '+war+' '+work[3],
      'Ground row: Work Yard left, the fort entrance in the middle, Smithy right. '+gate+' '+work[1]+' '+work[2],
      'One separate human courier in a green cape walking across the near street, entirely visible from head to boots.',layers,source[-2]],
'C': ['Paint a single complete War Room in a fantasy management game at room zoom. Show the floor and both side walls. The room fills the frame.',side,war,
      'The captain leans over to trace a route. Place him a little left of centre. Across the table to his right a human woman officer with a dark braid and moss green cloak watches him. Keep both in small sprite proportions. Stout wooden legs support the tabletop with open air beneath. An empty stone walkway runs in front of the table. No other people.'],
'D': ['Paint a four-frame animation study as a precise 2 by 2 grid of equal 16:9 frames, touching edge to edge with a thin straight dividing line. No captions. Repeat the SAME whole War Room, identical framing, furniture, lighting and props in every panel.',side,
      'The fixed setting is a crimson back wall with a parchment campaign map, brass globe at left and arched window at right. A low oak table in the foreground with a flat map and three red markers. Its front edge is at belt height. Keep the near walkway empty.',
      'Only the figure layer changes. Top left: the room empty, table and map already in place. Top right: a grey wolfkin captain in navy coat with gold trim stands behind the table studying the map, arms down. Bottom left: same captain in place, leaning forwards, one forearm out pointing down at the map above the tabletop. Bottom right: the captain has left, a red scaled dragonkin mercenary stands in his place behind the exact same table reading a dispatch.'],
'E': ['Paint four DIFFERENT finished building interiors as a precise 2 by 2 grid of equal 16:9 game scenes touching edge to edge. Straight separators. Each frame shows a complete single workplace, one small worker, no other characters.',side,layers,
      *[label+' '+scene for label,scene in zip(['Top left.','Top right.','Bottom left.','Bottom right.'],work)]],
'F': ['Paint the full-width quest completion backdrop in a fantasy management game, seen from the courtyard looking out along the road through the fort’s central gate. One continuous panoramic game stage, side-on at sprite height. Frame the wide open arch, both stone piers and the warm cobbled lane across the lower quarter.',gate,
      'The squad has just come home. Three small independent full-body walking sprites on the clear horizontal path inside the gate, spaced evenly, moving to the right. A grey wolfkin captain in a navy coat with gold trim, a dark-haired human woman scout in green and a red dragonkin man with a travel pack. Each about one third of the picture height. All boots visible. A few trailing leaves and lanterns at the sides. Keep the central view of the road open between them. No other people.']
}
for key, idea in brief.items():
    style = '\n'.join(cel[k] for k in ('rendering','characters','setting','lighting'))
    parts = ['1920 × 1080 landscape concept art. '+idea[0], light, *idea[1:],
             cast if key!='F' else 'All mercenaries are adults. Small separately outlined sprites.',
             style,'Small game sprites: '+mini]
    if key not in 'AB':
        parts.append('No interface. '+cel['constraints'])
    parts.append('Background: opaque, full-bleed painting to the edges.')
    (Path('prompts')/(key+'.txt')).write_text('\n'.join(parts)+'\n')
