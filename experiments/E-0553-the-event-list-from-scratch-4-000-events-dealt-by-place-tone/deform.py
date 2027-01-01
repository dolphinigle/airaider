"""Every event picture past Haiku for OBVIOUS drawing mistakes only (extra limbs, stray hands, deformations). Pictures go in the message, no tools; done ones are skipped, so the same line resumes.
python3 deform.py RUN WORKERS PER_CALL [ID ..] -> raw/deform/RUN.jsonl"""
import base64, io, json, os, random, re, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from final_pic import found, final
P = '/mnt/work/airaider-events/'; run, W, K = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); OUT = f'raw/deform/{run}.jsonl'
ids = sys.argv[4:] or sorted(json.load(open('table/art/drawn.json')))
SYS = 'You check finished game illustrations for obvious drawing mistakes. You look closely, person by person, and answer only with the JSON lines asked for.'
Q = '''%s fantasy game illustration%s. The people may be humans, elves, orcs, or wolf, cat and dragon people with animal heads, ears, horns, tails, fur, scales or claws; all of that is by design.
Go through every person, main ones first, then those behind. Trace each arm from the shoulder to its hand, and each leg to its foot. Look for OBVIOUS mistakes a player would notice at a glance:
- a third arm, hand, leg or foot, two heads, two tails on one person
- a hand, arm, leg or head that belongs to nobody
- a limb bent or joined impossibly, bodies melted into each other or into a thing, a badly deformed face or hand
- an animal with the wrong number of legs or heads
- a big thing floating in the air or passing through a body
NOT mistakes: anything hidden, cropped or behind something; small finger slips; small or blurred far figures; style, clothes, bare skin, odd but possible poses. Most pictures have no mistake.
Answer with one JSON line per picture, in order, nothing else: {"n": 1, "people": [["who, in 3 words", arms seen, legs seen]], "mistake": "none, or what and where in at most 25 words", "sure": 0-10}'''
QH = '''%s fantasy game illustration%s. The people may be humans, elves, orcs, or wolf, cat and dragon people with animal heads, ears, horns, tails, fur, scales or claws; all of that is by design.
The painter sometimes slips: a third hand, a hand or arm that belongs to nobody, an extra leg, bodies melted together, a limb joined wrongly, an animal with five legs, a thing floating in the air. Find such slips.
First list EVERY hand you can see in the picture, wherever it is, also low on the ground, on a thing, on somebody's shoulder or at the end of a cloth: where it is, and whose it is by following its arm back to the shoulder. If no visible arm of a person can reach it, its owner is "nobody". Then count: a person with three hands or three legs is a mistake.
NOT mistakes: anything hidden, cropped or behind something; finger counts; small or blurred far figures; style, clothes, bare skin.
Answer with one JSON line per picture, in order, nothing else: {"n": 1, "hands": [["where, in 4 words", "whose, or nobody"]], "mistake": "none, or what and where in at most 25 words", "sure_it_is_a_mistake": 0-10}'''
V = os.environ.get('V', 'a'); Q = Q if V == 'a' else QH
env = {k: v for k, v in os.environ.items() if k != 'ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
CMD = ['nice', '-n', '19', 'claude', '-p', '--no-session-persistence', '--model', 'haiku', '--system-prompt', SYS, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands']
def path(i): return next(final(i, d) for d in ((f'{P}faulty/', f'{P}pics/') if run.startswith(('pilot', 'verify-pilot')) else (f'{P}{os.environ.get("PICS", "pics")}/',)) if found(i, d))
def pic(i, box=None):
    m = Image.open(path(i)).convert('RGB'); b = io.BytesIO()
    if box: m = m.crop(tuple(int(v*s) for v, s in zip(box, m.size*2))); m = m.resize((round(m.width*1.5), round(m.height*1.5)), Image.LANCZOS)
    m.save(b, 'JPEG', quality=90)
    return dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(b.getvalue()).decode()))
lock = threading.Lock(); f = open(OUT, 'a') if __name__ == '__main__' else None; T0 = time.time(); n = [0, 0]
TURNS = int(os.environ.get('TURNS', 1)); mine = threading.local()  # one claude process answers TURNS calls: its start is what costs processor time
def close():
    p, mine.p = getattr(mine, 'p', None), None
    if p: p.kill(); p.wait(); p.stdout.close(); p.stdin.close()
def ask(c):
    if not getattr(mine, 'p', None): mine.p = subprocess.Popen(CMD, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, env=env, cwd=tempfile.gettempdir()); mine.n = 0
    p = mine.p; t = threading.Timer(240, p.kill); t.start(); r = None
    try:
        p.stdin.write(json.dumps(dict(type='user', message=dict(role='user', content=c)))+'\n'); p.stdin.flush()
        for l in p.stdout:
            if l.startswith('{') and (q := json.loads(l)).get('type') == 'result': r = q; break
    except BrokenPipeError: pass
    finally: t.cancel()
    mine.n += 1
    if not r or r.get('is_error'): close(); raise RuntimeError(str(r and r.get('result'))[:300])
    if mine.n >= TURNS: close()
    return r
def job(b):
    c = []
    for k, i in enumerate(b, 1): c += ([dict(type='text', text=f'Picture {k}:')] if len(b) > 1 else []) + [pic(i)] + ([dict(type='text', text='The same picture enlarged, left part, then right part:'), pic(i, (0, 0, .55, 1)), pic(i, (.45, 0, 1, 1))] if V == 'crop' else [])
    c.append(dict(type='text', text=Q % (('A', '') if len(b) == 1 else (f'{len(b)} separate', 's'))))
    bad = 0
    while bad < 4:
        try:
            r = ask(c); R = []
            for l in re.findall(r'^\s*(\{.*\})\s*,?\s*$', r['result'], re.M): R.append(json.loads(l)); R[-1].pop('n', 0)
            if len(R) != len(b): raise ValueError(f'{len(R)} answers for {len(b)}: {r["result"][:150]}')
            with lock:
                for i, a in zip(b, R): f.write(json.dumps(dict(id=i, **a), ensure_ascii=False)+'\n')
                f.flush(); n[0] += len(b); n[1] += r['usage'].get('output_tokens', 0)
                if n[0] % 100 < len(b): print(time.strftime('%H:%M:%S'), n[0], 'done', round(n[0]/(time.time()-T0)*60), 'a minute', flush=True)
            return
        except Exception as e:
            close()
            lim = bool(re.search(r'limit|overload|quota|429|529', str(e)[:300], re.I)); bad += not lim; print('WAIT' if lim else 'AGAIN', b[0], str(e)[:200].replace('\n', ' '), flush=True); time.sleep(30 if lim else 2)
if __name__ == '__main__':
    done = {json.loads(l)['id'] for l in open(OUT)} if not run.startswith('pilot') else set(); None if run.startswith('pilot') else random.Random(run).shuffle(ids); L = [i for i in ids if i not in done]; B = [L[k:k+K] for k in range(0, len(L), K)]
    with ThreadPoolExecutor(W) as ex: list(ex.map(job, B))
    # workers left open by TURNS end with this process (their input closes)
    print('END', n[0], 'in', round(time.time()-T0), 's;', n[1], 'output tokens;', len(L)-n[0], 'left')
