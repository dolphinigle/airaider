"""The room prompt, short (D-1103 point 2248's method; the designer: "check the prompt are not overspeccing"): everything about a room comes from its row in E-0648 buildings.tsv; the frame, the tier and the style are the same for every room.
  python3 room.py "War Room" 3 Kitchen 2b  -> prompts/rooms/war-room-T3-{W,WF,WB}.txt     import: prompts(building, tier)"""
import csv, json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
ROWS = {r['building']: r for r in csv.DictReader(open(next(H.parent.glob('E-0648-*'))/'buildings.tsv'), delimiter='\t')}
# the Prison's second way, tried beside the four cells (the designer: "individual rooms and one big prison cell")
ROWS['Prison, one cell'] = dict(ROWS['Prison'], building='Prison', space='one big stone cell shared by everyone in it', things='four straw beds, chains on the wall, a ring of keys', front='the iron bars and door of the cell')
TIER = {1: 'rough and homemade, a new company\'s first', 2: 'well made and well kept', 3: 'solid and well furnished', 4: 'grand, the finest in the land'}
# a basement: only the opening changes, the same for every tier and room (the accepted forts' basements are dug earth and rock at every tier)
DEEP = [("A room in a fantasy mercenary company's fort,", "A room dug deep into the ground under a fantasy mercenary company's fort,"),
        ("match its finish and materials,", "match the finish of the basements at its bottom,"),
        ("as if the front wall were taken away.", "as if the front wall were taken away. The back wall and the ceiling are the bare rock and brown earth the room was dug from, with roots and stones in it, held up by beams and pillars. There are no windows; lamps light it.")]
TALL = {'Prison': 'reaching from floor to ceiling, the cells open behind them', 'Prison, one cell': 'reaching across the whole room from floor to ceiling, the cell open behind them'}  # a front piece that is not waist high
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.'
END = '\n'.join([STYLE, S['setting']+' The things in the room are colourful.', S['constraints']])+'\n'
W = """A room in a fantasy mercenary company's fort, the empty scenery of a 2D side-view game. The attached picture shows the whole fort: match its finish and materials, and paint only this one room, filling the wide 16:9 picture, seen straight on and very slightly from above, as if the front wall were taken away.

{name}: {space}; {tier}.{open} It has {things}. At the front, out on the floor: {front}, {high}.

The floor runs on to the bottom edge. A grown person standing on it would be a little under half the picture's height.

"""
WF = """The attached picture is a room of a 2D side-view game. Draw one layer of it alone: only the front pieces ({front}), in exactly the same place, size and look, in the same wide 16:9 frame. All the rest is empty, with no floor or shadow.

"""
WB = """The attached picture is a room of a 2D side-view game. Paint the same picture again with these changes:
- Its front pieces ({front}) are gone: the floor and wall behind them show instead.{out}
Everything else stays exactly as it is.

"""
# the land and the sky are the game's own panorama behind the room (the designer: "for rooms with open background, make it transparent"): the background picture comes back with the outdoors really transparent for glass (TR=true in draw.sh); the others in flat magenta, which open.py cuts (round 9: real transparency left the sky hazy or painted in 8 of 20)
OWN = {'Farm': 'field', 'Pasture': 'meadow', 'Gate': 'road'}
OUT_G = '\n- The sky and the far land beyond its own {own} are gone: flat, even magenta, #FF00FF, fills their whole place, as if cut out with scissors. The {own} itself stays.'
OUT = '\n- The outdoors is gone: wherever sky, clouds, land or trees show through an opening or a window, flat, even magenta, #FF00FF, fills the whole place, as if cut out with scissors.'
# an open room is still a room of the fort; it may stand on any floor, so nothing is behind it. The Farm and the Pasture are always at ground level and keep their own land (the designer, pt 2253)
IN_FORT = {'': '', 'glass': '', 'yes': " It is a balcony of the fort: the fort's own floor and side walls, a railing along its open back, and nothing beyond the railing but empty sky.", 'ground': " It is one room of the fort at ground level, with the fort's own floor and side walls."}
BG = 'Background: transparent wherever the outdoors was; the room itself is fully opaque.\n'
GLASS = lambda b, x: x.replace('flat, even magenta, #FF00FF, fills the whole place, as if cut out with scissors.', 'the whole place is fully transparent, cut out of the picture.')+BG if ROWS[b]['open'] == 'glass' else x  # glass is drawn really transparent, so it stays half see-through
slug = lambda b: b.lower().replace("'", '').replace(',', '').replace(' ', '-')
def prompts(b, t, below=False):
    r = ROWS[b]; assert not (below and r['below'] == '-'), b+' stands on the ground floor only'
    r = dict(r, space=(below and r['below']) or r['space'])
    out = '' if below else OUT_G.format(own=OWN[b]) if b in OWN else OUT
    f = dict(open=IN_FORT['' if below else r['open']], high=TALL.get(b, 'waist high to a person or lower, with open floor behind'), name='The '+r['building'], tier=TIER[t], **{k: r[k] for k in ('space', 'things', 'front')})
    w = W
    for a, c in DEEP if below else []: assert w.count(a) == 1, a; w = w.replace(a, c)
    if r['front'] == 'none':  # no front pieces: one picture, nothing to lift
        a = ' At the front, out on the floor: {front}, {high}.'; assert a in w; return {'W': w.replace(a, '').format(**f)+END, 'WB': GLASS(b, WB.replace('\n- Its front pieces ({front}) are gone: the floor and wall behind them show instead.', '').format(out=out)+STYLE+'\n')}
    return {'W': w.format(**f)+END, 'WF': WF.format(**f)+STYLE+'\nBackground: fully transparent.\n', 'WB': GLASS(b, WB.format(out=out, **f)+STYLE+'\n')}
SEASON = '\n- It is {s}: {w}.'
YEAR = {'spring': 'young green shoots, blossom on the trees, spring flowers', 'summer': 'everything is green and in full flower', 'autumn': 'ripe crops, orange and red leaves, warm low light',
        'winter': 'bare branches, crops at rest, snow on the ground outdoors. The room itself, under its roof, is dry and free of snow'}
OPEN_WINTER = 'cold pale light, snow lying on the floor and along the railing'
def seasons(b, t):  # each season's background, from the whole picture; '2' = the plain picture and winter, '4' = where plants or animals show. The front pieces stay the same
    p = prompts(b, t)['WB']; a = '\nEverything else stays exactly'; assert p.count(a) == 1
    return {f'WB-{s}': p.replace(a, SEASON.format(s=s, w=OPEN_WINTER if s == 'winter' and b in ('Guard Post', 'Discipline Yard', 'Thrall Yard') else YEAR[s])+a) for s in (('spring', 'summer', 'autumn', 'winter') if ROWS[b]['seasons'] == '4' else ('winter',))}
if __name__ == '__main__':
    for a in range(1, len(sys.argv), 2):  # a tier written 3b is below ground
        b, tb = sys.argv[a], sys.argv[a+1]
        for k, v in {**prompts(b, int(tb[0]), tb.endswith('b')), **(seasons(b, int(tb[0])) if ROWS[b]['seasons'] and not tb.endswith('b') else {})}.items(): p = H/f'prompts/rooms/{slug(b)}{"-below" if tb.endswith("b") else ""}-T{tb[0]}-{k}.txt'; p.write_text(v); print(p.name, len(v.split()), 'words')
