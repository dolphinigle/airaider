# E-0553 (D-1103 point 1702): mend what was written before the fixes of points 1688-1696 (written/b001-b042, h01-h09).
# Per batch: the reader reads the old tellings; every telling that moved place (raw/moved.json), that the reader flags, or that
# check.faults now faults is written again; the event's other tellings stand (passed as KEEP lines, as the pilot's drawn ones).
# python3 mend.py N [BATCH..] -> raw/mend/<batch>.jsonl (write.job, reader and second call included), then merged into written/
# with the old file kept in raw/before-mend/. Safe to stop and start: a merged batch is skipped.
import json, os, sys, glob, shutil
from concurrent.futures import ThreadPoolExecutor
import write
from check import faults, D
from reader import read as reader_read
here = write.here; W0 = write.W; M = here + '/raw/mend'; OLD = here + '/raw/before-mend'; os.makedirs(M, exist_ok=True); os.makedirs(OLD, exist_ok=True)
MOVED = {(i, k) for i, k, *_ in json.load(open(here + '/raw/moved.json'))}
def batch(name):
    if os.path.exists(f'{OLD}/{name}.jsonl'): return
    f = f'{W0}/{name}.jsonl'; xs = [json.loads(l) for l in open(f)]
    try: flags, _ = reader_read(xs, D)
    except Exception as x: print(name, 'reader:', str(x)[:120], flush=True); return
    redo = {}
    for e in xs:
        bad = {int(b.split()[1].rstrip(':')) for b in faults(e, D[e['id']]) if b.startswith('telling ')}
        ks = {k for k, t in enumerate(e['tellings'], 1) if t and ((e['id'], k) in MOVED or k in flags.get(e['id'], {}) or k in bad)} - set(write.KEEP.get(e['id'], {}))
        if ks: redo[e['id']] = ks
    with write.lock:
        for e in xs:
            if e['id'] in redo: write.KEEP[e['id']] = {**write.KEEP.get(e['id'], {}), **{k: (t, e) for k, t in enumerate(e['tellings'], 1) if t and k not in redo[e['id']]}}
    print(f'{name}: {sum(map(len, redo.values()))} tellings of {len(redo)}/{len(xs)} events to write again', flush=True)
    if redo: write.job(name, list(redo), note='\nSome tellings of these events are already written (KEEP): write only the others, each a different thing that happened; put null in the place of a KEEP telling.')
    new = {x['id']: x for x in map(json.loads, open(f'{M}/{name}.jsonl'))} if redo and os.path.exists(f'{M}/{name}.jsonl') else {}
    if redo and not new: print(name, 'no answer; left as it was', flush=True); return
    shutil.copy(f, f'{OLD}/{name}.jsonl')
    open(f + '.tmp', 'w').write(''.join(json.dumps(new.get(e['id'], e), ensure_ascii=False) + '\n' for e in xs)); os.rename(f + '.tmp', f)
if __name__ == '__main__':
    names = sys.argv[2:] or sorted(os.path.basename(f)[:-6] for f in glob.glob(write.W + '/[bh]*.jsonl') if os.path.basename(f)[:-6] <= 'b042' or f.split('/')[-1][0] == 'h')
    for f in sorted(glob.glob(W0 + '/[bh]*.jsonl')): [write.learn(e) for e in map(json.loads, open(f))]
    for x in write.KEEP: [write.used[D[x]['tellings'][k - 1]['place']].append(y['title']) or write.titles.setdefault(y['title'].lower(), x) for k, (y, _) in write.KEEP[x].items()]
    write.W = M  # write.job saves its answer in raw/mend
    def run(n):
        try: batch(n)
        except Exception as x: print(n, 'failed:', str(x)[:200], flush=True)
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(run, names))
