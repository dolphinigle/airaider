"""Second look at what deform.py flagged: the picture whole and enlarged in two halves, with the claim, three separate looks each. python3 deform_verify.py OUT WORKERS RUN.. -> raw/deform/OUT.jsonl; resumes, so run it again as more is flagged"""
import json, os, re, sys, time
sys.argv, A = [sys.argv[0], 'verify-pilot' if 'pilot' in sys.argv[1] else 'verify-io', '1', '1', 'x'], sys.argv; os.environ['V'] = 'hands'; os.environ['TURNS'] = '3'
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
Q = '''The first picture is a fantasy game illustration; the next two are its left and right part, enlarged. Animal heads, ears, horns, tails, fur, scales and claws, magic and ghosts are by design.
Somebody noted about it: "%s"
Look at that spot yourself and decide how it looks to a player. First say whose limb it is: follow it along its sleeve or skin to a person you can SEE in the picture, and count that person's arms and legs.
- "wrong": it looks like a drawing mistake: a person has three arms, hands or legs; a hand or limb has no owner you can see (never invent an unseen person to explain it; a limb that enters from the picture's edge or from a visible crowd is fine); a limb joined wrongly, bodies melted together, a thing hanging in the air with no reason.
- "fine": the limb visibly belongs to somebody, or simply passes behind its own owner's body, a cloth or a thing; or the note is mistaken.
- "unclear": you cannot tell.
Answer with one JSON line only: {"why": "what you see, at most 35 words", "verdict": "wrong"|"fine"|"unclear", "how_obvious_to_a_player": 0-10, "where": [x, y, w, h] of the spot in the first picture as fractions 0-1}'''
F = json.load(open(runs[0])) if runs[0].endswith('.json') else flagged(runs); done = {}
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
