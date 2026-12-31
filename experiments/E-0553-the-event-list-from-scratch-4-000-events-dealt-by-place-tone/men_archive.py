"""While men_draw.py runs: its finished PNG originals go to Google Drive in sets of 600 to 800 (tools/art-archive/cold.py), each compared by SHA-256, one file fetched back and compared, and only then removed here.
A PNG goes only when its WebP is in the final set, has the same size and was made from it. python3 men_archive.py  (log raw/men/archive.log; safe to run again; SET=mixed: the other mixed pictures, raw/mixed/)"""
import filecmp, json, os, random, re, shutil, subprocess, sys, time
from PIL import Image
SET = os.environ.get('SET', 'men'); H = '/home/irvan/airaider-events-png' + ('' if SET == 'men' else '-' + SET); F = '/mnt/work/airaider-events/pics/'; TOOL = os.path.abspath('../../tools/art-archive/cold.py'); SETS = os.path.expanduser('~/airaider-data/art-archive/cold/sets/'); SIZE = 600
say = lambda *a: print(time.strftime('%d %H:%M'), *a, flush=True)
def cold(*a):
    p = subprocess.run(['nice', '-n', '19', 'ionice', '-c2', '-n7', sys.executable, TOOL, *a], capture_output=True, text=True); return p.returncode, (p.stdout + p.stderr).strip()
def running():  # men_draw.py holds this lock while it draws the set
    import fcntl
    with open(f'raw/{SET}/lock', 'a') as f:
        try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return False
        except OSError: return True
def ready():
    out = []
    for n in sorted(os.listdir(H)):
        p, w = f'{H}/{n}', F + n[:-4] + '.webp'
        if not n.endswith('.png') or time.time() - os.stat(p).st_mtime < 900 or not os.path.exists(w) or os.stat(w).st_mtime < os.stat(p).st_mtime - 1: continue
        if Image.open(p).size == Image.open(w).size: out.append(n)
    return out
def one(d):  # store, fetch one back, free; carries on after a stop
    s = f'v6-events-{SET}-png-{d.rsplit("-", 1)[1]}'; P = [n for n in os.listdir(d) if n.endswith('.png')]
    if not P: return True
    if not os.path.exists(SETS + s + '.json'):
        say(s, len(P), 'pictures, storing'); r, o = cold('store', s, d, '--ext', 'png', '--note', 'Original PNGs of the ' + dict(men='men-only', mixed='second mixed (a man and a woman)', women='women-only', heart='heartwarming', pair='men-only and women-only', fam='family', cat='category (the 578 of point 3995)')[SET] + ' v6 event pictures of 29 December 2026 and after (E-0553); the set itself is WebP in airaider-events/pics. A name in a later set of this kind replaces the earlier one')
        if r or not os.path.exists(SETS + s + '.json'): say(s, 'NOT STORED', o[-400:]); return False
    n = random.choice(P); t = f'{H}/.back-{s}'; shutil.rmtree(t, ignore_errors=True); r, o = cold('restore', s, '--to', t, '--only', n); got = [f'{a}/{x}' for a, _, f in os.walk(t) for x in f if x == n]
    if not got or not filecmp.cmp(got[0], f'{d}/{n}', shallow=False): say(s, 'THE TEST FILE DID NOT COME BACK', n, o[-300:]); return False
    shutil.rmtree(t); r, o = cold('free', s, '--go'); left = len([x for x in os.listdir(d) if x.endswith('.png')]); say(s, 'stored, one file fetched back and equal,', left, 'left here;', o[-160:].replace('\n', ' ')); return not left
if __name__ == '__main__':
    import fcntl; os.makedirs(H, exist_ok=True); hold = open(f'raw/{SET}/archive.lock', 'w'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB); bad = 0
    while True:
        D = sorted((x for x in os.listdir(H) if re.fullmatch(r'men-\d+', x)), key=lambda x: int(x[4:])); open_ = [x for x in D if any(n.endswith('.png') for n in os.listdir(f'{H}/{x}'))]
        if open_:
            if one(f'{H}/{open_[0]}'): bad = 0
            else: bad += 1; time.sleep(600); 
            if bad > 5: say('gave up after six tries; nothing was removed'); sys.exit(1)
            continue
        L = ready(); go = running()
        young = [n for n in os.listdir(H) if n.endswith('.png') and time.time() - os.stat(f'{H}/{n}').st_mtime < 900]
        if len(L) >= SIZE or (L and not go and not young):
            d = f'{H}/men-{max([int(x[4:]) for x in D], default=0) + 1}'; os.makedirs(d); [os.replace(f'{H}/{n}', f'{d}/{n}') for n in L[:SIZE + 200]]; continue
        if not go and not [n for n in os.listdir(H) if n.endswith('.png')]: say('END, everything is in Google Drive'); break
        time.sleep(120)
