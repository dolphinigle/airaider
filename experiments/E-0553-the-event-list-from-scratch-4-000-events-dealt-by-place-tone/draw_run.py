"""Draws the mixed story of every event (table/art/draw.json, D-1103 points 2115, 2139, 2143) on the Codex subscription, beside the unit art.
python3 draw_run.py dry            the prompts only, nothing drawn
python3 draw_run.py [LANES] [MAX]  draws what is left (5 lanes; MAX pictures, then stops); run it in the background, log raw/run/draw.log
Pictures: /mnt/work/airaider-events/pics/STORY.png, prompts beside them in prompts/. Finished ones are skipped, so the same line goes on after a stop. A usage limit waits 15 minutes at a time; a refusal is written to failed.json and passed over (delete its line to try again).
To stop: touch /mnt/work/airaider-events/STOP (the pictures in hand are finished; delete the file before going on)."""
import collections, json, os, re, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
import art_lean as A, take_in as T
B = '/mnt/work/airaider-events/'; P, O, STOP, FAIL = B + 'prompts', B + 'pics', B + 'STOP', B + 'failed.json'; os.makedirs(P, exist_ok=True); lock = threading.Lock(); LIMIT = re.compile(r'usage limit|rate.?limit|too many requests', re.I); wait = [0]; n = [0]
say = lambda *a: print(time.strftime('%d %H:%M'), *a, flush=True); load = lambda f: json.load(open(f)) if os.path.exists(f) else {}
def save(f, x): open(f + '.tmp', 'w').write(json.dumps(x, indent=1)); os.replace(f + '.tmp', f)
def write_prompts(L):
    G = collections.defaultdict(list); [G[x['plan']].append(x['id']) for x in L]
    for plan, ids in G.items(): A.prompts(plan, '', ids, P + '/{id}.txt')
    for i, R in load(A.D + 'tamer.json').items():  # stories the image filter refused: a tamer scene for the picture only, the event's own text stays
        if i in {x['id'] for x in L}:
            p = open(f'{P}/{i}.txt').read()
            for old, new in R: assert p.count(old) == 1, (i, old); p = p.replace(old, new)
            open(f'{P}/{i}.txt', 'w').write(p)
def one(i, top):
    for turn in range(200):
        while time.time() < wait[0] and not os.path.exists(STOP): time.sleep(20)
        if os.path.exists(STOP) or n[0] >= top: return
        subprocess.run(['./draw.sh', i], env={**os.environ, 'P': P, 'O': O}, capture_output=True, text=True); w = [f'{O}/{i}-worker.{x}' for x in ('txt', 'log')]
        if os.path.exists(f'{O}/{i}.png'):
            [os.remove(x) for x in w if os.path.exists(x)]
            with lock:
                D = load(T.F); D[i] = 'run'; save(T.F, D); n[0] += 1
                if n[0] % 25 == 0: say(n[0], 'drawn now,', len(D), 'in the set')
            return
        why = ' '.join(open(x, errors='replace').read()[-1500:] for x in w if os.path.exists(x))
        if LIMIT.search(why):
            with lock:
                if time.time() >= wait[0]: wait[0] = time.time() + 900; say('usage limit, waiting:', (re.search(r'try again[^."\n]*', why) or [''])[0])
            continue
        if turn: break
    with lock: F = load(FAIL); F[i] = why[-300:]; save(FAIL, F); say(i, 'NO PICTURE', why[-120:].replace('\n', ' '))
if __name__ == '__main__':
    a = sys.argv[1:]; F = load(FAIL); L = [x for x in T.left() if x['id'] not in F]; write_prompts(L); say(len(L), 'prompts written')
    if a[:1] != ['dry']:
        import fcntl; hold = open(B + 'lock', 'w'); fcntl.flock(hold, fcntl.LOCK_EX | fcntl.LOCK_NB)  # one run at a time
        with ThreadPoolExecutor(int(a[0]) if a else 5) as ex: list(ex.map(lambda x: one(x['id'], int(a[1]) if len(a) > 1 else 10**9), L))
        say('END', n[0], 'drawn,', len(T.left()), 'left,', len(load(FAIL)), 'without a picture')
