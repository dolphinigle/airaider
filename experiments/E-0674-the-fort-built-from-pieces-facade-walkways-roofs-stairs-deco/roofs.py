"""Round 7: roofs by neighbours (gable: lower on both sides; lean: one side taller; flat: both taller) for one, two and three columns, the fort's ends, and the ground round it: plans and prompts.  python3 roofs.py -> raw/plan/<id>.png, prompts/<id>.txt
Roofs are laid out in the page's own size: a column is 1440 wide, x 0 = the left seam, y 0 = the top of the room, up is negative. A roof wider than one column is drawn a column at a time, each sheet cut at an upright that stands on the seam."""
import plan as P, json; from PIL import Image, ImageDraw
H, M, W = P.H, P.M, 1440; ROOF, SH, RAF, WALL, BEAM, POST, GLASS = (0,)*3, (196, 186, 186), (196, 150, 96), (70, 48, 44), (176, 128, 78), (120, 80, 46), (240, 200, 90)
F = P.F; EAVE = (-140, 78)
F.crop((60, 180, 500, 962)).resize((941, 1672), Image.LANCZOS).save(H + '/raw/plan/look-side.png')
F.crop((735, 5, 1285, 315)).resize((1672, 941), Image.LANCZOS).save(H + '/raw/plan/look-crown.png')
# the roof line of each roof, left to right
LINE = {'gable-1': [EAVE, (720, -470), (1580, 78)], 'gable-2': [EAVE, (1440, -640), (3020, 78)], 'gable-3': [EAVE, (1300, -290), (2160, -720), (3020, -290), (4460, 78)],
        'lean-1': [(0, -430), (1580, 78)], 'lean-2': [(0, -560), (3020, 78)], 'lean-3': [(0, -640), (4460, 78)]}
def y_at(r, x):
    L = LINE[r]
    for (a, b), (c, d) in zip(L, L[1:]):
        if a <= x <= c: return b+(d-b)*(x-a)/(c-a)
def section(d, r, col, oy, flip=False):   # one column of a roof onto a sheet, its left seam at sheet x `ox`, the room's top at sheet y `oy`
    L = LINE[r]; n = int(r[-1]); ox = 116 if 0 < col < n-1 or (n > 1 and col == 0 and r[0] == 'l') else 180 if (col == 0 and r[0] == 'g' and n > 1) else 52 if n > 1 or r[0] == 'l' else 116
    X = lambda x: ox+x-col*W; Y = lambda y: oy+y; hi = max(L[0][0], 0)
    pts = [(X(x), Y(y)) for x, y in L]; low = lambda k: [(x, y+k) for x, y in pts]
    a, b = 0, n*W; mid = [p for p in L if a < p[0] < b]; tops = [(X(a), Y(y_at(r, a)))]+[(X(x), Y(y)) for x, y in mid]+[(X(b), Y(y_at(r, b)))]
    d.polygon(tops+[(X(b), Y(46)), (X(a), Y(46))], fill=WALL)
    for c in range(n):   # a window where there is height for it
        m = c*W+W/2
        for m in ([m] if r != 'lean-1' else [W*.3]):
            h = -y_at(r, m)-60
            if h > 200: w = 150 if h < 300 else 190; k = min(h-60, 230); d.pieslice((X(m-w), Y(-k-20), X(m+w), Y(k-20)), 180, 360, fill=GLASS)
    for c in range(n+1):
        if 0 < c < n or (c == 0 and r[0] == 'l'): x = c*W+(30 if c == 0 else 0); d.rectangle((X(x-32), Y(y_at(r, c*W or 1)), X(x+32), Y(46)), fill=POST)
        if c < n:
            for q in ((.25, .75) if r != 'gable-1' else (.25, .5, .75)):
                x = (c+q)*W
                if -y_at(r, x) > 130: d.rectangle((X(x-22), Y(y_at(r, x)), X(x+22), Y(0)), fill=POST)
    if r == 'gable-3': d.rectangle((X(2160-22), Y(-700), X(2160+22), Y(-250)), fill=POST)
    d.rectangle((X(a-(40 if r[0] == 'g' else 0)), Y(0), X(b+40), Y(46)), fill=BEAM); d.polygon(low(24)+low(72)[::-1], fill=RAF); d.polygon(pts+low(26)[::-1], fill=SH)
    return ox
