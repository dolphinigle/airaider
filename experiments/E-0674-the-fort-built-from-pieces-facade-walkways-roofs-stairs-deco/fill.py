"""New room pictures in the fort's layout, to see how they look: python3 fill.py <folder or pictures ...> [--out <folder>] -> <out>/index.html (default raw/fill), opened as a file.
A picture is named for its room: smithy.png, prison-below.webp; "-below" goes underground, the rest above. 35 rooms a fort; more pictures make more forts, a button each. Any size: it is cut to the room's 2:1 (docs/design/scene-art.md, "The fort's pieces")."""
import sys, os, json, glob, subprocess; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[1:]; O = H + '/raw/fill'
if '--out' in a: n = a.index('--out'); O = os.path.abspath(a[n+1]); del a[n:n+2]
def one(f): n = os.path.splitext(os.path.basename(f))[0]; im = Image.open(f).convert('RGB'); im.thumbnail((1774, 1774)); im.save(f'{O}/mine/{n}.webp', quality=90, method=2); return n
if __name__ == '__main__':
    F = sorted(q for p in a for q in (glob.glob(p + '/*') if os.path.isdir(p) else [p]) if q.lower().endswith(('.png', '.webp', '.jpg', '.jpeg')) and '-front.' not in q); assert F, 'no pictures'
    os.makedirs(O + '/k', exist_ok=True); subprocess.run([sys.executable, H + '/pack4.py', O], check=True, cwd=H); os.makedirs(O + '/mine', exist_ok=True)
    with X(3) as p: N = list(p.map(one, F))
    up, dn = [n for n in N if not n.endswith('-below')], [n for n in N if n.endswith('-below')]; P = []
    while up or dn:
        R = {}
        for f in (0, 1, 2, 3):
            for c in range(5):
                if up: R[f'{c},{f}'] = f'mine/{up.pop(0)}.webp'
        for f in (-1, -2, -3):
            for c in range(5):
                if dn: R[f'{c},{f}'] = f'mine/{dn.pop(0)}.webp'
        P.append({'name': f'Fort {len(P)+1}, {len(R)} rooms', 'rooms': R})
    h = open(O + '/index.html').read(); assert h.count('/*FILL*/[]') == 1; open(O + '/index.html', 'w').write(h.replace('/*FILL*/[]', json.dumps(P))); print(len(N), 'rooms in', len(P), 'forts:', O + '/index.html')
