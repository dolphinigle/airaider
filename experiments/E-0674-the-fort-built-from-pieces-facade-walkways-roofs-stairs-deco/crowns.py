"""Round 8: a roof of its own design for every width, one to five columns, whole in one picture (the designer: "one big roof", "artistic or pretty", "the 5 should just not be 4 but larger").  python3 crowns.py -> raw/plan/c-<n>.png, prompts/c-<n>.txt
Page units as in roofs.py: a column is 1440 wide, x 0 = the left seam, y 0 = the top of the room. The sheet is 2172 x 724; Z = sheet pixels a unit."""
import plan as P, json; from PIL import Image, ImageDraw
H, M, W, OV = P.H, P.M, 1440, 320; SH, RAF, WALL, BEAM, POST, GLASS, STONE = (168, 150, 146), (196, 150, 96), (70, 48, 44), (176, 128, 78), (120, 80, 46), (240, 200, 90), (120, 120, 126); SW, SHH = 2172, 724
def plan(n, top, size=(2172, 724), wide=None):
    SW, SHH = size; Z = min((SW-40)/(wide or n*W+2*OV), (SHH-30)/(top+260)); ox, oy = SW/2/Z-n*W/2, (SHH-14)/Z-240; im = Image.new('RGB', (SW, SHH), M); d = ImageDraw.Draw(im)
    X = lambda p: [((x+ox)*Z, (y+oy)*Z) for x, y in p]; poly = lambda c, *p: d.polygon(X(p), fill=c); rect = lambda c, a, b, e, f: poly(c, (a, b), (e, b), (e, f), (a, f)); return im, d, poly, rect, dict(z=Z, ox=ox, oy=oy)
def gable(poly, rect, c, hw, peak, foot=46, win=1):
    k = (foot-peak)/hw; poly(WALL, (c-hw+60, foot), (c, peak+60), (c+hw-60, foot)); w = hw*.26
    if win: h = min(-peak*.5, w*1.5); rect(GLASS, c-w, -40-h*.5, c+w, -40); poly(GLASS, *[(c+w*x, -40-h*.5-w*y) for x, y in ((-1, 0), (-.92, .38), (-.7, .71), (-.38, .92), (0, 1), (.38, .92), (.7, .71), (.92, .38), (1, 0))])
    rect(POST, c-26, peak, c+26, peak+150); poly(RAF, (c-hw, foot+10), (c, peak+26), (c+hw, foot+10), (c+hw, foot+70), (c, peak+88), (c-hw, foot+70)); poly(SH, (c-hw-30, foot+16), (c, peak), (c+hw+30, foot+16), (c+hw, foot+40), (c, peak+34), (c-hw, foot+40))
def dormer(poly, rect, c, y, w=190, h=250): rect(WALL, c-w*.72, y-h*.5, c+w*.72, y); rect(GLASS, c-w*.36, y-h*.48, c+w*.36, y-26); poly(SH, (c-w, y-h*.42), (c, y-h), (c+w, y-h*.42), (c+w, y-h*.42+36), (c, y-h+44), (c-w, y-h*.42+36))
def turret(poly, rect, c, y, w=150, h=330, hat=300): rect(RAF, c-w, y-h, c+w, y); rect(GLASS, c-w*.35, y-h*.72, c+w*.35, y-h*.3); poly(SH, (c-w-70, y-h+16), (c, y-h-hat), (c+w+70, y-h+16)); rect(POST, c-8, y-h-hat-60, c+8, y-h-hat+20)
def slope(poly, rect, n, ridge, hip=620):
    R = n*W; poly(SH, (-OV, 70), (hip-OV, ridge), (R-hip+OV, ridge), (R+OV, 70)); rect(BEAM, hip-OV-30, ridge-22, R-hip+OV+30, ridge+18)
def foot(poly, rect, n): rect(BEAM, -40, 40, n*W+40, 86); poly(RAF, (-OV, 60), (n*W+OV, 60), (n*W+OV, 96), (-OV, 96)); [poly(POST, (x, 215), (x+s*22, 235), (x+s*215, 96), (x+s*165, 96)) for x, s in ((-40, -1), (n*W+40, 1))]
def five(poly, rect):
    slope(poly, rect, 5, -430); [turret(poly, rect, c, -300, 150, 360, 290) for c in (520, 6680)]; rect(STONE, 5060, -690, 5230, -300); rect(WALL, 3390, -1010, 3810, -560); turret(poly, rect, 3600, -640, 200, 370, 290); [dormer(poly, rect, c, -70) for c in (1180, 1900, 5300, 6020)]; foot(poly, rect, 5); gable(poly, rect, 3600, 1290, -800)