PART = 'Draw {} of this fort, alone, seen end-on, in the same make as the roof in the second picture: a slim roof edge with a thin line of pale shingle ends on top of a clean rafter, open timber uprights on a level beam at the foot, and close behind them a dark brown plank wall{}. Neat pale rope lashings where the timbers meet{}.'
WIN = ' with a half-round window of warm yellow leaded glass'; TIP = ', and a short pointed post top at the peak'; OFF = ' Where the plan touches the side of the picture, the roof simply runs on out of the picture there.'
S = {   # sheet: (look, [(roof, column, y of the room's top)], words)
 'r-gable-1': ('crown', [('gable-1', 0, 700)], PART.format('the pointed gable roof', WIN+' in the middle', TIP)),
 'r-gable-2': ('crown', [('gable-2', 0, 780)], PART.format('the left half of a wide gable roof', WIN, TIP)+' It climbs from the eave at the lower left to its peak at the right side.'+OFF),
 'r-gable-3m': ('crown', [('gable-3', 1, 830)], PART.format('the high middle of a very wide gable roof', WIN+' in the middle', TIP)+OFF),
 'r-lean-1': ('crown', [('lean-1', 0, 690)], PART.format('a lean-to roof', WIN, '')+' It slopes down in one straight line from the upper left, where it leans on a taller wall that is not drawn, to its eave at the lower right.'),
 'r-lean-2a': ('crown', [('lean-2', 0, 780)], PART.format('the upper half of a long lean-to roof', WIN, '')+' It slopes gently down in one straight line from the upper left, where it leans on a taller wall that is not drawn, to the right.'+OFF),
 'r-lean-3a': ('crown', [('lean-3', 0, 830)], PART.format('the upper part of a very long lean-to roof', WIN, '')+' It slopes gently down in one straight line from the upper left, where it leans on a taller wall that is not drawn, to the right.'+OFF),
 'r-low-1': ('crown', [('gable-3', 0, 385), ('lean-3', 1, 870)], PART.format('two separate parts of long low roofs, one above the other,', ' with a window as in the plan', '')+' The upper one climbs to the right from its eave at the left; the lower one slopes down to the right.'+OFF),
 'r-low-2': ('crown', [('lean-2', 1, 360), ('lean-3', 2, 790)], PART.format('two separate low ends of long lean-to roofs, one above the other,', '', '')+' Both slope gently down to the right, to their eaves.'+OFF)}
def out(i, im, words, head=P.HEAD2): im.save(f'{H}/raw/plan/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write(head+words+P.FIN*(not i.startswith('g-'))+f' The picture has exactly the shape of the plan, {"nine wide to sixteen high" if im.height > im.width else "sixteen wide to nine high"}, and every piece keeps its height and its slope from the plan.'+P.TAIL2)
def roofs():
    T = {}
    for i, (look, parts, w) in S.items():
        im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im); T[i] = [(r, c, section(d, r, c, y), y) for r, c, y in parts]; out(i, im, w)
    json.dump(T, open(H + '/raw/kit/roofs.json', 'w'))
# the fort's left corner, from its top to its footing, with the pieces that close a walkway and a rail: a portrait sheet at the page's own size; post middle at x 640, the walkway's top at 800, the room's top at 330, the ground at 1590
def side():
    im = Image.new('RGB', (941, 1672), M); d = ImageDraw.Draw(im); R = lambda *q: d.rectangle(q[:4], fill=q[4]); A, B, C, L = P.A, P.B, P.C, P.PALE
    for x, t, w in ((548, 60, 62), (640, 100, 80), (735, 150, 50), (800, 180, 50), (865, 170, 50)): d.polygon([(x-w/2, 330 if w == 50 else t+110), (x-w/2, t+80), (x, t), (x+w/2, t+80), (x+w/2, 330 if w == 50 else t+110)], fill=(214, 170, 116))
    R(517, 150, 579, 1420, C); R(600, 190, 680, 1420, A); R(470, 330, 941, 376, B); R(594, 316, 686, 390, L)
    R(440, 763, 941, 801, (190, 184, 194)); R(440, 801, 941, 873, B); R(594, 790, 686, 884, L); d.polygon([(517, 960), (517, 900), (470, 873), (440, 873)], fill=C); R(594, 560, 686, 600, L); R(594, 1200, 686, 1240, L)
    d.polygon([(680, 990), (680, 1040), (860, 873), (810, 873)], fill=C); R(505, 1420, 585, 1500, P.D); R(588, 1420, 694, 1500, P.D); R(485, 1500, 590, 1590, P.D); R(575, 1500, 710, 1590, P.D)
    R(110, 60, 190, 330, A); d.polygon([(110, 130), (150, 60), (190, 130)], fill=(214, 170, 116)); R(104, 200, 196, 260, L); d.rectangle((110, 60, 109, 60)); 
    R(90, 560, 330, 598, (190, 184, 194)); R(90, 598, 330, 670, B); d.polygon([(330, 840), (330, 780), (170, 670), (120, 670)], fill=C)
    R(110, 1290, 230, 1590, A); R(98, 1262, 242, 1296, L)
    d.polygon([(110, 129), (110, 58), (150, 58)], fill=M); d.polygon([(190, 129), (190, 58), (150, 58)], fill=M)
    out('side', im, 'On the right, draw the left outer corner of this fort, alone, from top to bottom: two posts side by side, the outer one slimmer, rising into sharpened stakes with pale fresh-cut points; a beam and, lower down, a walkway of pale grey planks on a honey-brown beam that come from the right and stick out a little past the posts, the walkway\'s end resting on a small bracket; at the bottom both posts stand on footings of neat grey dressed stones. Pale rope lashings bind the posts where the beams cross them. The beam and the walkway run off the right side of the picture. On the left, three small separate pieces, none touching another, from top to bottom: a pointed post top with one rope lashing; the short end of the same walkway sticking out to the left on a slanting bracket; a short square post with a flat pale cap.')
