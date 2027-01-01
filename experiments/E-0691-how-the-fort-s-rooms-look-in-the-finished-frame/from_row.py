"""Any room of the 404 straight from its row (layouts.txt, layouts-below.txt), for one_room.py: where the people stand and what stays free come from the main thing's place and size and from the sprites' real widths.
  python3 from_row.py "Shrine 3" "Garden 4 below" ...  -> prompts/solo-<room>-t<n>[-below].txt, raw/plan/<same>.png"""
import sys, re, rows as W, one_room as O, cast as C; from PIL import ImageDraw, Image
WIDE = {'s': 26, 'm': 34, 'h': 48, 'w': 66, '': 34}; O.SIZE['back'] = (78, 86)
def slug(b, t, below=False): return f"{re.sub('[^a-z]+', '-', b.lower())}-t{t}{'-below' if below else ''}"
def people(b): return [C.unit(u) for u in O.PLAIN][:C.HOUSED.get(b, 5)]   # the baseline five of the picture fed; the places are dealt for them
CELL = [('orc-man--thrall-melee-3', 'idle'), ('easterner-man--thrall-cooking-1', 'idle'), ('wolfkin-man--thrall-smithing-3', 'idle'), ('northerner-man--artistry-4', 'idle')]   # who stands in the prison's pictures: plainly grown, fully clothed men, standing (round 51); never a figure that looks young or is lightly dressed among cuffs and chains
def own(b): return CELL if b == 'Prison' else [('orc-woman--roguery-2', 'idle')]+C.five(b, C.cast())[1:] if b == 'Tavern' else C.five(b, C.cast())   # a tall barkeep: the small one leaning over the bar read as a child   # the room's own workers, for the demo
BUST = 20   # the decoration's width, % of the room: as tall as a person (pt 2968)
def width(u, h): q, px = C.sprite(*u); return q.width*.9*h*7.2/(185*px)/14.4   # % of the room
def places(b, p, z, front, men, far=False, mid=False):   # [(x %, depth, facing)] for the five, and the decoration's x; greedy: each new one as far as it can from those already standing
    U = people(b)
    if front.startswith('bars'): return [(25, 'back', 'r'), (75, 'back', 'l'), (42, 'back', 'r'), (58, 'back', 'l')][:len(U)], 11, (0, 0)
    if front: return [(x, 'back', 'r' if x < 50 else 'l') for x in ([int(m.strip('b'))/2 for m in men]+[50, 10, 90])], 11, (0, 0)
    if far and p[0] == 'B': p, z = ('M', 's') if mid else ('A', z)   # the far wall is no hindrance; what stands in the middle is
    side = z == 'w' and p in ('L', 'BL', 'R', 'BR')   # a side thing that fills nearly the whole room: the usual two stand at the free side, the others in front of it
    w = WIDE[z]; c = (0, 0) if side else {'M': (50-w/2, 50+w/2), 'B': (50-w/2, 50+w/2), 'L': (0, w), 'BL': (0, w), 'R': (100-w, 100), 'BR': (100-w, 100)}.get(p, (0, 0))
    D = ['near', 'near', 'far', 'far', 'mid']; V = [width(u, O.SIZE[q][0]) for u, q in zip(U, D)]; a, e = (18, 82) if p == 'S' else (0, 100)   # everybody starts from the room's left and right edges and fills inwards, so that the middle stays open (pt 2974)
    if p[-1] in 'LR':   # the big thing on one side: the usual two at the other edge, side by side; the numbers below are for a thing on the right
        X = [V[0]/2, V[0]+V[1]/2, V[0]*.5+11]+([100-V[3]/2, 100-V[4]/2-12] if p[0] == 'B' else [V[0]+V[1]/2+11, V[0]+V[1]+V[4]/2+2]); d = 100-BUST/2 if side else V[0]+V[1]+BUST/2
        if p[-1] == 'L': X = [100-x for x in X]; d = 100-d
    else: X = [a+V[0]/2, e-V[1]/2, e-V[1]/2-12, a+V[0]/2+11, e-V[1]/2-24]; d = a+V[0]+BUST/2   # the decoration next to the left one
    face = lambda x: 'l' if p in ('L', 'BL') else 'r' if p in ('R', 'BR') else 'r' if x < 50 else 'l'
    return [(round(x), q, face(x)) for x, q in zip(X, D)], round(d), (round(c[0]), round(c[1]))