# round 12: the other widths, and the roofs beside taller columns: l = a taller column on the left (mirrored for the right), v = taller columns on both sides
def run(poly, rect, n, ridge, l, r, hip=560):   # a slope towards us; an open end has a hip and an eave, a leaning end stops at the taller column's wall
    R = n*W; a, b = (-OV, hip-OV) if l else (-30, -30), (R+OV, R-hip+OV) if r else (R+30, R+30); poly(SH, (a[0], 70), (a[1], ridge), (b[1], ridge), (b[0], 70)); rect(BEAM, a[1]-(30 if l else 0), ridge-22, b[1]+(30 if r else 0), ridge+18)
def base(poly, rect, n, l, r):
    R = n*W; x0, x1 = -OV if l else -30, R+OV if r else R+30; rect(BEAM, -40 if l else -30, 40, R+40 if r else R+30, 86); poly(RAF, (x0, 60), (x1, 60), (x1, 96), (x0, 96))
    for x, s, k in ((-40, -1, l), (R+40, 1, r)):
        if k: poly(POST, (x, 215), (x+s*22, 235), (x+s*215, 96), (x+s*165, 96))
def one(p, q): base(p, q, 1, 1, 1); gable(p, q, 720, 1040, -800); 
def two(p, q): run(p, q, 2, -400, 1, 1); q(STONE, 2360, -640, 2530, -330); dormer(p, q, 2060, -60, 220, 300); base(p, q, 2, 1, 1); gable(p, q, 960, 1000, -800)
def three(p, q): run(p, q, 3, -420, 1, 1); q(WALL, 2030, -900, 2290, -560); turret(p, q, 2160, -640, 150, 240, 260); [dormer(p, q, c, -60, 210, 290) for c in (560, 3760)]; base(p, q, 3, 1, 1); gable(p, q, 2160, 1130, -780)
def four(p, q): run(p, q, 4, -430, 1, 1); q(STONE, 5180, -660, 5350, -330); turret(p, q, 2880, -330, 190, 480, 340); dormer(p, q, 2880, -60, 200, 260); base(p, q, 4, 1, 1); [gable(p, q, c, 960, -760) for c in (1180, 4580)]
def l1(p, q): run(p, q, 1, -360, 0, 1); dormer(p, q, 700, -50, 260, 330); base(p, q, 1, 0, 1)
def l2(p, q): run(p, q, 2, -390, 0, 1); q(STONE, 2080, -620, 2240, -320); dormer(p, q, 620, -60, 210, 290); base(p, q, 2, 0, 1); gable(p, q, 1660, 640, -560)
def l3(p, q): run(p, q, 3, -400, 0, 1); q(STONE, 700, -620, 860, -330); [dormer(p, q, c, -60, 210, 290) for c in (560, 1240, 3740)]; base(p, q, 3, 0, 1); gable(p, q, 2560, 860, -680)
def l4(p, q): run(p, q, 4, -410, 0, 1); q(STONE, 1500, -640, 1660, -340); turret(p, q, 5080, -290, 150, 350, 290); [dormer(p, q, c, -60, 210, 290) for c in (640, 1300, 4480)]; base(p, q, 4, 0, 1); gable(p, q, 2880, 980, -700)
def v1(p, q): run(p, q, 1, -340, 0, 0); dormer(p, q, 720, -50, 270, 330); base(p, q, 1, 0, 0)
def v2(p, q): run(p, q, 2, -370, 0, 0); q(STONE, 1360, -600, 1520, -300); [dormer(p, q, c, -60, 230, 300) for c in (760, 2120)]; base(p, q, 2, 0, 0)
def v3(p, q): run(p, q, 3, -380, 0, 0); q(STONE, 3100, -610, 3260, -310); [dormer(p, q, c, -60, 220, 290) for c in (640, 3680)]; base(p, q, 3, 0, 0); gable(p, q, 2160, 760, -600)
SL = 'A roof of weathered wooden shingles slopes down towards us, row on row. '; EV = ' Its deep eaves hang far out at both ends on carved brackets.'; EL = ' On the right its deep eave hangs far out on a carved bracket. On the left the roof stops in one clean straight upright cut: there it meets the wall of a taller tower, which is not drawn.'; EB = ' At both sides the roof stops in one clean straight upright cut: there it meets the walls of two taller towers, which are not drawn.'
A2, A3, A1 = (1774, 887), (2172, 724), (1672, 941)
D = {'c-5': (5, 1360, five, 'Draw the roof of a great wooden hall, alone: the finest roof of this fort, one single roof over its whole width. A long roof of weathered wooden shingles slopes down towards us, row on row, its deep eaves hanging far out at both ends on carved brackets. In the middle rises a high, proud gable of open timbers with a tall window of glowing yellow leaded glass and a carved stag\'s antlers on its peak, and close behind it a small wooden watchtower with a pointed shingle hat. Four little dormers with lit windows sit along the slopes, a slim round wooden turret with a pointed hat stands near each end, and one stubby fieldstone chimney breaks the ridge. A row of carved timbers runs along the eaves.'),
 'c-1': (1, 960, one, 'Draw the roof of a slim wooden tower, alone: one steep, proud gable of open timbers with a tall window of glowing yellow leaded glass, a shingle roof edge, and a carved bird on its peak.'+EV, A1),
 'c-2': (2, 1000, two, 'Draw the roof of a small wooden lodge, alone, one single roof. '+SL+'On the left half rises a steep gable of open timbers with a glowing yellow leaded window and crossed carved ends at its peak; on the right half sit one large dormer with a lit window and a stubby fieldstone chimney.'+EV, A2),
 'c-3': (3, 1200, three, 'Draw the roof of a wooden hall, alone, one single roof. '+SL+'In the middle rises a high gable of open timbers with a glowing yellow leaded window, and close behind its peak a small open bell tower with a bronze bell and a pointed shingle hat. A dormer with a lit window sits on the slope at each side.'+EV, A3),
 'c-4': (4, 1220, four, 'Draw the roof of a large wooden hall, alone, one single roof. '+SL+'Two matching steep gables of open timbers with glowing yellow leaded windows rise from it, one at each side, with carved wolf heads on their peaks; between them stands a round wooden lookout turret with a tall pointed shingle hat, a small lit dormer below it. One stubby fieldstone chimney breaks the ridge.'+EV, A3),
 'l-1': (1, 480, l1, 'Draw the low roof of a small wooden annex, alone. '+SL+'One wide dormer with a glowing yellow leaded window sits in its middle.'+EL, A1),
 'l-2': (2, 700, l2, 'Draw the low roof of a wooden side wing, alone. '+SL+'It carries one small gable of open timbers with a glowing yellow leaded window, one dormer with a lit window, and a stubby fieldstone chimney.'+EL, A2),
 'l-3': (3, 820, l3, 'Draw the low roof of a long wooden side wing, alone. '+SL+'It carries one broad gable of open timbers with a glowing yellow leaded window and crossed carved ends, three dormers with lit windows, and a stubby fieldstone chimney.'+EL, A3),
 'l-4': (4, 960, l4, 'Draw the low roof of a very long wooden side wing, alone. '+SL+'It carries one broad gable of open timbers with a glowing yellow leaded window, three dormers with lit windows, a stubby fieldstone chimney, and near its right end a slim round turret with a pointed shingle hat.'+EL, A3),
 'v-1': (1, 480, v1, 'Draw the low roof between two towers of a wooden fort, alone. '+SL+'One wide dormer with a glowing yellow leaded window sits in its middle.'+EB, A1),
 'v-2': (2, 700, v2, 'Draw the low roof between two towers of a wooden fort, alone. '+SL+'Two dormers with glowing yellow leaded windows sit on it, and a stubby fieldstone chimney stands between them.'+EB, A2),
 'v-3': (3, 760, v3, 'Draw the low roof between two towers of a wooden fort, alone. '+SL+'In the middle rises one small gable of open timbers with a glowing yellow leaded window, a lit dormer sits at each side, and a stubby fieldstone chimney breaks the ridge.'+EB, A3)}
