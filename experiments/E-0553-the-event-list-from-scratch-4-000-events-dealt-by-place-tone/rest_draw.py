"""Draws every story of rest_art.py whose prompt is ready, and goes on while more get ready (D-1103 point 4310). python3 rest_draw.py LANES   stop: touch raw/rest/DRAWSTOP
draw.sh -> raw/gentle/pics/ID.png ; filed at once as WebP 95 in airaider-events/pics with its prompt and in table/art/drawn.json ('rest'). An older picture of that name moves to taken-out/rest-2027-01/. At 98% of the Codex week it waits for the reset."""
import glob, json, os, re, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import rest_art as R
B = R.B; OUT = B + 'taken-out/rest-2027-01/'; F = 'table/art/drawn.json'; P, O = os.path.abspath('raw/gentle/prompts'), os.path.abspath('raw/gentle/pics'); LOCK = threading.Lock(); STOP = 'raw/rest/DRAWSTOP'; say = lambda *a: print(time.strftime('%H:%M'), *a, flush=True); SKIP = {}
def used():
    try: return int(re.search(r'"usedPercent": (\d+)', subprocess.run([sys.executable, 'codexleft.py'], capture_output=True, text=True, timeout=60).stdout)[1])
    except Exception: return None
def gates(): return {t['id']: os.path.dirname(g) for g in glob.glob(R.D + 'r[0-9]*/gate.json') + [R.D + 'recovery/gate.json'] for t in json.load(open(g))}
def done(i): return os.path.exists(f'{O}/{i}.filed')
def file(i):
    m = Image.open(f'{O}/{i}.png'); m.load()
    if m.size != (1536, 1024): say(i, 'size', m.size); m = m.convert('RGB').resize((1536, 1024), Image.LANCZOS)
    w = f'{B}pics/{i}.webp'
    with LOCK:
        if os.path.exists(w): os.makedirs(OUT, exist_ok=True); shutil.move(w, OUT + i + '.webp')
    m.save(w + '.tmp', 'WEBP', quality=95, method=4); os.replace(w + '.tmp', w); shutil.copy2(f'{P}/{i}.txt', f'{B}prompts/{i}.txt')
    with LOCK: D = json.load(open(F)); D[i] = 'rest'; open(F + '.tmp', 'w').write(json.dumps(D, indent=1)); os.replace(F + '.tmp', F)
    open(f'{O}/{i}.filed', 'w').close()
def one(i, g):
    if os.path.exists(STOP): return
    if subprocess.run(['node', '../../tools/art-gate.mjs', g, i], capture_output=True).returncode: say(i, 'GATE'); SKIP[i] = 9; return
    r = subprocess.run(['./draw.sh', i], env={**os.environ, 'P': P, 'O': O}, capture_output=True, text=True).stdout.strip()
    if os.path.exists(f'{O}/{i}.png'): file(i); say(r)
    else: SKIP[i] = SKIP.get(i, 0) + 1; say(r.replace('\n', ' ')[:300])
def main(lanes):
    n = 0
    while not os.path.exists(STOP):
        u = used()
        if u is not None and u >= 98: say(u, '% used, waiting for the reset'); time.sleep(900); continue
        G = gates(); L = [i for i in sorted(G, key=lambda i: R.hashlib.md5(i.encode()).hexdigest()) if not done(i) and SKIP.get(i, 0) < 2 and not i.startswith('n0134-')]; plans = subprocess.run(['systemctl', '--user', '-q', 'is-active', 'airaider-ev-plans']).returncode == 0
        say(u, '% used;', len(L), 'ready to draw')
        if not L:
            if not plans: break
            time.sleep(60); continue
        with ThreadPoolExecutor(lanes) as ex: list(ex.map(lambda i: one(i, G[i]), L[:240]))
    say('END', {i: k for i, k in SKIP.items() if not done(i)})
if __name__ == '__main__': main(int(sys.argv[1]))