CROWD = ('most seats are empty, and only six or seven spectators sit on the benches', 'about fifteen spectators sit on the benches, many seats still empty', 'about thirty spectators sit in the rows of seats', 'the stands are full, row above row of spectators')   # the Colosseum's crowd grows with its tier (pt 3079)
def folk(b, t, below):   # the few small people painted at the back of a public room (pts 2336, 2593, 2599): E-0648 rooms.txt has who, its rooms.py what each people looks like; captives in the Captive Market's pens (pt 3075)
    import importlib.util as I, glob
    global G
    if 'G' not in globals():
        q = I.spec_from_file_location('guests', glob.glob(O.H+'/../E-0648-*/rooms.py')[0]); m = I.module_from_spec(q); q.loader.exec_module(m); G = {(x['b'], x['tier'], x['v'] == 'underground'): (x, m) for x in m.load()}
    if b == 'Garden' or (b, t, below) in (('Tournament Grounds', 3, True), ('Zoo', 1, True), ('Tournament Grounds', 2, False), ('Zoo', 2, False), ('Zoo', 2, True), ('Tournament Grounds', 2, True)): return ''   # none there, nor in a small den (the Zoo's burrow put them among the pens): background people are only ever far away, and a garden has no far end
    x, m = G.get((b, t, below), (None, None))
    if b == 'Captive Market' and t < 4: return 'Most pens are empty; in the others, behind the bars, only four or five captives in all sit or stand quietly, small in the picture and only part of the background: nondescript, mature, full-grown men and women between thirty and sixty years old, with plain faces, some human, some green-skinned orcs, some elves; the men are bare-chested in plain brown trousers, the women wear plain brown tunics and trousers.'
    if b == 'Colosseum' and t > 1: return f'Far at the back, {CROWD[t-1]}, small in the picture, about a quarter as tall as the pale figures in the attached picture: broad, bearded human men with grey in their hair, tall grown human women in long dresses with their hair up, heavy green-skinned orc men and women. They are only a quiet part of the background.'   # said so since round 43: the dealt cat-eared peoples came out looking young
    return re.sub(r'(?<!only )((?:three or four|five or six) )', r'only \1', x['guests']).replace('Far back, behind all five,', 'Far at the back,').replace('a small group of spectators sits on the benches', CROWD[t-1]).replace('our people', 'the pale figures in the attached picture').replace('good-looking grown adults between twenty and sixty years old', 'good-looking, mature, full-grown adults between thirty and sixty years old with grown-up faces and builds') if x and x['guests'] else ''
def row(b, t, below=False):
    r = W.rows(below)[b, t]; (big, p), z = r['big'][0], r['size']; p = 'A' if p == 'S' and r['open'] == 'far' else p; L, d, c = places(b, p, z, r['fk'], r['men'], r['open'] == 'far', any(q == 'M' for _, q in r['big'][1:])); far = r['open'] == 'far'
    r.update(space=r['space'], big=' ; '.join(x for x, _ in r['big']), focal=r['big'][0][0]+'.', second=''.join(x+'. ' for x, _ in r['big'][1:]), say='. '.join(x for x, _ in r['big'])+'.', n=len(r['big']), things=', '.join(r['things']) or 'none', clear=f'{c[0]}-{c[1]}', people=[[x, *O.SIZE[q], int(f == 'l')] for x, q, f in L], deco=[d, 78, 96 if r['fk'] else 90, 0], pos=p, z=z, where=[q for _, q in r['big']])
    r['wide'] = z == 'w' and p in ('L', 'BL', 'R', 'BR'); r['oval'] = (66, 72) if r['wide'] and p[-1] == 'R' else (34, 72) if r['wide'] else None; r['oval'] or r.pop('oval')
    if r['open'] == 'open field': r.update(open='field', out=True)
    r['win'] = not below and bool(re.search('window|wall of glass', r['space']+' '+r['big']))   # its windows show flat magenta, whatever lies behind the room (round 48)
    if (b, t) == ('Port', 4): r['open'] = 'cove'   # a cave port: the cavern all round, sea and sky only through its mouth at the back
    if (b, t) == ('Captive Yard', 4): r['mood'] = 'playful and easy, but guarded'   # their free hours: games and shows, never beds or care (pt 3214)
    if b == 'Prison' and t == 4: r['mood'] = 'grim, hard and secure'   # a dungeon is never luxurious (round 51)
    if far_mid(r): r['deco'][0:3:2] = 20, 93   # a table runs down the middle: the decoration stands close to the left one, clear of the chairs (round 49)
    r['folk'] = folk(b, t, below); r['mark'] = 'none' if far or p in 'AS' or r['open'] in ('sea', 'cove') or r['fk'] else ''; r['round'] = 'back' if p[0] == 'B' else ''; return r