# the ground round the fort: the pit's side with its lip of turf, rock lower down, the lowest floor's front, level strips, what stands outside
F.crop((0, 655, 270, 1135)).resize((941, 1672), Image.LANCZOS).save(H + '/raw/plan/look-rock.png'); F.crop((0, 1130, 720, 1533)).resize((1672, 941), Image.LANCZOS).save(H + '/raw/plan/look-floor.png')
ROCK, TURF = (110, 78, 82), (120, 170, 60)
def ground():
    import random; R = random.Random(3); p = lambda im: ImageDraw.Draw(im); new = lambda w=1672, h=941: Image.new('RGB', (w, h), M)
    edge = lambda x, y0, y1, n, k: [(x+R.randint(-k, k), y0+(y1-y0)*j/n) for j in range(n+1)]
    im = new(941, 1672); d = p(im); d.polygon([(0, 200)]+edge(600, 200, 1672, 9, 26)+[(0, 1672)], fill=ROCK); d.polygon([(0, 120), (300, 110), (620, 130), (680, 170), (640, 235), (420, 290), (200, 330), (0, 300)], fill=TURF)
    out('g-rim1', im, 'Draw the ground on the left side of a pit, cut open and seen straight on, as at the left of the second picture: a thick lip of fresh spring turf along the top hangs over the edge, with a few small flowers and thin roots dangling under it, and below it big rounded boulders of greyish mauve rock, each with a lit face and a clear shadow side, dark cracks between them, a tuft of grass here and there. They fill the left side to the border of the picture; the right side is empty magenta.')
    im = new(941, 1672); p(im).polygon([(0, 0)]+edge(600, 0, 1672, 9, 26)+[(0, 1672)], fill=ROCK)
    out('g-rim2', im, 'Draw the rock on the left side of a deep pit, cut open and seen straight on, as at the left of the second picture: big rounded boulders of greyish mauve rock, each with a lit face and a clear shadow side, dark cracks between them, one or two small tufts of grass. The boulders fill the left side from the top of the picture to the bottom and to its left border; the right side is empty magenta.')
    im = new(); p(im).polygon([(0, 941)]+[(x, 270+R.randint(-34, 34)) for x in range(0, 1800, 120)]+[(1672, 941)], fill=ROCK)
    out('g-floor', im, 'Draw the rocky ground under a pit\'s floor, cut open and seen straight on: a level row of low rounded boulder tops along its upper edge, and under it more big rounded boulders of greyish mauve rock, each with a lit face and a clear shadow side, dark cracks between them. The rock fills the picture from the plan\'s edge down to the bottom and to both sides, evenly; above it is empty magenta.')
    im = new(); p(im).rectangle((0, 0, 1672, 941), fill=ROCK)
    out('g-rock', im, 'Draw only rock, cut open and seen straight on, as at the left of the second picture, filling the whole picture to every border: rounded boulders of greyish mauve rock of many sizes, each with a lit face and a soft shadow side, dark cracks and a little packed earth between them, evenly spread, evenly lit, calm, with no opening, no grass and no timber.')
    im = new(); d = p(im)
    for y in (70, 250): d.rectangle((0, y, 1672, y+110), fill=(176, 172, 176))
    for y in (480, 720): d.rectangle((0, y+50, 1672, y+130), fill=TURF)
    out('g-strips', im, 'Draw four long level strips, one above the other, each running off both sides of the picture and the same all along. The upper two are the edge of a stone walkway: one row of wide, pale grey dressed flagstones with a bright lit top edge, a clear front face and a little moss in the joints. The lower two are turf: fresh spring grass with small white and pink flowers standing up along the top, its lower edge uneven, with short hanging blades and thin roots.')
    im = new(); d = p(im); d.rectangle((60, 90, 800, 440), fill=A_); d.polygon([(900, 440), (900, 250), (1080, 140), (1260, 250), (1260, 440)], fill=TURF); d.rectangle((1360, 130, 1610, 440), fill=A_)
    d.rectangle((60, 640, 520, 880), fill=TURF); d.rectangle((620, 560, 960, 880), fill=B_); d.rectangle((1060, 620, 1610, 880), fill=B_)
    out('g-out', im, 'Draw six separate things that stand on the grass outside this fort, each alone, standing on a level foot with a little grass, none touching another, each filling its own area of the plan. Top row: a wide length of palisade, sharpened upright logs bound together, with flowers in the grass at its foot; a round leafy bush with small pink blossoms; a narrow length of the same palisade. Bottom row: a low clump of long grass and pink and white flowers; a neat stack of cut firewood under a little shingle roof; a low wooden fence of three posts and two rails.')
