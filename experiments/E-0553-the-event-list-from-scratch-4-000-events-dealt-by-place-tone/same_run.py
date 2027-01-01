"""Draws same-sex pictures and looks at each three times; a fault is drawn again, at most three times in all. python3 same_run.py LANES LISTFILE   -> raw/rest/same-state.json"""
import json, os, shutil, subprocess, sys, threading, time; from concurrent.futures import ThreadPoolExecutor
P = os.path.abspath('raw/ritual/pics') + '/'; F = 'raw/rest/same-state.json'; LOCK = threading.Lock(); ST = json.load(open(F)) if os.path.exists(F) else {}
env = {**os.environ, 'P': os.path.abspath('raw/ritual/prompts'), 'O': P[:-1]}
def note(i, **k):
    with LOCK: ST.setdefault(i, {}).update(k); open(F + '.tmp', 'w').write(json.dumps(ST, indent=1)); os.replace(F + '.tmp', F)
def one(i):
    for t in range(3):
        if os.path.exists('raw/rest/SAMESTOP'): return
        if not os.path.exists(f'{P}{i}.png'):
            if subprocess.run(['node', '../../tools/art-gate.mjs', 'table/art/ritual', i]).returncode: return note(i, state='gate')
            r = subprocess.run(['./draw.sh', i], env=env, capture_output=True, text=True).stdout.strip()
            if not os.path.exists(f'{P}{i}.png'): print(i, r[:260].replace('\n', ' '), flush=True); note(i, state='refused', why=r[-400:]); continue
        v = subprocess.run(['./three_looks.sh', f'{P}{i}.png'], capture_output=True, text=True).stdout.strip(); print(time.strftime('%H:%M'), v[:220], flush=True); w = v.split(' ', 2)
        if len(w) > 1 and w[1] == 'CLEAN': return note(i, state='clean', tries=t + 1)
        note(i, state='fault', why=w[2] if len(w) > 2 else '', tries=t + 1)
        if t < 2:
            os.makedirs(P + 'old/faulty', exist_ok=True); n = len([f for f in os.listdir(P + 'old/faulty') if f.startswith(i + '-')]); shutil.move(f'{P}{i}.png', f'{P}old/faulty/{i}-{n + 1}.png')
L = open(sys.argv[2]).read().split(); ex = ThreadPoolExecutor(int(sys.argv[1])); list(ex.map(one, L)); print('END', {s: sum(ST.get(i, {}).get('state') == s for i in L) for s in ('clean', 'fault', 'refused', 'gate')})