def far_mid(r): return r['open'] == 'far' and r['pos'][0] == 'B' and 'M' in r['where']
def floor(r):   # which part of the floor stays empty; said once
    p = r['pos']; bare = "where they stand, bare down to the picture's bottom edge"
    if r['open'] == 'gate': return 'Keep the whole floor bare.'
    if r['fk'].startswith('bars'): return f"In front is a narrow strip of bare floor, then a wall across the whole picture with the cell's bars in it, as attached: {r['front']}. The bars are slim, nine or ten across, and run up past the top edge. The four stand behind them, on bare floor; beds and things stand along the back."
    if r['fk']: return f"Near the front, its foot close to the bottom edge of the picture, stands {r['front']}, as big as the plain block in the attached picture and just where the block is; its top is no higher than the block's, at a grown person's hip. Nothing else stands near the front: the floor there is bare from the left edge of the picture to the right edge, no stool, no table; other things stand along the back."
    if r['wide']: return f"Keep the front of the floor bare from side to side. The plain block shows the focal point's bulk, not its shape: close to us, three quarters of the picture wide, cut off by the {'right' if p[-1] == 'R' else 'left'} edge and the top."
    mark = '' if r['mark'] else " The round marks the focal point's spot, not its size."
    if far_mid(r): return f'Keep the floor on the left and right, {bare}; the middle third is for things.'
    if r['open'] == 'land' and p == 'A': return 'Keep the floor at the front bare from side to side.'
    if p == 'A' or p[0] == 'B': return f"Keep the front of the floor bare from side to side, down to the picture's bottom edge; all other things stand along the back; the focal point rises behind the figures, above their heads{', on the '+('left' if p[-1] == 'L' else 'right') if len(p) > 1 else ''}.{mark if p[0] == 'B' else ''}"
    if p == 'S': return f'Keep the middle of the floor, {bare}; the big things stand at the left and right edges.'
    a, b = map(int, r['clear'].split('-')); side = f'right {100-b}% of the floor' if a == 0 else f'left {a}% of the floor' if b == 100 else 'floor on the left and on the right'
    return f'Keep the {side}, {bare}; all other things stand along the back.{mark}'   # round 40: pots and a crate in the front corners, under people's feet
O_floor = O.floor; O.floor = lambda r: floor(r) if 'pos' in r else O_floor(r)
def fore(im, r):   # the front piece in the picture fed, over the people: plain bars in their wall, or a plain waist-high block
    if not r['fk']: return
    d = ImageDraw.Draw(im); w, h = im.size; ink = (45, 45, 45); y = lambda v: round(O.RY+v*7.2*O.Z)
    if r['fk'].startswith('bars'):
        a, b = [int(v)*w//200 for v in r['fk'].split()[1:]]; f = y(87); d.rectangle([-9, f, w+9, h+9], fill=(205, 205, 205), outline=ink, width=4); [d.rectangle([q, -9, e, f], fill=(165, 165, 165), outline=ink, width=4) for q, e in ((-9, a), (b, w+9))]; [d.rectangle([a+(b-a)*k//10-5, -9, a+(b-a)*k//10+5, f], fill=(120, 120, 120), outline=ink, width=2) for k in range(1, 10)]; d.rectangle([a, f-14, b, f], fill=(120, 120, 120), outline=ink, width=2)
    else: z = {'s': 26, 'm': 36, 'h': 50, 'w': 84}[r['fz']]; q = r['where'][min(int(r['fk'][0]), len(r['where']))-1][-1]; c = z/2 if q == 'L' else 100-z/2 if q == 'R' else 50; d.rounded_rectangle([w*(c-z/2)/100, y(56), w*(c+z/2)/100, y(94)], 14, fill=(205, 205, 205), outline=ink, width=5)
def words(x, r):   # the factions' banners are copied from a second picture, raw/pics/banners9.png (queue line: solo-x solo-x PIC:banners9)
    if re.search('heads down in the hay', r['big']): x = x.replace('No text, letters or numbers', 'The animals are ordinary farm animals drawn from life, the way a naturalist draws them: the head of each in side view or hidden in the hay, a small, plain, dark eye, a long muzzle, no expression.\n\nNo text, letters or numbers')   # the designer, 2 January 2027: nondescript, no faces
    if r.get('open') == 'field' and re.search('wall', r['space']): x = x.replace('back to the fence', 'back to the low wall').replace('beyond the fence', 'beyond the wall').replace('The fence:', 'The low wall:').replace('no walls, no roof', 'no roof, and no wall but the low one')   # 4428
    if r.get('mood') == 'playful and easy, but guarded': x = x.replace('only a railing or low wall along the back', 'only the high iron fence along the back').replace('no ceiling, roof or beams in view', 'no ceiling in view').replace(' No doors.', ' No other doors.')
    if r.get('mood') == 'grim, hard and secure': x = x.replace("rich and luxurious castle", "strong castle").replace('Richly detailed. Vibrant colors.', 'Richly detailed. Clear colors.')+'Nothing here is rich: no gold, no ornament, no polish.\n'
    return x.replace('The attached picture is only a measure.', "The second attached picture shows the nine factions' banners: copy each one's color and its mark, all nine. The first attached picture is only a measure.").replace('in the attached picture', 'in the first attached picture').replace('No text, letters or numbers, no coats of arms: banners are plain cloth.', 'No text, letters or numbers.') if 'nine factions' in r['big'] else x
if __name__ == '__main__':
    for a in sys.argv[1:]:
        b, t, *u = re.match(r'(.+) (\d)( below)?$', a).groups(); u = bool(u[0]); r = row(b, int(t), u); s = slug(b, t, u); open(f'{O.H}/prompts/solo-{s}.txt', 'w').write(words(O.text(r, int(t)), r)); o = f'{O.H}/raw/plan/solo-{s}.png'; O.mark(b, r, int(t), o)
        im = Image.open(o); fore(im, r)
        if r['fk'].startswith('bars'): O.deco(im, r)
        im.save(o); print(s, r['pos'], r['z'], r['open'], 'people', [q[0] for q in r['people']], 'bust', r['deco'][0], len(O.text(r, int(t)).split()), 'words')
