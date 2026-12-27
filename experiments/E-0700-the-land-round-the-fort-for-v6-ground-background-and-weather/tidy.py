"""Takes out of an accepted picture what would have to move or stands alone (point 3086): python3 tidy.py ask -> prompts/t-<country>.txt; then tidy.sh; python3 tidy.py set -> raw/pics/t-<country>f.png, only the land changed"""
import sys, numpy as np, earth as E, final as F; from PIL import Image; from scipy import ndimage as N_; H = F.H
D = {'plains-a': 'the windmill in the middle distance; the sheep; the buried clay pot in the earth at the bottom, where only soil goes on', 'forest-a': 'the beams of sunlight between the trees, so the wood lies in even daylight; the deer at the lake', 'jungle-a': 'the red parrots in the sky', 'riverlands-b': 'the sailing ship on the river', 'savanna-b': 'all elephants, antelopes and other animals at the watering hole and on the plain; the plume of smoke over the volcano', 'mountains-a': 'the monastery or castle on the crag, where only bare rock and snow go on', 'waterside-b': 'every ship, sail and boat, on the water and on the beach; all gulls; the lighthouse on the cliff, where only grass goes on', 'marsh-a': 'all white herons and egrets', 'taiga-a': 'the log cabin on the far shore and its smoke', 'tundra-a': 'the herd of deer and the small animal by the standing stones', 'desert-a': 'the camel caravan with its riders; the tents and huts at the oasis, where only palms, pool and sand go on', 'volcanic-b': 'the plume of smoke over the volcano; the steam over the lake'}
if __name__ == '__main__':
    for i, d in D.items():
        k = i[:-2]
        if sys.argv[1] == 'ask':
            tree = ' Also take away the big old tree at the left and paint in its place the big old tree of the second attached picture, in the same place, size and shape as it stands there.' if k == 'marsh' else ''
            open(f'{H}/prompts/t-{k}.txt', 'w').write(f"""Edit the {'first ' if tree else ''}attached game picture. Take away: {d}. The land, water or sky behind goes on there naturally, as if it had never been there.{tree}

Everything else stays exactly as it is, in the same place, colours, sharpness and drawing style: the hills, trees, plants, water, clouds, the fort with its people, and the ground. Put nothing new in.
""")
        elif len(sys.argv) < 3 or k in sys.argv[2:]:
            r = F.V[k.capitalize()]; A, N = (np.asarray(Image.open(f'{H}/raw/pics/{p}.png').convert('RGB').resize((1672, 941), Image.LANCZOS), float) for p in (f'f-{i}f', f't-{k}')); B = np.asarray(Image.open(f"{H}/raw/bare/{r['fort']}.png").convert('RGB'), int); m, g = E.region(r['fort'])
            q = (B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90) & (np.arange(941)[:, None] < g-6)
            if k == 'plains': q = q | m
            lo = lambda z: np.stack([N_.gaussian_filter(z[..., c], 2.5) for c in range(3)], 2); d = np.abs(lo(N)-lo(A)).max(2)*q; h = N_.binary_closing(d > 30, iterations=5); lab, n = N_.label(h); size = N_.sum(h, lab, range(1, n+1)); h = np.isin(lab, 1+np.nonzero(size > 45)[0])   # only where something went away; elsewhere the painter's copy is softer than the original
            s = N_.gaussian_filter(N_.binary_dilation(h, iterations=7).astype(float), 2.5)[..., None]*N_.binary_erosion(q, iterations=1)[..., None]; e = lambda z: np.hypot(*np.gradient(z.mean(2)))[q].mean()
            Image.fromarray((A*(1-s)+N*s).clip(0, 255).astype('uint8')).save(f'{H}/raw/pics/t-{k}f.png'); print(k, f'sharpness {e(A*(1-s)+N*s)/e(A):.2f} of before; {(s[..., 0][q] > .5).mean():.1%} of the land taken from the edit')
