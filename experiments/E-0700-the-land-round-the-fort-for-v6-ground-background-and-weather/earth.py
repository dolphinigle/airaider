"""The cut earth begins at the fences' feet, never a floor lower (point 3065). Only the ground of a finished painting is painted again.
  python3 earth.py ask <id>:<tall-tN>:<country> ...   -> raw/earth/<id>.png (the painting, its ground flat brown), prompts/<id>e.txt; then ./draw.sh <id>e 1672x941 raw/earth/<id>.png
  python3 earth.py lay <id>:<tall-tN>:<country> ...   -> raw/pics/<id>f.png: the painting <id>r with the new ground only"""
import sys, os, json, re, numpy as np; from PIL import Image, ImageFilter; import words as W; H = W.H; BROWN = (122, 82, 48)
def region(b):
    k = re.sub('-winter', '', b); E, R = json.load(open(f'{H}/raw/bare/{k}-edge.json')), json.load(open(f'{H}/raw/bare/{k}.json')); B = np.asarray(Image.open(f'{H}/raw/bare/{b}.png').convert('RGB'), int); fort = ~((B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90)); g = E[0][4]; keep = np.zeros((941, 1672), bool); keep[:round(g)+9] = fort[:round(g)+9]
    for y in sorted({e[2] for e in E}):
        L, S = min(e[1] for e in E if e[2] == y and not e[0]), max(e[1] for e in E if e[2] == y and e[0]); r = [q for q in R if abs(q[1]-y) < q[3]*.6][0]; a, z = round(r[1]-10), round(r[1]+r[3]+11); keep[a:z, round(L):round(S)] = 1
    m = np.zeros((941, 1672), bool); m[round(g)+1:] = 1; return m & ~keep, round(g)
def text(n): r = W.L[n]; return f"""The attached game picture is finished except for the flat brown area at the bottom. Paint only that flat brown area and keep everything else exactly as it is: the fort, its rooms, people, fences and yard, the land and the sky.

The flat brown area is the ground under the fort, cut straight through like a slice of cake and seen from the side: {r['below']}. It begins at the very top edge of the brown, level with the feet of the fences. Only a thin edge of the surface lies along that top line and hangs over it a little: {r['ground']}. Right under that edge the solid earth starts, and it fills everything down to the bottom of the picture.

Both floors of rooms down there are cellars dug into this earth: it presses against their side walls and lies under their floors, from the top line down. Beside them there is only solid earth: no lawn, no open ground, no path, no water, no sky.

The cut earth is one calm mass in large simple shapes, darker and plainer than the rooms, and darkens a little with depth. The same style as the rest: bold dark outlines, clean digital colouring, hard-edged cel shadows. No flat brown is left. No writing.
"""
for a in sys.argv[2:] if __name__ == '__main__' else []:
    i, b, n = a.split(':'); m, g = region(b); P = Image.open(f'{H}/raw/pics/{i}r.png').convert('RGB'); A = np.asarray(P).copy()
    if sys.argv[1] == 'ask': os.makedirs(H + '/raw/earth', exist_ok=True); A[m] = BROWN; Image.fromarray(A).save(f'{H}/raw/earth/{i}.png'); open(f'{H}/prompts/{i}e.txt', 'w').write(text(n)); print(i, f'{m.mean():.1%} of the picture to paint, ground line {g}')
    else:
        N = np.asarray(Image.open(f'{H}/raw/pics/{i}e.png').convert('RGB').resize((1672, 941), Image.LANCZOS), float); q = m.copy()
        up = np.zeros_like(q); up[g-5:g+2] = 1; B = np.asarray(Image.open(f'{H}/raw/bare/{b}.png').convert('RGB'), int); up &= (B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90); q |= up
        s = np.asarray(Image.fromarray((q*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)), float)[..., None]/255; out = A*(1-s)+N*s; Image.fromarray(out.clip(0, 255).astype('uint8')).save(f'{H}/raw/pics/{i}f.png')
        d = np.abs(N-A).mean(2)[~q]; print(i, 'laid; the rest of the painter\'s copy differs by', d.mean().round(1), '(not used)', f'brown left {(np.abs(out-np.array(BROWN)).max(2) < 6).mean():.2%}')
