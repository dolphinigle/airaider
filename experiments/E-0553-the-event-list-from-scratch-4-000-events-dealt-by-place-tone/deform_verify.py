"""Second look at what deform.py flagged: the picture whole and enlarged in two halves, with the claim, three separate looks each. python3 deform_verify.py OUT WORKERS RUN.. -> raw/deform/OUT.jsonl; resumes, so run it again as more is flagged"""
import json, os, re, sys, time
sys.argv, A = [sys.argv[0], 'verify-pilot' if 'pilot' in sys.argv[1] else 'verify-io', '1', '1', 'x'], sys.argv; os.environ['V'] = 'hands'; os.environ['TURNS'] = '1'
import deform as D
from concurrent.futures import ThreadPoolExecutor
OUT, W, runs = f'raw/deform/{A[1]}.jsonl', int(A[2]), A[3:]; N = 3
def flagged(runs):
    F = {}
    for r in runs:
        if not os.path.exists(f'raw/deform/{r}.jsonl'): continue
        for l in open(f'raw/deform/{r}.jsonl'):
            try: a = json.loads(l)
            except Exception: continue
            nob = [str(h[0]) for h in a.get('hands', []) if isinstance(h, list) and h and 'nobody' in str(h[-1]).lower()]; m = str(a.get('mistake', 'none'))
            if not m.lower().startswith('none') or nob: F.setdefault(a['id'], []).append(m if not m.lower().startswith('none') else 'A hand with no arm or owner: '+', '.join(nob))
    return F
Q = '''The first picture is a fantasy game illustration; the next two are its left and right part, enlarged. Animal heads, ears, horns, tails, fur, scales and claws are by design.
A first checker, who is often wrong, claimed: "%s"
Look for yourself. Follow the limb in question back along its sleeve or skin to a shoulder or hip, and count that person's arms and legs. Things hidden behind a body, a cloth or the picture's edge are normal: if the limb can plausibly belong to somebody whose other arm or leg is hidden there, it is NOT a mistake. Also tell if you see another obvious drawing mistake of that kind.
Answer with one JSON line only: {"why": "what you see, at most 35 words", "real_mistake": true|false, "how_obvious_to_a_player": 0-10, "where": [x, y, w, h] of the mistake in the first picture as fractions 0-1}'''
F = flagged(runs); done = {}
if os.path.exists(OUT):
    for l in open(OUT): a = json.loads(l); done[a['id']] = done.get(a['id'], 0)+1
J = [i for k in range(N) for i in F if done.get(i, 0) <= k]; f = open(OUT, 'a')
def look(i):
    c = [D.pic(i), D.pic(i, (0, 0, .55, 1)), D.pic(i, (.45, 0, 1, 1)), dict(type='text', text=Q % ' / '.join(F[i])[:500])]
    for _ in range(4):
        try:
            a = json.loads(re.search(r'\{.*\}', D.ask(c)['result'], re.S)[0])
            with D.lock: f.write(json.dumps(dict(id=i, claim=F[i], **a), ensure_ascii=False)+'\n'); f.flush()
            return 1
        except Exception as e: D.close(); print('AGAIN', i, str(e)[:150], flush=True); time.sleep(3)
    return 0
T = time.time()
with ThreadPoolExecutor(W) as ex: n = sum(ex.map(look, J))
print(len(F), 'flagged;', n, 'of', len(J), 'looks in', round(time.time()-T), 's')
