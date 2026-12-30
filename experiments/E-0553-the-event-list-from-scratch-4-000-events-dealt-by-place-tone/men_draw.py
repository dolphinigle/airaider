"""Draws the men-only pictures (D-1103 point 3646) on the Codex subscription, through the art gate: nohup nice python3 men_draw.py LANES [MAX] >> raw/men/draw.log
Order: raw/men/first.txt (a random sample to look at), then the rest by chance. Each picture: PNG to /home/irvan/airaider-events-png (for Google Drive), WebP (quality 95) to the final set, marked "men" in drawn.json.
SET=pair GATE=table/art/same python3 men_draw.py LANES: the men-only and women-only pictures together (same.py), marked "pair".
SET=mixed python3 men_draw.py LANES: the other mixed pictures (mixed.py), the same way from raw/mixed/, marked "mixed", PNGs to /home/irvan/airaider-events-png-mixed.
Finished ones are skipped: the same line goes on after a stop, and picks up prompts added meanwhile. Starts nothing new at 95% of the Codex week (D-1103 point 3862; UPTO), under 5 GB on /mnt/work or 20 GB on /home, or while raw/men/STOP exists. A usage limit waits 15 minutes; a refusal goes to raw/men/failed.json."""
import json, os, random, re, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
SET = os.environ.get('SET', 'men'); R = f'raw/{SET}/'; P = os.path.abspath(R + 'prompts'); PNG = '/home/irvan/airaider-events-png' + ('' if SET == 'men' else '-' + SET); B = '/mnt/work/airaider-events/'; STOP, FAIL, F = R + 'STOP', R + 'failed.json', 'table/art/drawn.json'
LIMIT = re.compile(r'usage limit|rate.?limit|too many requests', re.I); lock = threading.Lock(); shrink = threading.Semaphore(2); wait = [0]; n = [0]; out = [0]
say = lambda *a: print(time.strftime('%d %H:%M'), *a, flush=True); load = lambda f: json.load(open(f)) if os.path.exists(f) else {}
def save(f, x): open(f + '.tmp', 'w').write(json.dumps(x, indent=1)); os.replace(f + '.tmp', f)
def pairs(L, D, bad):  # the men's and the women's picture of an event one after the other, and only when both are ready; first the events that have one of them already
    G = {}; [G.setdefault(i.rsplit('-', 1)[0], []).append(i) for i in sorted(L)]; has = lambda e: sum(f'{e}-{k}' in D for k in (1, 2)); one = [e for e in G if has(e)]; two = [e for e in G if len(G[e]) == 2]; random.shuffle(two); return [i for e in one + two for i in G[e]]
def finish(i):
    with shrink:
        m = Image.open(f'{PNG}/{i}.png'); m.load(); w = f'{B}pics/{i}.webp'; m.save(w + '.part', 'WEBP', quality=95, method=4); assert Image.open(w + '.part').size == m.size; assert m.size == (1536, 1024) and os.path.getsize(w + '.part') > 200000, f'another picture? {m.size} {os.path.getsize(w + ".part")}'; os.replace(w + '.part', w); shutil.copy2(f'{P}/{i}.txt', f'{B}prompts/{i}.txt')
    with lock:
        D = load(F); D[i] = SET; save(F, D); n[0] += 1
        if n[0] % 50 == 0: say(n[0], 'drawn now,', len(D), 'in the set')
def one(i):
    if out[0] >= MAX: return
    for turn in range(200):
        while time.time() < wait[0] and not os.path.exists(STOP): time.sleep(20)
        if os.path.exists(STOP): return
        g = subprocess.run(['node', '../../tools/art-gate.mjs', os.environ.get('GATE', '.'), i], capture_output=True, text=True)
        if g.returncode: say(g.stderr.strip()[:200]); return
        if not turn: out[0] += 1
        t0 = time.time(); subprocess.run(['./draw.sh', i], env={**os.environ, 'P': P, 'O': PNG}, capture_output=True, text=True); w = [f'{PNG}/{i}-worker.{x}' for x in ('txt', 'log')]
        why = ' '.join(open(x, errors='replace').read()[-1500:] for x in w if os.path.exists(x))
        if os.path.exists(f'{PNG}/{i}.png'):
            try: finish(i)
            except Exception as x: say(i, 'BROKEN FILE', repr(x)[:100]); os.replace(f'{PNG}/{i}.png', f'{PNG}/{i}.broken'); continue
            [os.remove(x) for x in w if os.path.exists(x)]; return
        if LIMIT.search(why):
            with lock:
                if time.time() >= wait[0]: wait[0] = time.time() + 900; say('usage limit, waiting:', (re.search(r'try again[^."\n]*', why) or [''])[0])
            continue
        if turn: break
    with lock: D = load(FAIL); D[i] = why[-300:]; save(FAIL, D); say(i, 'NO PICTURE', why[-120:].replace('\n', ' '))
def guard():
    while True:
        try:
            u = int(re.search(r'"usedPercent": (\d+)', subprocess.run(['python3', 'codexleft.py'], capture_output=True, text=True, timeout=60).stdout)[1]); a, h = (shutil.disk_usage(x).free >> 30 for x in ('/mnt/work', '/home')); say('used', u, '%, free', a, 'and', h, 'GB, drawn', n[0])
            if u >= int(os.environ.get("UPTO", 95)) or a < 5 or h < 20: open(STOP, 'w').write(f'{u}% {a} {h}')
        except Exception as x: say('guard', repr(x)[:80])
        time.sleep(300)
if __name__ == '__main__':
    import fcntl; hold = open(R + 'lock', 'w'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB); hold2 = open(B + 'lock', 'a'); fcntl.flock(hold2, fcntl.LOCK_EX | fcntl.LOCK_NB)
    os.makedirs(PNG, exist_ok=True); MAX = int(sys.argv[2]) if len(sys.argv) > 2 else 10**9; threading.Thread(target=guard, daemon=True).start()
    while True:
        D = load(F); bad = load(FAIL); first = open(R + 'first.txt').read().split() if os.path.exists(R + 'first.txt') else []; L = [x[:-4] for x in os.listdir(P) if x.endswith('.txt') and x[:-4] not in D and x[:-4] not in bad]; random.shuffle(L); L = pairs(L, D, bad) if SET == 'pair' else sorted(L, key=lambda i: i not in first)
        if not L or os.path.exists(STOP) or out[0] >= MAX: break
        say(len(L), 'to draw'); 
        with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(one, L[:600]))
    say('END', n[0], 'drawn', 'STOPPED' if os.path.exists(STOP) else '')
