"""Brings the runs of all.sh (raw/b3-GROUP) and the envoys (raw/envoy) into raw/bulk: lines, dropped, calls, readings. python3 merge.py [try]   Each run is moved to raw/merged/ after; raw/bulk is copied to raw/bulk-before-merge first."""
import json, glob, os, shutil, sys, lines as L
from write import RAW, slug
B = RAW / 'bulk'; D = sorted(glob.glob(str(RAW / 'b3-*')) + glob.glob(str(RAW / 'envoy'))); n = 0
if 'try' not in sys.argv and not (RAW / 'bulk-before-merge').exists(): shutil.copytree(B, RAW / 'bulk-before-merge')
for d in D:
    m = 0
    for v in L.SPEAK:
        for sub in ('', 'read/'):
            p = f'{d}/{sub}{slug(v)}.jsonl'
            if os.path.exists(p):
                t = open(p).read(); [json.loads(l) for l in t.splitlines()]; m += t.count('\n') if not sub else 0
                if 'try' not in sys.argv: open(B / sub / f'{slug(v)}.jsonl', 'a').write(t)
    for f in ('dropped.jsonl', 'calls.jsonl', 'read/calls.log', 'read/traps.jsonl'):
        if os.path.exists(f'{d}/{f}') and 'try' not in sys.argv: open(B / f, 'a').write(open(f'{d}/{f}').read())
    print(os.path.basename(d), m, 'lines'); n += m
    if 'try' not in sys.argv: (RAW / 'merged').mkdir(exist_ok=True); shutil.move(d, RAW / 'merged' / os.path.basename(d))
print(n, 'lines')
