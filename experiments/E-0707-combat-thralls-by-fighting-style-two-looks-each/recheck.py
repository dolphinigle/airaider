"""the last reader: only the pictures that changed since splash/before (nobody has read those), against the person and against the race's own; python3 -B recheck.py"""
import json,os,sys
import all as A
t=sys.argv[1]; B={x['id']:x for x in json.load(open(f'{A.H}/splash/before/{t}.json'))}; ids=[x['id'] for x in A.load(t) if any(x[k]!=B[x['id']][k] for k in ('pose','place','out','res','kit','look'))]
print(*(A.read(t,ids) if ids else (t,'none')),len(ids),'read')
