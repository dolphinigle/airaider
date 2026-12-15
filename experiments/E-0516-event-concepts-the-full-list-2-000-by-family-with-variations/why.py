# E-0516: the events' trigger phrases as the engine's "Why" pool (D-1103 point 1573; the designer: "for events, you need to also say the
# requirements, if any, of that. e.g., "smart merc in library" etc. its fun for player to know what tirggers it.").
# python3 why.py -> v5/src/engine/data/pools/event-why.json {id: [phrase, ...]}: each list event's authored `triggers` (list/*.jsonl, the
# variations' in derive/*.jsonl), verbatim; the engine fills {A} {B} {faction} {other} at fire time (events/list/fire.ts whyLine).
import json, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '../../v5/src/engine/data/pools/event-why.json')
ids = [e['id'] for e in json.load(open(os.path.join(HERE, '../../v5/src/engine/data/events-list.json')))]
tr = {}
for f in sorted(glob.glob(os.path.join(HERE, 'list/*.jsonl'))) + sorted(glob.glob(os.path.join(HERE, 'derive/*.jsonl'))):
    for line in open(f):
        try: e = json.loads(line)
        except Exception: continue
        if e.get('id') and isinstance(e.get('triggers'), list): tr.setdefault(e['id'], [t.strip() for t in e['triggers'] if t.strip()])
missing = [i for i in ids if i not in tr]
assert not missing, missing[:10]
json.dump({i: tr[i] for i in ids}, open(OUT, 'w'), ensure_ascii=False, indent=0)
print(len(ids), 'events,', sum(len(tr[i]) for i in ids), 'phrases ->', os.path.relpath(OUT, HERE))
