"""The enemies' cut looked at by code, as E-0737 lines.py and gaps.py do: python3 -B cutcheck.py N [old] -> thin long leftovers of a line, ground left in a gap, missing poses. old: E-0725's cutter, for comparison"""
import os, sys, glob, random, json; os.environ['SET'] = 'enemy'; import units as Un, numpy as np; from PIL import Image; from scipy import ndimage as nd; from concurrent.futures import ProcessPoolExecutor as X
def faults(ims, path):
    D = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); e = np.median(D[2:12].reshape(-1, 3), 0); K = e if np.abs(e - (255, 0, 255)).sum() < 90 else np.array((255, 0, 255)); L1, G1 = [], []
    for n, im in ims.items():
        q = np.asarray(im).astype(np.float32); L, m = nd.label(q[..., 3] > 20, np.ones((3, 3)))
        for k, s in enumerate(nd.find_objects(L), 1):
            h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
            if max(h, w) > 60 and min(h, w) <= 8: L1.append((n, w, h, q[..., :3][L == k].mean(0).round().astype(int).tolist()))
        g = (q[..., 3] > 128) & (np.sqrt(((q[..., :3] - K) ** 2).sum(2)) < 30); l, k = nd.label(g); G1 += [(n, int(v)) for v in np.bincount(l.ravel())[1:] if v >= 25]
    return L1, G1
def old(u, _={}):
    import magenta_key as mk; s = open(Un.V + '/cutsheets.py').read(); d = f'{Un.U0}/cut-old'; os.makedirs(d, exist_ok=True); ns = dict(np=np, Image=Image, mk=mk, os=os, POSE=Un.EPOSE); exec(s[s.index('def runs('):s.index('if __name__')].replace("f'raw/pics/sheet-{i}.png'", f"'{Un.SHEET}{u}.png'").replace("f'raw/sprites/{i}-{p}.png'", f"'{d}/{u}-'+p+'.png'").replace('len(rows)==3', 'len(rows)==2').replace('if n<2 else H', 'if n<1 else H'), ns); ns['cut'](u); o = {p: Image.open(f'{d}/{u}-{p}.png').convert('RGBA').copy() for R in Un.EPOSE for p in R}; [os.remove(f'{d}/{u}-{p}.png') for p in o]; return o
def one(a):
    u, w = a
    try:
        if w: r = old(u), []
        else: o, _, note = Un.cutter()(f'{Un.SHEET}{u}.png'); r = {p: f['im'] for p, f in o.items()}, note
        return u, *faults(r[0], f'{Un.SHEET}{u}.png'), r[1], 7 - len(r[0])
    except Exception as e: return u, [], [], ['FAILED ' + repr(e)[:120]], 7
if __name__ == '__main__':
    U = sorted(f[:-4] for f in os.listdir(Un.SHEET) if f.endswith('.png')); print(len(U), 'png sheets'); U = random.Random(3).sample(U, int(sys.argv[1]))
    with X(2) as ex: R = list(ex.map(one, [(u, 'old' in sys.argv) for u in U]))
    print(len(R), 'cut; a line left:', sum(bool(r[1]) for r in R), ' ground left:', sum(bool(r[2]) for r in R), ' notes:', sum(bool(r[3]) for r in R), ' a pose missing:', sum(r[4] > 0 for r in R)); [print(r[0], r[1][:2], sorted(r[2], key=lambda t: -t[1])[:2], r[3]) for r in R if r[1] or r[2] or r[3] or r[4]]
