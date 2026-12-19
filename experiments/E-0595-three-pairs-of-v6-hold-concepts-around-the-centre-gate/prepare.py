from pathlib import Path
import json

unit = Path('../../v5/src/unitart')
cel = json.loads((unit / 'illustration-style.json').read_text())
style = '\n'.join(cel[k] for k in ('rendering','characters','setting','lighting'))
mini = ' '.join(json.loads((unit / 'sprite-prompt.json').read_text())['style'].values())

street = 'Across the ground floor from left to right: outdoor green farm with tomatoes and low foreground leaves, golden saw yard with stacked logs, open gate, orange smithy with a glowing furnace, fenced pasture with hay.'
cellar = 'Below the street, three stone vaults hold amber casks, a teal kitchen with a copper pot, and silver armour stands. Leave dark earth at the ends.'
rooms = 'Above the workshops, navy curtained bunks, a red map room and a white linen infirmary.'
growth = 'A pair of red swallowtail flags above a round grey stone arch, a blue bell on the left post, a wind-bent tree at the far left, distant white castle across a blue lake visible through the gate.'
options = {
'1A': 'Breezy summer noon. Two distinct low clusters of gabled buildings with a slender open-sided timber footbridge connecting them over the gate. See sky through the railings. Small scarlet guild flags, flowering window boxes, striped canvas awnings. '+street+' '+rooms+' '+cellar,
'1B': 'Breezy summer noon. Build the roofline up in steps toward a proud central gatehouse crowned with a narrow pennant. A great round open stone arch carries the red map room with a huge parchment map and crossed swords. Roofs descend outwards to low garden walls. '+street+' Navy curtained bunks over the saw yard, a white linen infirmary above the forge. '+cellar,
'2A': 'Warm afternoon. A broad low silhouette like a roadside inn. A magnificent DOUBLE WIDTH mess hall spans two bays upstairs, cut open to show a long row of amber pendant lanterns, a roast, red table runners and one long foreground bench. Blue bunk room at one end and a white infirmary at the other. A little open balcony looks out over the entrance. '+street+' '+cellar,
'2B': 'Warm afternoon. The two wings form tall bookends around a low sunlit gate with a red tiled arcade. Left of the gate, two vertically stacked blue bunkrooms share a navy banner, a narrow staircase and an open gallery above the saw yard. On the right a single tall brick furnace and copper hood rise through TWO FLOORS. A red map room above the gate and a white infirmary above the right wing. '+street+' '+cellar,
'3A': 'EARLY GAME. A fresh start on a vast grassy hillside in the morning. '+growth+' Only THREE working spaces. A tiny vegetable patch to the left, a single canvas-roofed work yard beside the gate, and an open timber bunk shed with blue bedrolls on the right. Open lawn, stacks of construction timber, stakes in the ground, clear gaps for additions. Show the undug rock beneath the shallow turf and a small starter stair. Intimate, hopeful, sparsely built.',
'3B': 'LATE GAME. A prosperous terraced citadel at golden hour. '+growth+' '+street+' Two additional full storeys above the street step up to a red command pavilion. A pair of joined navy bunk rooms, bright linen infirmary, banquet hall with foreground bench, bookshelves and brass globe, roof gardens and drying laundry. Two cellar tiers below, with armour racks, casks, copper kitchen, treasure vault and a blue mine. Warm lanterns punctuate the stairs. Pack the frame with distinctly different workplaces while preserving a clear view through the central arch.'
}
for key, layout in options.items():
    week, count = {'3A':(3,4),'3B':(58,12)}.get(key,(19,8))
    parts = [
        'Paint one finished 1920 × 1080 landscape concept of the main PC game screen for a medieval mercenary company. A lively sunlit village inside a fort. The entire playable cutaway and illustrated interface fill the canvas.',
        'Camera: straight-on side elevation, front walls removed. Five equal wide construction bays across on level floors. A continuous pedestrian street crosses the screen. Its exact middle bay is the fort ENTRANCE. Through the open arch see the winding road recede into the valley. Keep the opening clear.',
        layout,
        'Art direction: white lime plaster, oak beams, terracotta tiles, red cloth, sky-blue shadows. Each room has its own dominant colour and one unmistakable large object. Quiet floor space for independent workers. Small connecting stairs. Vary the skyline, keep the grid straight.',
        f'Cast: {count} small scattered adult mercenaries, human men and women, a grey wolfkin man and a scaled red dragonkin man. Independent idle and walking sprites half a room tall. No staged group poses.',
        style, 'Small game sprites: '+mini,
        f'Interface: slim floating midnight blue enamel counters with gold trim across the top, “Week {week}”, a sun, coin, crown, bread and timber icons with quantities. A compact single row of small roster portraits at upper right. Along the bottom, a low parchment toolbar “Rooms” “Jobs” “Build” “Quests” and vermilion “End Week”. Keep both sides clear. Lettering only in the interface.',
        'Background: opaque full-bleed rolling hills, bright distant lake and mountains, earth below the street.'
    ]
    (Path('prompts') / (key+'.txt')).write_text('\n'.join(parts)+'\n')
