"""The road piece grown into the land, without any fort (round 10).  python3 blend.py ask taiga <piece id> -> raw/earth/blend-taiga.png (the land's middle, three times as large, the piece pasted in), prompts/blend-taiga.txt; ./draw.sh blend-taiga[-b] 1672x941 raw/earth/blend-taiga.png ../../docs/img/concept-art/hold/land/taiga.jpg; python3 blend.py lay taiga [-b] -> raw/pics/blend-taiga[-b]-land.png and -zoom.png"""
import sys, numpy as np, gate as K; from PIL import Image; from scipy import ndimage as N; H = K.H; BOX = (557, 447, 1115, 761); W, HH = BOX[2]-BOX[0], BOX[3]-BOX[1]
TEXT = """The attached first picture is a part of a game's landscape: the middle, close by. A small piece with the start of a cart road has been pasted into it, and one still sees that it is pasted: it ends in a ragged clump, its trees are cut short, and its light and sizes differ a little from the meadow round it. Paint the picture again as one whole piece of land in which that road has always been.

- The road stays where it is and as wide as it is: it begins at the front edge of the grass, right in the middle, where the ground is cut, runs away from us, gets narrower, bends gently to the right and is lost among the birches and spruces. Pale packed earth, two soft wheel tracks, short grass between them, uneven rims.
- The trees beside it grow to their full height, with crowns as large and as finely drawn as those of the other trees in the picture, and stand loosely, so that the wood opens out into the meadow on both sides. No round clump, no hedge, no edge of a patch.
- Grass, ferns, purple fireweed and mossy boulders run on from the meadow to the road without a change of colour, size or sharpness.
- The four borders of the picture, the lake and the far shore behind, and the cut earth below stay exactly as they are; the picture goes back into the larger one, the second attached picture, whose style, light and colours it shares.

The road is a quiet detail of the land, not its main thing. No fort, wall, house, fence or sign, nobody, no animals, no writing.

""" + K.R.ST
FRONT = """The attached game picture is finished but for one place: the front edge, where the ground is cut open. There the grass and the road end in one hard straight line. Paint only a band along that edge; everything above and below it stays exactly as it is, and the borders of the picture too.

- Grass and moss hang over the cut in uneven tufts, with small roots, pebbles and soft dark shadow under them, as at the front of any piece of land in the second attached picture, along the whole width.
- The road runs out to that edge and over it: its pale packed earth crumbles away there in an uneven line, two shallow dips show the wheel tracks, and in the cut right under it lies a thin layer of the same pale trodden earth with small stones, fading into the darker earth below.
- No straight line is left.

""" + K.R.ST
if __name__ == '__main__':
    n = sys.argv[2]
    if sys.argv[1] == 'ask':
        i = sys.argv[3]; land = K.op(f'{H}/raw/pics/land-{n}-whole.png'); pc = K.key(Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), 12); k = 3; Z = K.Z; x, y = K.G[0]-K.Q[0]/Z, K.G[1]-K.Q[1]/Z
        big = np.asarray(Image.fromarray(land.clip(0, 255).astype('uint8')).resize((1672, 941), Image.LANCZOS, box=BOX), float); f = 1672/W; s = Image.fromarray(pc.clip(0, 255).astype('uint8')).resize((round(1672/Z*f), round(941/Z*f)), Image.LANCZOS); lay = Image.new('RGBA', (1672, 941)); lay.paste(s, (round((x-BOX[0])*f), round((y-BOX[1])*f))); K.sv(K.over(big, np.asarray(lay, float)), f'{H}/raw/earth/blend-{n}.png'); open(f'{H}/prompts/blend-{n}.txt', 'w').write(TEXT)
    if sys.argv[1] == 'lay':
        v = sys.argv[3] if len(sys.argv) > 3 else ''; land = K.op(f'{H}/raw/pics/land-{n}-whole.png'); im = Image.open(f'{H}/raw/pics/blend-{n}{v}.png').convert('RGB'); a = np.asarray(im.resize((W, HH), Image.LANCZOS), float); o = land[BOX[1]:BOX[3], BOX[0]:BOX[2]]; Y, X = np.mgrid[:HH, :W]; e = np.minimum.reduce([X, W-1-X, Y, HH-1-Y]); w = np.clip((e-4)/34, 0, 1); w *= np.clip((717-BOX[1]-Y)/6+.5, 0, 1); d = np.abs(a-o).mean(2); print('difference at the border', d[(e > 4) & (e < 40)].mean().round(1), 'inside', d[e > 90].mean().round(1)); w = w[..., None]; land[BOX[1]:BOX[3], BOX[0]:BOX[2]] = o*(1-w)+a*w; K.sv(land, f'{H}/raw/pics/blend-{n}{v}-land.png'); im.save(f'{H}/raw/pics/blend-{n}{v}-zoom.png')
    if sys.argv[1] == 'front':   # front taiga <a finished blend's suffix>: the band along the cut, asked for first, laid when it is drawn
        v = sys.argv[3] if len(sys.argv) > 3 else ''; land = K.op(f'{H}/raw/pics/blend-{n}{v}-land.png'); q = f'blend-{n}{v}-front'; import os
        if not os.path.exists(f'{H}/raw/pics/{q}.png'): K.sv(np.asarray(Image.fromarray(land.clip(0, 255).astype('uint8')).resize((1672, 941), Image.LANCZOS, box=(557, 520, 1115, 834)), float), f'{H}/raw/earth/{q}.png'); open(f'{H}/prompts/{q}.txt', 'w').write(FRONT); sys.exit()
        a = np.asarray(Image.open(f'{H}/raw/pics/{q}.png').convert('RGB').resize((558, 314), Image.LANCZOS), float); o = land[520:834, 557:1115]; Y, X = np.mgrid[:314, :558]; w = np.clip((Y-(690-520))/14, 0, 1)*np.clip((775-520-Y)/26, 0, 1)*np.clip((np.minimum(X, 557-X)-4)/34, 0, 1); d = np.abs(a-o).mean(2); print('outside the band the painter changed', d[:150].mean().round(1), 'in it', d[175:225].mean().round(1)); w = w[..., None]; land[520:834, 557:1115] = o*(1-w)+a*w; K.sv(land, f'{H}/raw/pics/blend-{n}{v}f-land.png')
    if sys.argv[1] == 'forts':   # forts taiga -bf: the small fort in front of the finished land, nothing else laid in
        v = sys.argv[3]; land = K.op(f'{H}/raw/pics/blend-{n}{v}-land.png'); K.sv(K.over(land, K.key(Image.open(f'{H}/raw/bare/gate-small-t1.png'))), f'{H}/raw/pics/blend-{n}{v}-small.png')
