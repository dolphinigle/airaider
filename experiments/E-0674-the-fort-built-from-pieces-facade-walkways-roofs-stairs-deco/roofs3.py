"""Round 31: every roof of a tier its own idea (the designer: one finished roof as the example made them samey).  python3 roofs3.py <tier> [ids] -> raw/plan/t3-<id>s.png (only slope, foot and chimney), prompts, raw/queue-t3-roofs.txt
The look is the tier's accepted castle picture, never a finished roof. D: tier -> roof -> (height of the ridge, what this roof is). Write a new table for each tier from its own picture, side by side, so that no two lead with the same thing."""
import sys, json, tiers as T, crowns as R; from PIL import Image
H = T.H; CH = 'A tall grey stone chimney stands where the plan shows it.'
D = {3: {
 'c-1': (-240, 'the top of a slim square tower: a battlement of grey stone with a tiny pointed stone turret at each corner, a low slate cap behind it and one tall blue flag on a pole'),
 'c-2': (-640, f'a steep slate roof cut flat at the top, with a row of iron finials along its flat ridge and one large stone gable window in its middle. {CH}'),
 'c-2b': (-380, 'a low slate roof with one small gable window, and at its right end a stout round battlement tower of grey stone, twice as high, flying a large blue flag'),
 'c-3': (-420, 'a long slate roof with three stone gables side by side, their edges stepped like stairs, the middle one the largest, each with a tall pointed window'),
 'c-3b': (-420, f'a slate roof with one tall square bell tower of grey stone near its left end, open arches at the top with a dark iron bell in them and a steep pointed slate cap. {CH}'),
 'c-4': (-400, f'a slate roof lying behind a long stone battlement, with a strong square battlement tower at its left end and a slim round turret with a pointed cap at its right end. {CH}'),
 'c-4b': (-560, 'a high, steep slate roof with five tall narrow gable windows in one even row and iron cresting along the whole ridge. Two tall grey stone chimneys stand where the plan shows them'),
 'c-5': (-430, f'the finest roof of the castle: from its middle rises a great square keep of grey stone with battlements, four corner turrets with pointed slate caps and a large blue flag; two broad stone gables stand far out at the sides. {CH}'),
 'c-5b': (-430, f'like the roof of a cathedral: a great stone gable in the middle with a round rose window of blue leaded glass, a tall slender spire of slate at each side of it, and slim stone buttresses and pinnacles along the slopes. {CH}'),
 'l-1': (-330, 'a plain slate slope with one wide low window under a gently curved slate brow'),
 'l-2': (-380, f'a slate slope behind a low stone battlement, with a carved stone stag standing proudly on the wall in the middle. {CH}'),
 'l-2b': (-400, 'a slate slope whose middle is one large sloping skylight of leaded glass in a dark iron frame, warmly lit from within'),
 'l-3': (-420, f'a slate slope with a gallery of small pointed stone arches running along it, lamplight behind the arches. {CH}'),
 'l-3b': (-400, f'a slate slope with a stout round tower of grey stone near its right end, under a tall pointed slate cap with a ring of little lit windows. {CH}'),
 'l-4': (-410, f'a long slate slope with two stone gables of different size, the large one left of the middle and the small one near the right end, and climbing ivy on the large one. {CH}'),
 'l-4b': (-400, f'a long slate slope with six small round windows in stone rings in one row, and a square battlement tower with a blue flag at its right end. {CH}'),
 'v-1': (-330, 'a plain slate slope with one round window in a carved stone ring'),
 'v-2': (-360, f'a slate slope with one broad stone gable left of the middle, its edges stepped like stairs. {CH}'),
 'v-2b': (-360, 'a slate slope with a little stone balcony in the middle, in front of a lit pointed double door, with flower pots on its railing'),
 'v-3': (-380, f'a slate slope with a small eight-sided lantern house of leaded glass and iron on the ridge in the middle, glowing, under a pointed slate cap. {CH}'),
 'v-3b': (-340, 'a slate slope behind a long low stone battlement overgrown with a little ivy, with four narrow lit arrow windows in it')}}
DEC = 'It is very pretty and richly decorative, a roof players fall in love with. '
def make(t, only=()):
    T.T = t; T.looks(t); k = T.C[t]; Q = []; p = f't{t}-'; f = f'{H}/raw/kit/crowns.json'; G = json.load(open(f)); ch = json.load(open(f'{H}/raw/kit/chim.json')); R.SH, R.RAF, R.BEAM, R.POST, R.STONE = k['roof'], k['coping'], k['coping'], k['iron'], k['up'][3]
    for i, (ridge, what) in D[t].items():
        if only and i not in only: continue
        n, top, _, _, *z = R.D[i]; im, d, poly, rect, g = R.plan(n, top, z[0] if z else R.A3); l, r = i[0] == 'c', i[0] in 'cl'; R.run(poly, rect, n, ridge, l, r, 300 if n == 1 else 560)
        if 'himney' in what: [rect(R.STONE, x-90, ridge-250, x+90, ridge+90) for x in ch.get(i, [])]
        R.base(poly, rect, n, l, r); G[p+i] = dict(g, n=n); im.save(f'{H}/raw/plan/{p}{i}.png'); w = {'c': 'the roof of a wide house' if n > 1 else 'the roof of a slim tower', 'l': 'the low roof of a side wing', 'v': 'the low roof between two towers'}[i[0]]
        T.save(t, f'{p}{i}s', im, f'Draw {w} of {k["fort"]}, alone, with {k["foot"]} along its foot. It is {what.rstrip(".")}. It is all one roof, of {k["roofs"]} laid row on row. Lit glass is warm yellow.'+T.EV[i[0]]+' '+DEC+T.PRE.format(**T.one_).split('. ', 1)[1], f'look{t}-castle', Q,
          'The first attached picture is only a rough plan in flat colours: the level foot, the two ends and the slope keep their places from it. What rises above the slope is not drawn there and is yours to design; it may reach up almost to the top of the picture. The second is the castle this roof is for: match its stone, its slate, its colours and its way of building; it shows the castle in winter, and here the roof is free of snow. ', T.SPRITE)
    json.dump(G, open(f, 'w')); return Q
if __name__ == '__main__': t = int(sys.argv[1]); q = make(t, sys.argv[2:]); open(f'{H}/raw/queue-t{t}-roofs.txt', 'w').write('\n'.join(q)+'\n'); print(len(q), q)
