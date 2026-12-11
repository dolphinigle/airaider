# E-0494: the thrall sets' (and any merc set's, by id) clips on E-0365's pipeline (raw/redo/<set>/<item>.wav + .json, run.mjs; port: v5/scripts/port-voices.mjs).
#   python3 clips.py stale [ids] [--move] items whose clip says another line than the set (or has no clip); --move puts the old clip aside
#   python3 clips.py redo ids              every clip of these sets put aside (a set voiced whole again)
#   python3 clips.py check [ids] [--move]  the clip checks after a run (E-0365's): every item present; a line said word for word (a gagged
#                                         item: no vowel in what was said); a line 0.25-3.0 s, a sound 0.15-2.5 s; --move puts failures aside
# Put aside = moved to raw/redo-first/<set>/<item>.<stamp>.wav/.json (E-0365's place for first takes), so run.mjs voices the item again.
import json, os, sys, glob, re, time
E = os.path.dirname(os.path.abspath(__file__)); E365 = glob.glob(os.path.normpath(E + '/../E-0365-*'))[0]
RAW, OLD = os.path.join(E365, 'raw', 'redo'), os.path.join(E365, 'raw', 'redo-first')
KEYS = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack']
ts = open(os.path.normpath(E + '/../../v5/src/engine/roster/archetypes.ts')).read()
GAGGED = set(re.findall(r"'([^']+)'", re.search(r'GAGGED[^=]*=\s*new Set\(\[(.*?)\]\)', ts, re.S).group(1)))
sets = {s['id']: s for f in ('thralls-men', 'thralls-women', 'sets-men', 'sets-women') for s in json.load(open(os.path.join(E365, f + '.json')))}
items = lambda s: s['job'] + s['quest'] + s['thanks'] + list(s['sounds'].values())
rec = lambda i, k: (lambda f: json.load(open(f)) if os.path.exists(f) else None)(os.path.join(RAW, i, f'{k}.json'))
stamp = time.strftime('%Y%m%d%H%M')
def aside(i, k):
    os.makedirs(os.path.join(OLD, i), exist_ok=True)
    for x in ('wav', 'json'):
        f = os.path.join(RAW, i, f'{k}.{x}')
        if os.path.exists(f): os.rename(f, os.path.join(OLD, i, f'{k}.{stamp}.{x}'))
args = [a for a in sys.argv[2:] if not a.startswith('--')]; move = '--move' in sys.argv
if sys.argv[1] == 'redo':  # python3 clips.py redo <ids>: every clip of these sets put aside (a set whose direction changed is voiced whole again)
    for i in args:
        for k in KEYS: aside(i, k)
    print('put aside:', ' '.join(args)); sys.exit()
bad = {}
for i, s in sets.items():
    if args and i not in args: continue
    for n, (k, line) in enumerate(zip(KEYS, items(s))):
        r = rec(i, k)
        if sys.argv[1] == 'stale':
            if not r or r['line'] != line: bad.setdefault(i, []).append(f"{k}: {r['line'] if r else '(none)'!r} -> {line!r}")
        else:
            why = ('missing' if not r else 'not this line' if r['line'] != line else f"said {r['said']!r}" if r['verbatim'] is False
                   else f"{r['secs']} s" if not ((0.25 <= r['secs'] <= 3.0) if n < 6 else (0.15 <= r['secs'] <= 2.5)) else None)
            if why: bad.setdefault(i, []).append(f'{k}: {why}')
for i, L in bad.items():
    print(i, '|', ' ; '.join(L))
    if move:
        for x in L: aside(i, x.split(':')[0])
print(len(bad), 'sets,', sum(map(len, bad.values())), 'items', '(moved aside)' if move else '')
print('ids:', ' '.join(bad))