HEAD2 = 'The first attached picture is a plan in flat colours: it gives the place, the size and the outline of every part. The second is the finished roof of the great hall of the same fort: this is another roof by the same builder and the same painter, in the same timber, shingles, light and finish, with its own design. '
RATIO = {A1: 'sixteen wide to nine high', A2: 'two wide to one high', A3: 'three wide to one high'}
HEAD = 'The first attached picture is a plan in flat colours: it gives the place, the size and the outline of every part. The second is the finished game picture this roof belongs to: match its timber, its shingles, its light and its finish. '
FIN = ' Beautiful, lively and inviting, a rustic fairy-tale roof with a strong silhouette and rich carpentry: carved ends, neat rope lashings, a few patches of moss, warm light in the windows. The timber is clean, warm honey-brown, with bright lit edges and clear shadow sides; soft shade lies under every eave. The shingles are cool brown-grey with a pale lit edge on each row, so they stand apart from the timber.'
if __name__ == '__main__':
    T = {}
    for i, (n, top, f, w, *z) in D.items():
        z = z[0] if z else A3; im, d, poly, rect, g = plan(n, top, z); f(poly, rect); im.save(f'{H}/raw/plan/{i}.png'); T[i] = dict(g, n=n); open(f'{H}/prompts/{i}.txt', 'w').write((HEAD if i == 'c-5' else HEAD2)+w+FIN+f' The picture has exactly the shape of the plan, {RATIO[z]}, and the level foot of the roof and its two ends keep their places from the plan.'+P.TAIL2)
    json.dump(T, open(f'{H}/raw/kit/crowns.json', 'w')); print(T)
