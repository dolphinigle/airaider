"""The room prompt, short (D-1103 point 2248's method; the designer: "check the prompt are not overspeccing"): everything about a room comes from its row in E-0648 buildings.tsv; the frame, the tier and the style are the same for every room.
  python3 room.py "War Room" 3 Kitchen 2b  -> prompts/rooms/war-room-T3-{W,WF,WB}.txt     import: prompts(building, tier)"""
import csv, json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
ROWS = {r['building']: r for r in csv.DictReader(open(next(H.parent.glob('E-0648-*'))/'buildings.tsv'), delimiter='\t')}
TIER = {1: 'rough and homemade, a new company\'s first', 2: 'well made and well kept', 3: 'solid and well furnished', 4: 'grand, the finest in the land'}
# a basement: only the opening changes, the same for every tier and room (the accepted forts' basements are dug earth and rock at every tier)
DEEP = [("A room in a fantasy mercenary company's fort,", "A room dug deep into the ground under a fantasy mercenary company's fort,"),
        ("match its finish and materials,", "match the finish of the basements at its bottom,"),
        ("as if the front wall were taken away.", "as if the front wall were taken away. The back wall and the ceiling are the bare rock and brown earth the room was dug from, with roots and stones in it, held up by beams and pillars. There are no windows; lamps light it.")]
