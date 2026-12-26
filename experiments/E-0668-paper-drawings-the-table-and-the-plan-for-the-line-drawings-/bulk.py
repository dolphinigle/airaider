"""Every drawing that has no master yet, on the Codex subscription, five at a time, fighting styles first; each is checked by code and Haiku as it lands.
  python3 bulk.py      run it detached; it skips what is drawn and checked, so the same command goes on after a stop
raw/bulk/JOB.txt = the report of one job once its 18 are drawn and checked; raw/bulk/log.txt = one line a drawing; raw/bulk/STOPPED = why it stopped early (the Codex limit, or eight failures in a row)"""
import os, queue, re, subprocess, sys, threading, time
os.environ['NOCOLOUR'] = '1'; import rest; from rest import Q, JOBS, made
D = 'raw/bulk'; os.makedirs(D, exist_ok=True); STOP = D + '/STOPPED'; os.path.exists(STOP) and os.remove(STOP)
order = JOBS[17:] + JOBS[:17]; lock = threading.Lock(); fails = 0; pic = lambda i: os.path.exists(f'raw/pics/{i}.png')
todo = {k: [f'pd-{t}--{k}' for t in Q.TABLES if not made(t, k)] for k in order}; todo = {k: v for k, v in todo.items() if v and not os.path.exists(f'{D}/{k}.txt')}; allids = [i for v in todo.values() for i in v]
subprocess.run([sys.executable, 'prompts.py', *('{}/{}'.format(*rest.cut(i)) for i in allids if not pic(i))], check=True, stdout=subprocess.DEVNULL) if any(not pic(i) for i in allids) else 0
A, B = queue.Queue(), queue.Queue(); [A.put((i, 0)) for i in allids]; left = {k: set(v) for k, v in todo.items()}; no = {k: [] for k in todo}
def log(*a): print(time.strftime('%H:%M:%S'), *a, file=open(D + '/log.txt', 'a'), flush=True)
def done(i):
    k = rest.cut(i)[1]
    with lock:
        left[k].discard(i)
        if left[k] or os.path.exists(STOP): return
    L = [i for i in todo[k] if pic(i)]; R = [rest.report(i) for i in L]; open(f'{D}/{k}.txt', 'w').write('\n'.join(R) + ''.join(f'\nNOT DRAWN {i}' for i in no[k]) + '\n'); log('JOB', k, len(L), 'drawn, marked by code', sum('LOOK' in r[:200] for r in R), 'not drawn', no[k])
def draw():
    global fails
    while not os.path.exists(STOP):
        try: i, n = A.get_nowait()
        except queue.Empty: return
        if not pic(i):
            o = subprocess.run(['bash', 'draw-codex.sh', i], capture_output=True, text=True).stdout.strip(); log(o[:400].replace('\n', ' | '))
            if not pic(i):
                t = ''.join(open(f'raw/logs/{i}.{x}', errors='replace').read()[-3000:] for x in ('out', 'err') if os.path.exists(f'raw/logs/{i}.{x}'))
                with lock:
                    fails += 1
                    if re.search(r'usage limit|limit reached|hit your .{0,20}limit|quota', t, re.I) or fails >= 8: open(STOP, 'w').write(f'{fails} failures in a row; the last, {i}:\n{t[-800:]}'); log('STOPPED'); return
                if n < 1: A.put((i, n + 1)); continue
                no[rest.cut(i)[1]].append(i); done(i); continue
            fails = 0
        B.put(i)
def look():
    while True:
        i = B.get()
        if i is None: return
        for _ in range(2):
            f = f'raw/look/v-{i}.txt'
            if not (os.path.exists(f) and os.path.getmtime(f) > os.path.getmtime(f'raw/pics/{i}.png') and open(f).read().strip()): subprocess.run(['bash', 'look.sh', i])
        try: done(i)
        except Exception as e: log('CHECK FAILED', i, repr(e))
if __name__ == '__main__':
    log('START', len(allids), 'drawings,', len(todo), 'jobs'); W = [threading.Thread(target=draw) for _ in range(5)]; V = [threading.Thread(target=look) for _ in range(3)]; [t.start() for t in W + V]; [t.join() for t in W]; [B.put(None) for _ in V]; [t.join() for t in V]; log('END')
