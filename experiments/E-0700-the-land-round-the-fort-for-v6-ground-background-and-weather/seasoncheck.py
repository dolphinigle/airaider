"""python3 seasoncheck.py "<what the land is>" <finished small.png> <season pic> ...   a land's season drafts against its finished picture: moved?, the cut earth alike?, tallest plant of the near rise (weeds.py, bar .6 or the finished picture's own), and what a cheap look sees (same landmarks, still this land, which season, snow, odd things)"""
import sys, re, numpy as np, look as K, weeds, contextlib, io, subprocess; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
land, S, *P = sys.argv[1:]; o = lambda f: Image.open(f).convert('RGB').resize((1600, 667), Image.LANCZOS); g = lambda f: np.asarray(Image.open(f).convert('RGB').resize((1944, 810)), float)
Q = f'First: the finished picture of {land}, a place in a game. Second: the same place in another season. Short numbered answers, no introduction. 1 Every landmark still there, same place and size? Name only what is missing, added, moved or misshapen. 2 Is the second still clearly {land}? 0-10, and what weakens it. 3 Which season, and what shows it? 4 Snow lying anywhere? 5 Water and lava in the same places and shapes? 6 Sun, rays, mist, new person, animal, writing? 7 Beauty of the first and of the second, 0-10.'
def tall():
    b = io.StringIO()
    with contextlib.redirect_stdout(b): weeds.main([S, *P])
    return b.getvalue()
with T(4) as e:
    w = e.submit(tall); sh = [e.submit(lambda f: subprocess.run(['python3', 'splitcheck.py', S, f], capture_output=True, text=True).stdout, f) for f in P]; R = list(e.map(lambda f: K.L.ask([o(S), o(f)], Q), P)); W = {b.split('\n')[0].strip(): re.findall(r'(\d+): ([\d.]+) (.{0,28})', b) for b in w.result().split('== ')[1:]}
a = g(S)
for f, r, s in zip(P, R, sh):
    b = g(f); n = f.split('/')[-1]; m = re.search(r'shift.*', s.result()); print('==', n, (m or ['?'])[0][:60], '| earth alike', np.corrcoef(a[670:800].mean(2).ravel(), b[670:800].mean(2).ravel())[0, 1].round(2), '| plants', [(x, h, *([t] if float(h) > .6 else [])) for x, h, t in W.get(n, [])]); print(re.sub(r'\n+', ' | ', r)[:900])
print('the finished picture\'s own plants', [(x, h) for x, h, t in W.get(S.split('/')[-1], [])])