A_, B_ = P.A, P.B
# flat roofs between two taller columns: four bays a sheet, the room's top at these heights
FLAT = {'r-flat-1': (('flat-1', 0, 200), ('flat-2', 0, 425), ('flat-2', 1, 650), ('flat-3', 0, 875)), 'r-flat-2': (('flat-3', 1, 300), ('flat-3', 2, 560))}
def flats():
    T = json.load(open(H + '/raw/kit/roofs.json'))
    for i, parts in FLAT.items():
        im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im); T[i] = []
        for r, c, y in parts:
            T[i].append((r, c, 116, y)); n = int(r[-1])
            for k, x in enumerate(range(-20, 1672, 58)):
                t = 120 if (r, c) != ('flat-3', 1) else 100; h = t+(18 if k % 3 == 1 else 0); d.polygon([(x, y-30), (x, y-h+34), (x+25, y-h), (x+50, y-h+34), (x+50, y-30)], fill=(214, 170, 116))
            if r == 'flat-2': cx = 116+(W if c == 0 else 0); d.polygon([(cx-420, y-40), (cx, y-165), (cx+420, y-40)], fill=SH); d.polygon([(cx-340, y-30), (cx, y-130), (cx+340, y-30)], fill=RAF)
            if (r, c) == ('flat-3', 1): d.polygon([(836-560, y-30), (836, y-225), (836+560, y-30)], fill=SH); d.polygon([(836-490, y-20), (836, y-190), (836+490, y-20)], fill=RAF); d.polygon([(836-380, y-6), (836, y-140), (836+380, y-6)], fill=WALL)
            d.rectangle((0, y-34, 1672, y), fill=SH); d.rectangle((0, y, 1672, y+46), fill=BEAM)
        out(i, im, f'Draw {"four" if len(parts) == 4 else "two"} long level flat roofs of this fort, one above the other, each running off both sides of the picture: a clean beam along the bottom, one row of pale shingles lying on it, and behind them an even row of sharpened stakes with pale fresh-cut points. '+('In the second and the third a low shingled gable rises at one side, running off the picture there.' if len(parts) == 4 else 'In the middle of the upper one stands a low open gable with a dark plank wall in it.'))
    json.dump(T, open(H + '/raw/kit/roofs.json', 'w'))
def ban():
    im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im); N = (44, 62, 140); R = lambda *q: d.rectangle(q[:4], fill=q[4])
    R(100, 60, 140, 880, A_); R(420, 60, 460, 880, A_); R(60, 110, 500, 144, B_); d.polygon([(160, 144), (400, 144), (400, 600), (280, 520), (160, 600)], fill=N)
    R(640, 60, 664, 880, A_); R(560, 100, 800, 124, B_); d.polygon([(680, 124), (790, 124), (790, 420), (735, 370), (680, 420)], fill=N)
    d.polygon([(900, 80), (1160, 80), (1160, 130), (1030, 470), (900, 130)], fill=N); R(1260, 100, 1600, 420, A_); R(900, 560, 1230, 880, A_); R(1320, 520, 1560, 880, A_)
    out('g-ban', im, 'Draw six separate pieces for this fort, each alone, none touching another, each filling its own area of the plan. Left: a long royal-blue banner with a white leaping stag and a swallowtail end, hung from a crossbar lashed between two tall poles with short pointed tops. Next: a tall thin pole with a short crossbar and a small blue banner with the same white stag. Top middle: a blue heraldic shield with the white stag and an iron rim. Top right: a round wooden dovecote-like little lookout box with a shingle hat. Bottom middle: a stubby chimney of rough grey fieldstone with a flat cap. Bottom right: a weathercock of black iron, a rooster on an arrow, on a short wooden post.')
if __name__ == '__main__': roofs(); side(); ground(); flats(); ban(); print(len(S)+10)
