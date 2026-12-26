"""Round 8: a roof of its own design for every width, one to five columns, whole in one picture (the designer: "one big roof", "artistic or pretty", "the 5 should just not be 4 but larger").  python3 crowns.py -> raw/plan/c-<n>.png, prompts/c-<n>.txt
Page units as in roofs.py: a column is 1440 wide, x 0 = the left seam, y 0 = the top of the room. The sheet is 2172 x 724; Z = sheet pixels a unit."""
import plan as P, json; from PIL import Image, ImageDraw
H, M, W, OV = P.H, P.M, 1440, 320; SH, RAF, WALL, BEAM, POST, GLASS, STONE = (168, 150, 146), (196, 150, 96), (70, 48, 44), (176, 128, 78), (120, 80, 46), (240, 200, 90), (120, 120, 126); SW, SHH = 2172, 724
def plan(n, top):
    Z = min((SW-40)/(n*W+2*OV), (SHH-30)/(top+260)); ox, oy = SW/2/Z-n*W/2, (SHH-14)/Z-240; im = Image.new('RGB', (SW, SHH), M); d = ImageDraw.Draw(im)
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
D = {'c-5': (5, 1360, five, 'Draw the roof of a great wooden hall, alone: the finest roof of this fort, one single roof over its whole width. A long roof of weathered wooden shingles slopes down towards us, row on row, its deep eaves hanging far out at both ends on carved brackets. In the middle rises a high, proud gable of open timbers with a tall window of glowing yellow leaded glass and a carved stag\'s antlers on its peak, and close behind it a small wooden watchtower with a pointed shingle hat. Four little dormers with lit windows sit along the slopes, a slim round wooden turret with a pointed hat stands near each end, and one stubby fieldstone chimney breaks the ridge. A row of carved timbers runs along the eaves.')}
HEAD = 'The first attached picture is a plan in flat colours: it gives the place, the size and the outline of every part. The second is the finished game picture this roof belongs to: match its timber, its shingles, its light and its finish. '
FIN = ' Beautiful, lively and inviting, a rustic fairy-tale roof with a strong silhouette and rich carpentry: carved ends, neat rope lashings, a few patches of moss, warm light in the windows. The timber is clean, warm honey-brown, with bright lit edges and clear shadow sides; soft shade lies under every eave. The shingles are cool brown-grey with a pale lit edge on each row, so they stand apart from the timber.'
if __name__ == '__main__':
    T = {}
    for i, (n, top, f, w) in D.items():
        im, d, poly, rect, g = plan(n, top); f(poly, rect); im.save(f'{H}/raw/plan/{i}.png'); T[i] = dict(g, n=n); open(f'{H}/prompts/{i}.txt', 'w').write(HEAD+w+FIN+' The picture has exactly the shape of the plan, three wide to one high, and the level foot of the roof and its two ends keep their places from the plan.'+P.TAIL2)
    json.dump(T, open(f'{H}/raw/kit/crowns.json', 'w')); print(T)