TALL = {'Prison': 'the row of bars unbroken across the whole room from floor to ceiling, its door shut, and everyone inside the cell behind them'}  # a front piece that is not waist high
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.'
END = '\n'.join([STYLE, S['setting']+' The things in the room are colourful.', S['constraints']])+'\n'
W = """A room in a fantasy mercenary company's fort, a scene of a 2D side-view game. The first attached picture shows the whole fort: match its finish and materials, and paint only this one room, filling the wide 16:9 picture, seen straight on and very slightly from above, as if the front wall were taken away.

{name}: {space}; {tier}.{open} It has {things}. At the front, out on the floor: {front}, {high}.{hang}

The second attached picture shows three grown-ups of the company. They stand in this room exactly there, at exactly that size, and everything is built to their scale: a table reaches their waist, a chair seat their knees, a door is a little taller than they are. The floor runs on to the bottom edge.

"""
# the redraw to scale (the designer: "now redraw them with these size of people as refernce"): the room with our sprites standing in it at the game's size goes in, the same room built around them comes out
R = """The attached picture is a room of a 2D side-view game with three grown-ups standing in it. The people are right: keep each of them exactly as they are, the same size, in the same place. The room around them is built too small. Paint the same room again, built to their scale: a table reaches their waist, a chair seat their knees, a door is a little taller than they are, and books, pots and tools fit their hands. Fewer, bigger things fill the room.

{name}: {space}; {tier}. It has {things}. At the front, out on the floor: {front}, {high}.{hang}

"""
# the finishing call: the crop to scale (norm.py) cuts the edges off and is soft, so the cropped room is painted once more, sharp and with its front whole; nothing is cropped after it
FIN = """The attached picture is a room of a 2D side-view game with three grown-ups standing in it. It was enlarged, so it is blurry and the things at its edges are cut off. Paint it again, crisp and finely detailed. The framing, the room and the three people stay exactly where they are, at exactly the same size: no zooming out.

Its front pieces, nearest the viewer, are all there, whole and inside the frame. Out on the floor: {front}, {high}.{hang}

"""
# the front left to the tool (the designer: "Probably the front pieces are forced?")
FREE = """The attached picture is a room of a 2D side-view game, {name}, with three grown-ups standing in it. It was enlarged, so it is blurry and things at its edges are cut off. Paint the same picture again, crisp and finely detailed, those things whole. The framing, the room and the three people stay exactly where they are, at exactly the same size: no zooming out.

"""
# the short one, from scratch (the designer: "You probably overspecc again"): what the room is, and two pictures
SHORT = """{name} in a fantasy mercenary company's fort: {space}; {tier}. A wide side-view game scene, seen straight on. What is nearest the viewer belongs to this room and is where it would really be.

The first attached picture is the fort: match its materials. The second shows three of the company's people: they stand in the room exactly there, at exactly that size, and the room is built to fit them.

"""
WFREE = """The attached picture is a room of a 2D side-view game. Draw one layer of it alone: only its foreground, everything nearer to the viewer than the three people: along the bottom, at the sides, and hanging into the top, in exactly the same place, size and look, in the same wide 16:9 frame. The people, the room behind them and the floor with its rugs are left out. All the rest is empty, with no floor or shadow.

"""
WBFREE = """The attached picture is a room of a 2D side-view game. Paint the same picture again with these changes:
- The three people are gone: the room behind them shows instead.
- Its foreground is gone, everything nearer to the viewer than the people, along the bottom, at the sides and hanging into the top: the floor and wall behind show instead. The floor and its rugs stay.{out}
Everything else stays exactly as it is.

"""
WF = """The attached picture is a room of a 2D side-view game. Draw one layer of it alone: only the pieces nearest the viewer ({front}), in exactly the same place, size and look, in the same wide 16:9 frame. Things of the same kind farther back, on the walls or by the windows, belong to the room and are left out, and so are the people. All the rest is empty, with no floor or shadow.

"""
WB = """The attached picture is a room of a 2D side-view game. Paint the same picture again with these changes:
- The three people are gone: the room behind them shows instead.
- The pieces nearest the viewer ({front}) are gone: the floor and wall behind them show instead. Things of the same kind farther back, on the walls or by the windows, stay.{out}
Everything else stays exactly as it is.

"""
# the land and the sky are the game's own panorama behind the room (the designer: "for rooms with open background, make it transparent"): the background comes back with it in flat magenta, which open.py cuts, laying half see-through glass in the windows (round 10: asked for real transparency, 3 of 5 tries stayed painted and the walls went thin)
OWN = {'Farm': 'field', 'Pasture': 'meadow', 'Gate': 'road'}
OUT_G = '\n- The sky and the far land beyond its own {own} are gone: flat, even magenta, #FF00FF, fills their whole place, as if cut out with scissors. The {own} itself stays.'
OUT = '\n- The outdoors is gone: wherever sky, clouds, land or trees show through an opening or a window, flat, even magenta, #FF00FF, fills the whole place, as if cut out with scissors. Window frames and bars stay.'
# an open room is still a room of the fort; it may stand on any floor, so nothing is behind it. The Farm and the Pasture are always at ground level and keep their own land (the designer, pt 2253)
IN_FORT = {'': '', 'glass': '', 'yes': " It is a balcony of the fort: the fort's own floor and side walls, a railing along its open back, and nothing beyond the railing but empty sky.", 'ground': " It is one room of the fort at ground level, with the fort's own floor and side walls."}
slug = lambda b: b.lower().replace("'", '').replace(',', '').replace(' ', '-')
def prompts(b, t, below=False):
    r = ROWS[b]; assert not (below and r['below'] == '-'), b+' stands on the ground floor only'
    r = dict(r, space=(below and r['below']) or r['space'])
    out = '' if below else OUT_G.format(own=OWN[b]) if b in OWN else OUT
    both = ', and hanging at the top: '.join(x for x in (r['front'] if r['front'] != 'none' else '', r.get('hang')) if x) or 'none'
    f = dict(hang=f" Hanging from the top of the picture, nearest of all: {r['hang']}, short, within the top fifth of the picture, above everyone's heads." if r.get('hang') else '', open=IN_FORT['' if below else r['open']], high=TALL.get(b, 'waist high to a person or lower, with open floor behind'), name='The '+r['building'], tier=TIER[t], front=both, **{k: r[k] for k in ('space', 'things')})
    w = W
    for a, c in DEEP if below else []: assert w.count(a) == 1, a; w = w.replace(a, c)
    if r['front'] == 'none' and not r.get('hang'):  # an empty front is fine (the designer): two calls, no front layer
        a = ' At the front, out on the floor: {front}, {high}.{hang}'; assert a in w; return {'W': w.replace(a, '').format(**f)+END, 'WB': WB.replace('\n- The pieces nearest the viewer ({front}) are gone: the floor and wall behind them show instead. Things of the same kind farther back, on the walls or by the windows, stay.', '').format(out=out)+STYLE+'\n'}
    if r['front'] == 'none': w = w.replace(' At the front, out on the floor: {front}, {high}.', '')
    return {'W': w.format(**dict(f, front=r['front']))+END, 'R': R.format(**dict(f, front=r['front']))+END, 'FIN': FIN.format(**dict(f, front=r['front']))+END, 'WF': WF.format(**f)+STYLE+'\nBackground: fully transparent.\n', 'WB': WB.format(out=out, **f)+STYLE+'\n'}
SEASON = '\n- It is {s}: {w}.'
YEAR = {'spring': 'young green shoots, blossom on the trees, spring flowers', 'summer': 'everything is green and in full flower', 'autumn': 'ripe crops, orange and red leaves, warm low light',
        'winter': 'bare branches, crops at rest, snow on the ground outdoors. The room itself, under its roof, is dry and free of snow'}
OPEN_WINTER = 'cold pale light, snow lying on the floor and along the railing'
def free(b, t):
    r = ROWS[b]; n = 'the '+b.lower(); out = OUT_G.format(own=OWN[b]) if b in OWN else OUT
    return {'W': FREE.format(name=n)+END, 'WF': WFREE+STYLE+'\nBackground: fully transparent.\n', 'WB': WBFREE.format(out=out)+STYLE+'\n'}
