"""E-0676: is a curio's shadow really there, just in front of what touches the ground? Measured, not looked at (Haiku cannot see faint shadows): the scene against the empty room, 4 to 12 pixels below the curio's foot. shade.py <curio id> .. ; the mercs' own shadow darkens the ground to about 0.65"""
from pic import PIC
import sys, numpy as np, stills as S
from PIL import Image
def room(id):
    q, d = S.CUR[id]; r = next(r for r in d['rooms'] if r['name'] == S.CAST[id][0]); b = S.sky(S.W, S.H).convert('RGBA'); b.alpha_composite(Image.open(PIC(f"raw/pics/{r['picture']}.png")).convert('RGBA').resize((S.W, S.H), Image.LANCZOS)); return np.asarray(b.convert('L')).astype(float)
def go(id):
    bg = room(id); a, b, left, far, dy = S.layout(id); out = []
    for z, c in (('a', a), ('b', b)):
        o = np.asarray(Image.open(f'raw/play/final/{id}-{z}.jpg').convert('L')).astype(float); g = S.ground(id, z); cx = left + a.width / 2; x0 = round(max(0, min(S.W - c.width, cx - c.width / 2))); y0 = S.FL - c.height + 6 + dy
        if g: y0 = round(max(y0, min(S.FL + 4 - g['y'] * c.height, S.H - 24 - c.height)))
        A = np.asarray(c.split()[3]) > 128; v = []
        for i in range(0, c.width, 6):
            n = np.flatnonzero(A[:, i])
            if len(n) and n[-1] > c.height * .93: y = y0 + n[-1]; s = slice(min(S.H - 6, y + 4), min(S.H, y + 12)); v.append(o[s, x0 + i].mean() / max(1, bg[s, x0 + i].mean()))
        out.append(f"{z} {'marked' if g else 'NO GROUND'} {np.median(v):.2f}, bottom at {y0 + c.height}" if v else f'{z} no foot')
    return f"{id} {S.CUR[id][0]['name']}: " + ' | '.join(out)
if __name__ == '__main__': print(*map(go, sys.argv[1:]), sep='\n')
