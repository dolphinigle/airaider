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
TALL = {'Prison': 'reaching from floor to ceiling, the cells open behind them'}  # a front piece that is not waist high
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.'
END = '\n'.join([STYLE, S['setting']+' The things in the room are colourful.', S['constraints']])+'\n'
W = """A room in a fantasy mercenary company's fort, the empty scenery of a 2D side-view game. The attached picture shows the whole fort: match its finish and materials, and paint only this one room, filling the wide 16:9 picture, seen straight on and very slightly from above, as if the front wall were taken away.

{name}: {space}; {tier}. It has {things}. At the front, out on the floor: {front}, {high}.

The floor runs on to the bottom edge. A grown person standing on it would be a little under half the picture's height.

"""
WF = """The attached picture is a room of a 2D side-view game. Draw one layer of it alone: only the front pieces ({front}), in exactly the same place, size and look, in the same wide 16:9 frame. All the rest is one flat, even magenta, #FF00FF, with no floor or shadow.

"""
WB = """The attached picture is a room of a 2D side-view game. Paint the same picture again without its front pieces ({front}): the floor and wall behind them show instead. Everything else stays exactly as it is.

"""
slug = lambda b: b.lower().replace("'", '').replace(' ', '-')
def prompts(b, t, below=False):
    r = ROWS[b]; assert not (below and r['below'] == '-'), b+' stands on the ground floor only'
    r = dict(r, space=(below and r['below']) or r['space'])
    f = dict(high=TALL.get(b, 'waist high to a person or lower, with open floor behind'), name='The '+b, tier=TIER[t], **{k: r[k] for k in ('space', 'things', 'front')})
    w = W
    for a, c in DEEP if below else []: assert w.count(a) == 1, a; w = w.replace(a, c)
    if r['front'] == 'none':  # no front pieces: one picture, nothing to lift
        a = ' At the front, out on the floor: {front}, {high}.'; assert a in w; return {'W': w.replace(a, '').format(**f)+END}
    return {'W': w.format(**f)+END, 'WF': WF.format(**f)+STYLE+'\n', 'WB': WB.format(**f)+STYLE+'\n'}
if __name__ == '__main__':
    for a in range(1, len(sys.argv), 2):  # a tier written 3b is below ground
        b, tb = sys.argv[a], sys.argv[a+1]
        for k, v in prompts(b, int(tb[0]), tb.endswith('b')).items(): p = H/f'prompts/rooms/{slug(b)}{"-below" if tb.endswith("b") else ""}-T{tb[0]}-{k}.txt'; p.write_text(v); print(p.name, len(v.split()), 'words')
