# E-0553: the second pilot (2026-12-17, after the fixes of points 1685-1690): ten events of different kinds, written with
# the reader, then all four tellings drawn. python3 pilot.py write|prompts [SET] ; then draw.sh on each id in raw/pilot3/ids-SET.txt
import json, sys, os, glob
import write
from check import D
from prompts import prompt
here = os.path.dirname(os.path.abspath(__file__)); out = here + '/raw/pilot3'; os.makedirs(out, exist_ok=True)
SETS = {'p3': ['FA-035', 'FA-064', 'N1056', 'MT-133', 'N0983', 'N1560', 'N1207', 'N1169', 'H14', 'H81'],  # one of each kind, picked by seed 1693
        'p4': ['N0562', 'N0280', 'N1068', 'N1207', 'G001', 'G005']}  # after point 1696: thrall restraints, blood, newcomers kept general
for x in 'som': SETS[x + '3'], SETS[x + '4'] = SETS['p3'], SETS['p4']  # s Sonnet medium, o Opus low, m Opus medium: one event a call each  # the same events written by Sonnet, beside the OK'd Opus ones (text only, no pictures)
NOTE_P4 = (' This is a sample batch for the designer: in the two thrall events show restraints, heavy where the story earns them; in at least two tellings of the batch show blood, where the story gives a reason for it (a fight, a wound, a lash mark).'); NOTE = {'p4': NOTE_P4, 's4': NOTE_P4, 'o4': NOTE_P4, 'm4': NOTE_P4}
S = sys.argv[2] if len(sys.argv) > 2 else "p3"; IDS = SETS[S]
if len(sys.argv) > 1 and sys.argv[1] == 'write':
    for f in sorted(glob.glob(here + '/written/[bh]*.jsonl')): [write.learn(e) for e in map(json.loads, open(f)) if e['id'] not in IDS]
    from concurrent.futures import ThreadPoolExecutor
    import subprocess
    write.W = out
    if S[0] == 's': write.MODEL = 'sonnet'
    if S[0] == 'o': write.EFFORT = 'low'  # Opus at low effort
    def one(i):  # one event a call, all at once; its pictures start as soon as it is written
        write.job(f'{S}-{i}', [i], NOTE.get(S, ''))
        e = json.loads(open(f'{out}/{S}-{i}.jsonl').readline())
        ns = []
        for k, t in enumerate(e['tellings'], 1):
            if t: n = f'{i}-{k}'; ns.append(n); open(f'{here}/prompts/{n}.txt', 'w').write(prompt(D[i]['tellings'][k - 1], t, D[i].get('source') in ('thrall', 'merc and thrall')))
        for n in ns * (S[0] == 'p'): subprocess.Popen([here + '/draw.sh', n], stdout=open(f'{out}/draw-{n}.log', 'w'), stderr=subprocess.STDOUT)
    with ThreadPoolExecutor(len(IDS)) as ex: list(ex.map(one, IDS))
    open(f'{out}/{S}.jsonl', 'w').write(''.join(open(f'{out}/{S}-{i}.jsonl').read() for i in IDS))
if len(sys.argv) > 1 and sys.argv[1] == 'prompts':
    E = {e['id']: e for e in map(json.loads, open(f'{out}/{S}.jsonl'))}; ids = []
    for i, e in E.items():
        for k, t in enumerate(e['tellings'], 1):
            n = f'{i}-{k}'; ids.append(n)
            open(f'{here}/prompts/{n}.txt', 'w').write(prompt({**D[i]['tellings'][k - 1], **({'place': t['place']} if t.get('place') else {})}, t, D[i].get('source') in ('thrall', 'merc and thrall')))
    open(f'{out}/ids-{S}.txt', 'w').write('\n'.join(ids) + '\n'); print(len(ids), 'prompts')
