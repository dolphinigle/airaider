"""THE WAY for a room (the designer, D-1103): the concept is the room image and, in a few rooms, ONE foreground. 1: the whole room is painted once from the text, its foreground included, with three stand-in people who set its scale. 2: separate calls NAME what the foreground is: one paints the room without it (and without the people, the outdoors in magenta), one lifts it out alone.
FRONT = the rooms with a foreground: as it is asked for, and as the later calls name it.  python3 rooms.py <suffix,...> Building:tier ...  -> prompts/rooms/<slug>-T<tier><suffix>-{W,WB[,WF]}.txt"""
import sys, room as R
FRONT = {'Prison': ('A closed row of iron bars with a locked door stands across its whole front, and the people are in the cell behind it.', 'the whole row of iron bars, with its top and bottom rails, its door and its lock'),
 'War Room': ('A big planning table with a map and little carved armies stands in the middle, nearest the viewer, and the people stand behind it.', 'the big planning table, with everything that lies and stands on it'),
 'Bathhouse': ('A round bath of steaming water with a low tiled rim stands in the middle, nearest the viewer, and the people stand behind it.', 'the round bath, with its rim, its water and everything on them')}
W = """{name} in a fantasy mercenary company's fort: {space}, with {things}; {tier}. A side-view game scene, seen straight on and close up, as if the front wall were taken away: a person in it is half as tall as the picture, and the walls run on up out of the picture above them.{front}

The room's own floor, level and dry, fills the bottom of the picture to its very edge.

The first attached picture is the fort: match its materials. The second shows three of the company's people: they stand in the room exactly there, as large as that in the picture, and the room is built to fit them.

"""
WB = """The attached picture is a room of a 2D side-view game. {what} Paint the same picture again without {them}: the room and the floor behind show there instead. Everything else stays exactly as it is. Wherever the outdoors shows through a window or an opening, paint flat, even magenta, #FF00FF, instead; window frames and window bars stay.

"""
WF = """The attached picture is a room of a 2D side-view game. Its foreground is {it}. Draw only that, alone: in exactly the same place, size and look, whole, in the same wide 16:9 frame. All the rest of the picture is empty, also between and behind its parts, with no people, floor or shadow.

"""
def prompts(b, t):
    r = R.ROWS[b]; ask, it = FRONT.get(b, ('', '')); ppl = 'three people, with everything they hold, wear or carry'
    p = {'W': W.format(name='The '+b.lower(), space=r['space'], things=r['things'], tier=R.TIER[t], front=ask and ' '+ask)+R.STYLE+' The things in the room are colourful. No text, letters or numbers anywhere.\n',
         'WB': WB.format(what=f'Its foreground is {it}. In it stand {ppl}.' if it else f'In it stand {ppl}.', them='the foreground and without the people' if it else 'them')+R.STYLE+'\n'}
    if it: p['WF'] = WF.format(it=it)+R.STYLE+'\nBackground: fully transparent.\n'
    return p
if __name__ == '__main__':
    for a in sys.argv[2:]:
        b, t = a.split(':')
        for s in sys.argv[1].split(','):
            for l, x in prompts(b, int(t)).items(): (R.H/f'prompts/rooms/{R.slug(b)}-T{t}{s}-{l}.txt').write_text(x)
