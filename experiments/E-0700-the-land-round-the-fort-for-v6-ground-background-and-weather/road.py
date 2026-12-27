"""The road behind the Gate (round 9): the Gate is flat magenta from its floor's back edge on; the road is one small picture of the panorama's, laid right behind it.
  python3 road.py plan taiga <page folder> -> raw/earth/{gate-t1,gate-t3,land-taiga,piece-taiga}.png and their prompts; then ./draw.sh each (see round9.sh)"""
import sys, json, numpy as np, earth as E; from PIL import Image, ImageDraw; from scipy import ndimage as N; H = E.H; MAG, TAN, BROWN = (255, 0, 255), (226, 190, 120), E.BROWN
S = '/mnt/work/airaider/airaider-data/experiments/E-0691-how-the-fort-s-rooms-look-in-the-finished-frame/raw/pics/solo-gate-t%d.png'; ST = json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))['rendering']
G = [752.4, 626.7, 167.1, 83.6]; Q = [216, 141.9, 1240, 620]; LINE = 619   # the Gate's room in the tall fort, and close by; where its floor ends
FORT = {'taiga': 'tall-t3'}
LOOK = {'taiga': 'short moss and grass with a few ferns, tiny purple fireweed and grey boulders with orange lichen; white birch trunks with bright leaves at both sides, dark slender spruces behind them, soft blue-green shade between the trunks far back'}
GATE = """The attached picture is a finished background of a game: the gate room of a fort. Keep it exactly as it is, but for one thing: everything beyond the gateway becomes flat magenta, #FF00FF.

The magenta that already fills the opening now comes all the way down to the back edge of the room's own floor. The strip of road, the grass and the stones behind that edge are gone. The floor of the room ends in one clean, straight edge, and right behind it is flat magenta, between the two sides of the gateway. The gateway itself, its doors, posts, spikes and walls and the whole floor in front stay as they are, in place and size.

No road, no ground, no shadow and no gradient in the magenta. No writing.
"""
LAND = """The attached game picture shows a northern land on a clear summer day. A fort that stood in its middle has been taken out. Paint only the flat magenta and the flat brown; everything else stays exactly as it is.

The flat magenta: the land and sky go on behind, joined to what is around them: the snowy mountains, the endless spruce forest and the long lake with their reflections; in front the same mossy meadow with fireweed, ferns and a loose group of white birches in the middle, about two floors of the old fort high. The flat brown: more of the same earth with its boulders.

It is wild, untouched land: no road, no path, no fort, no wall, no house, nobody, no animals, no boats, no smoke. No magenta and no flat brown is left. No writing.

""" + ST
def PIECE(n): return f"""One small piece of scenery for a game, cut out on flat magenta, #FF00FF: the start of a road, as somebody sees it who stands in the gate of a fort and looks out.

The first attached picture is the plan. The flat tan is the road, the flat green is the ground beside it and the trees behind it, the dark outline shows the gateway of the fort through which the piece will be seen, and the two people show how big a person is there. The second attached picture is the land it belongs to: paint the piece as a part of that very land, in the same colours, light and style.

- The road: pale packed earth with two soft wheel tracks and short grass between them. It starts at the bottom, as wide as the tan, in one straight level edge, where it will meet the floor of the gate. It runs away from us, gets narrower, bends gently to the right and is lost between the trees. Its rims are uneven, with grass and small stones creeping over them.
- The land: {LOOK[n]}. Beautiful, deep and inviting; it makes you want to walk out there.
- The edges: at the left, the right and the top the piece ends in loose leaves, twigs and ferns, never in a straight line, so that it melts into the land behind it. Only the bottom edge is straight.

Sizes: grass reaches a person's ankles, ferns and flowers the knees, boulders the hips; leaves are masses, never single big ones.

{ST} Textured materials, layered depth. Leave out the outline of the gateway and the two people. No fort, wall, fence, house or sign, nobody, no animals, no writing. Around the piece only flat magenta.
"""
if __name__ == '__main__':
    n = sys.argv[2]; b = FORT[n]; P = lambda k, im, t: (Image.fromarray(im).save(f'{H}/raw/earth/{k}.png'), open(f'{H}/prompts/{k}.txt', 'w').write(t), print(k, im.shape, len(t.split()), 'words'))
    for t in (1, 3): P(f'gate-t{t}', np.asarray(Image.open(S % t).convert('RGB').resize((1774, 887), Image.LANCZOS)), GATE)
    A = np.asarray(Image.open(f'{H}/../../docs/img/concept-art/hold/land/{n}.jpg').convert('RGB')).copy(); B = np.asarray(Image.open(f'{H}/raw/bare/{b}.png').convert('RGB'), int); f = ~((B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90)); f = N.binary_dilation(N.binary_fill_holes(f), iterations=5); g = E.region(b)[1]; up, dn = f.copy(), f.copy(); up[g+1:] = 0; dn[:g+1] = 0; A[up] = MAG; A[dn] = BROWN; P(f'land-{n}', A, LAND)
    im = Image.new('RGB', (1672, 941), MAG); d = ImageDraw.Draw(im); rng = np.random.default_rng(4); top = [(x, 175+40*np.sin(x/70)+rng.integers(-18, 18)) for x in range(330, 1350, 34)]; d.polygon([(250, LINE+30), (268, 470), (300, 330)]+top+[(1378, 330), (1404, 470), (1422, LINE+30)], fill=(96, 140, 84))
    y = np.linspace(LINE+30, 372, 60); u = (LINE+30-y)/(LINE+30-372); w = 500*(1-u)**1.15+26; c = 836+150*u**2.2; d.polygon([*zip(c-w/2, y)]+[*zip((c+w/2)[::-1], y[::-1])], fill=TAN)
    d.arc([501, 180, 1171, 820], 180, 360, fill=(40, 30, 30), width=7); d.line([(501, 500), (501, LINE)], fill=(40, 30, 30), width=7); d.line([(1171, 500), (1171, LINE)], fill=(40, 30, 30), width=7)
    for k, x in ((11, 392), (12, 1290)): p = Image.open(sys.argv[3] + f'/m/s{k}.webp').convert('RGBA'); h = 420; p = p.resize((round(p.width*h/p.height), h), Image.LANCZOS); im.paste(p, (x-p.width//2, LINE+18-h), p)   # the two guards, a little smaller than in the hall: they stand at its far end
    P(f'piece-{n}', np.asarray(im), PIECE(n))
