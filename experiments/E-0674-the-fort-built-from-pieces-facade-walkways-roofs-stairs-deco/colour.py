"""What colour and how bright: timber, room behind, walkway, earth, in the concept picture and in the kit"""
import numpy as np, colorsys, cut as C; from PIL import Image
c = Image.open(C.H + '/../../docs/img/concept-art/hold/tiers/fort-T1.jpg').convert('RGB')
def say(n, a): a = np.asarray(a).reshape(-1, np.asarray(a).shape[-1]).astype(float); a = a[a[:, 3] > 200][:, :3] if a.shape[1] == 4 else a; m = np.median(a, 0); h, l, s = colorsys.rgb_to_hls(*(m/255)); g = a.mean(1); print(f'{n:28} median {m.round().astype(int)} light {np.median(g):.0f} (10% {np.percentile(g,10):.0f}, 90% {np.percentile(g,90):.0f}) hue {h*360:.0f} colour {s:.2f}')
z = lambda x, y, w, h: c.crop((60+x//2, 430+y//2, 60+(x+w)//2, 430+(y+h)//2))   # in the pixels of the 2x crop
say('concept post', z(822, 260, 30, 240)); say('concept beam', z(110, 630, 700, 24)); say('concept walkway top', z(110, 596, 700, 22)); say('concept wall, tavern', z(370, 150, 80, 60)); say('concept wall, smithy', z(870, 130, 60, 60)); say('concept room under beam', z(230, 125, 560, 26)); say('concept wall by the cages', z(190, 665, 560, 40)); say('concept earth', z(0, 700, 60, 220))
for k in ('post-a1', 'post-b1', 'deck-a', 'roof-a', 'rail-a', 'ground'): say('mine ' + k, Image.open(f'{C.H}/raw/page/k/{k}.webp').convert('RGBA').resize((600, 600)))
for k in ('front2', 'gable2'): say('new ' + k, Image.open(f'{C.H}/raw/kit/{k}.png').resize((800, 450)))
import glob
R = [np.asarray(Image.open(f).convert('RGB').resize((128, 72))) for f in glob.glob(C.H + '/raw/page/r/*.webp') if 'front' not in f and 'garden' not in f and 'farm' not in f and 'archery' not in f]
say('mine rooms, upper half', np.concatenate([r[:36] for r in R])); say('mine rooms, all', np.concatenate(R))