def short(b, t): r = ROWS[b]; return SHORT.format(name='The '+b.lower(), space=r['space'], tier=TIER[t])+STYLE+' The things in the room are colourful. No text, letters or numbers anywhere.\n'
# the top beam (the designer: "make the room has small UPPER borders, like wooden beam or something. then the foregrounds are only those hanging from it, or in front of the floor")
BEAM = """The attached picture is a room of a 2D side-view game, {name}, with three grown-ups standing in it. Paint the same picture again, crisp and finely detailed, with a new foreground. Everything now nearer to the viewer than the people is gone. Instead:
- {beam} runs straight across the whole top edge, nearest the viewer, and a few things of this room hang from it, above the people's heads.
- A few things of this room stand on the floor in front, along the bottom edge.
{more}Nothing else is in front of the people, and their faces are clear. The room and the three people stay exactly where they are, at exactly the same size: no zooming out.

"""
BEAMS = {1: 'A slim beam of rough timber', 2: 'A slim, well-made wooden beam', 3: 'A slim beam of dark wood with iron fittings', 4: 'A slim beam of carved wood with gold trim'}
def beam(b, t):
    n = 'the '+b.lower(); out = OUT_G.format(own=OWN[b]) if b in OWN else OUT; pr = b == 'Prison'; bars = ', the iron bars' if pr else ''
    wf = WFREE.replace('everything nearer to the viewer than the three people: along the bottom, at the sides, and hanging into the top, in', f'the beam along the top edge, the things hanging from it{bars}, and the things standing on the floor in front of the three people, in')
    wb = WBFREE.replace('Its foreground is gone, everything nearer to the viewer than the people, along the bottom, at the sides and hanging into the top:', f'Its foreground is gone, the beam along the top edge, the things hanging from it{bars}, and the things on the floor in front of the people:')
    wf = wf.replace('The people, the room behind them', 'The people with everything they hold, wear or carry, the room behind them'); wb = wb.replace('- The three people are gone:', '- The three people are gone, with everything they hold, wear or carry:')
    assert wf != WFREE and wb != WBFREE and 'they hold' in wf and 'they hold' in wb
    return {'W': BEAM.format(name=n, beam=BEAMS[t], more='- The iron bars stay, from the beam down to the floor, thin, with wide gaps, and the people behind them.\n' if pr else '')+END, 'WF': wf+STYLE+'\nBackground: fully transparent.\n', 'WB': wb.format(out=out)+STYLE+'\n'}
# one painting, straight from the text, never cropped or painted again (the designer: "the first prison was good"); the front gives onto the corridor ("conceptualize how these rooms are connected to the corridor in front of them")
ONE = """{name} in a fantasy mercenary company's fort: {space}; {tier}. A side-view game scene, seen straight on and close up, as if the front wall were taken away: a person in it is half as tall as the picture, and the ceiling is low above them.

People walk past along a corridor just in front of the room and step straight in: the floor runs level and dry to the whole bottom edge. {beam} runs across the whole top edge, and a few of the room's things hang from it. {front}

The first attached picture is the fort: match its materials. The second shows three of the company's people: they stand in the room exactly there, as large as that in the picture, and the room is built to fit them.

"""
OPEN = 'One or two big pieces of the room stand on the floor near the viewer, off to the sides, leaving the way in open.'
BARS = 'Chains with manacles and a ring of big keys are what hangs there. From the beam down to a rail in the floor stands the closed row of iron bars with its locked door, and the people are in the cell behind it.'
def one(b, t):
    r = ROWS[b]; l = beam(b, t); return {'W': ONE.format(name='The '+b.lower(), space=r['space'].split(', seen through')[0], tier=TIER[t], beam=BEAMS[t], front=BARS if b == 'Prison' else OPEN)+STYLE+' The things in the room are colourful. No text, letters or numbers anywhere.\n', 'WF': l['WF'], 'WB': l['WB']}
def seasons(b, t):  # each season's background, from the whole picture; '2' = the plain picture and winter, '4' = where plants or animals show. The front pieces stay the same
    p = prompts(b, t)['WB']; a = '\nEverything else stays exactly'; assert p.count(a) == 1
    return {f'WB-{s}': p.replace(a, SEASON.format(s=s, w=OPEN_WINTER if s == 'winter' and b in ('Guard Post', 'Discipline Yard', 'Thrall Yard') else YEAR[s])+a) for s in (('spring', 'summer', 'autumn', 'winter') if ROWS[b]['seasons'] == '4' else ('winter',))}
if __name__ == '__main__':
    for a in range(1, len(sys.argv), 2):  # a tier written 3b is below ground
        b, tb = sys.argv[a], sys.argv[a+1]
        for k, v in {**prompts(b, int(tb[0]), tb.endswith('b')), **(seasons(b, int(tb[0])) if ROWS[b]['seasons'] and not tb.endswith('b') else {})}.items(): p = H/f'prompts/rooms/{slug(b)}{"-below" if tb.endswith("b") else ""}-T{tb[0]}-{k}.txt'; p.write_text(v); print(p.name, len(v.split()), 'words')
