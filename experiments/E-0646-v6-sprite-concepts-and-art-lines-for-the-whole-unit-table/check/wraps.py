"""D-1103: westerner-man/intimidation-2 (the hooded executioner) without his belled wrist wraps. On the Codex subscription, never the paid API.
  python3 -B check/wraps.py edit N    the splash with only the wrists changed -> pages/bells/edit-N.png   | merge N   that edit's wrists on the old pixels -> bells/splash.png
     (then into airaider-bulge/fixes: pics, keyed by E-0619 facekey.py, prompts; the old ones in fixes/old; E-0627 merge.py)
  python3 -B check/wraps.py sheet     his sheet from the splash in fixes -> pages/bells/out (then into pose10; the old one in pose10/old)
  python3 -B check/wraps.py points    height and points read again (E-0658), the old ones to fx/old-wraps"""
import glob, json, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as N
OLD = '/mnt/work/airaider-splash-v6/pics/westerner-man/intimidation-2.png'; O = os.environ.get('OUT', '/mnt/work/airaider-splash/pages/bells')
PROMPT = '''Edit the attached picture. Change only the two black wrist wraps of the man in the large painting: make each one a plain black cloth wrap, wound flat and close round the wrist and lower forearm, with straight snug edges and nothing flaring out or hanging from it. Where a flared edge is gone, his bare skin or the scene behind shows.
Keep everything else exactly as it is: the man, his face, hood-mask, bare arms, hands, black top, belt, garnet-red sash with its fringe, hose, boots, the great axe, his pose, the dungeon passage, the light, the cyan lines, the four portraits on flat magenta at the right, the framing, the drawing style and the colours.
Square, 1254 x 1254 pixels.'''
WRISTS = [(.10, .12, .29, .31), (.47, .33, .67, .54)]   # shares of the picture; only these may change
def edit(n):
    for v in ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'): os.environ.pop(v, None)
    os.makedirs(O, exist_ok=True); w = tempfile.mkdtemp(prefix='wr-', dir=O); t = w + '/out.png'; open(O + '/edit.txt', 'w').write(PROMPT)
    b = f'Use the built-in Codex image tool once on the ChatGPT subscription, to edit the attached picture. Read "{O}/edit.txt" and pass its whole text verbatim as the prompt. Pass the attached picture as the referenced image. Set transparent_background false. Locate the generated PNG from output_hint and copy its unmodified bytes to "{t}". Report the saved path or the exact provider error.'
    p = subprocess.run(['timeout', '-k', '30', '900', 'codex', 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check', '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', 'gpt-6.2-sol', '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-s', 'danger-full-access', '-i', OLD, '--', b], cwd=w, stdin=subprocess.DEVNULL, capture_output=True, text=True, errors='replace')
    if os.path.exists(t): os.replace(t, f'{O}/edit-{n}.png'); print('ok', Image.open(f'{O}/edit-{n}.png').size)
    else: print('FAILED', p.stdout[-800:], p.stderr[-800:])
def merge(n):
    a = Image.open(OLD).convert('RGB'); b = Image.open(f'{O}/edit-{n}.png').convert('RGB').resize(a.size, Image.LANCZOS); A, B = (np.asarray(i).astype(float) for i in (a, b)); W, H = a.size
    box = np.zeros((H, W), bool)
    for x0, y0, x1, y1 in WRISTS: box[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = True
    d = N.gaussian_filter(np.abs(A - B).max(2), 2); print('changed: in the boxes', round((d[box] > 38).mean(), 3), 'outside', round((d[~box] > 38).mean(), 3))
    m = N.binary_dilation(N.binary_closing((d > 38) & box, iterations=8), iterations=7); m = N.binary_fill_holes(m); m = N.gaussian_filter(m.astype(float), 3) * N.gaussian_filter(N.binary_erosion(box, iterations=6).astype(float), 3)
    Image.fromarray((A * (1 - m[..., None]) + B * m[..., None]).round().astype('uint8')).save(O + '/splash.png'); print('taken from the edit', round((m > .5).mean(), 4))
def sheet(*_):
    E = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(E); sys.path.insert(0, E); os.environ['SET'] = 'bells'; P = '/mnt/work/airaider-splash/pages'
    for d in ('in', 'out', 'prompts', 'logs', 'raw/inputs'): os.makedirs(f'{P}/bells/{d}', exist_ok=True)
    shutil.copy(P + '/pose10/in/template.png', P + '/bells/in/'); open(P + '/bells/units.json', 'w').write('[]'); open(P + '/bells/jobs.json', 'w').write('{}')
    import bulk as B; B.H.S.PICS[:] = ['/mnt/work/airaider-bulge/fixes/pics']; B.add('westerner-man/intimidation-2')
def points(*_):
    sys.argv = sys.argv[:1]; sys.path.insert(0, glob.glob(os.path.dirname(os.path.abspath(__file__)) + '/../../E-0658-*')[0]); import fxlib; fxlib.END_AT = float('inf'); import read as E; E.END_AT = float('inf'); u = 'westerner-man--intimidation-2'; O = E.FX + '/old-wraps'
    if not os.path.exists(O):   # once
        for f in [f'cut/{u}.png', f'cut/{u}.json', f'data/{u}.json'] + [f'raw/{u}-{k}.json' for k in range(3)]: os.makedirs(os.path.dirname(f'{O}/{f}'), exist_ok=True); shutil.move(f'{E.FX}/{f}', f'{O}/{f}')
    E.bulk([u], 3); A = json.load(open(E.FX + '/points.json')); b = A.get(u) or {}; A[u] = E.build(u); print('px/cm', b.get('px_per_cm'), '->', A[u]['px_per_cm'], A[u]['flags']); json.dump(A, open(E.FX + '/points.json.part', 'w'), separators=(',', ':')); os.replace(E.FX + '/points.json.part', E.FX + '/points.json')
if __name__ == '__main__': {'edit': edit, 'merge': merge, 'sheet': sheet, 'points': points}[sys.argv[1]](*sys.argv[2:] or [''])
