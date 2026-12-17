# E-0553 (the designer 2026-12-18: "slice of life i mean things like dragonkin in winter, etc basically no stake things", "the existing
# events have many slice of life events which is amazing"): the old 1★ events written before that rule (raw/reslice.json, by slice.py's
# second step) are written again whole as slices of life. python3 reslice.py N -> raw/reslice/<batch>.jsonl, merged into written/,
# the old file kept in raw/before-reslice/. Safe to stop and start: a merged batch is skipped.
import json, os, sys, glob, shutil
from concurrent.futures import ThreadPoolExecutor
import write
here = write.here; W0 = write.W; M = here + '/raw/reslice'; OLD = here + '/raw/before-reslice'; os.makedirs(M, exist_ok=True); os.makedirs(OLD, exist_ok=True)
REDO = set(json.load(open(here + '/raw/reslice.json')))
def batch(f):
    name = os.path.basename(f)[:-6]
    if os.path.exists(f'{OLD}/{name}.jsonl'): return
    xs = [json.loads(l) for l in open(f)]; ids = [e['id'] for e in xs if e['id'] in REDO]
    if not ids: return
    print(f'{name}: {len(ids)} old 1★ events to write again as slices of life', flush=True)
    write.job(name, ids)
    new = {x['id']: x for x in map(json.loads, open(f'{M}/{name}.jsonl'))} if os.path.exists(f'{M}/{name}.jsonl') else {}
    if not new: print(name, 'no answer; left as it was', flush=True); return
    shutil.copy(f, f'{OLD}/{name}.jsonl')
    open(f + '.tmp', 'w').write(''.join(json.dumps(new.get(e['id'], e), ensure_ascii=False) + '\n' for e in xs)); os.rename(f + '.tmp', f)
if __name__ == '__main__':
    for f in sorted(glob.glob(W0 + '/[bh]*.jsonl')): [write.learn(e) for e in map(json.loads, open(f))]
    write.W = M
    def run(f):
        try: batch(f)
        except Exception as x: print(f, 'failed:', str(x)[:200], flush=True)
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(run, sorted(glob.glob(W0 + '/[bh]*.jsonl'))))
