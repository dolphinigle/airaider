import json,sys,re
rows=[]
for l in open(sys.argv[3] if len(sys.argv)>3 else '/home/irvan/airaider/1/v5/saves/ai-calls.jsonl'):
    try: j=json.loads(l)
    except: continue
    if j.get('kind')!='run' or j.get('status')!='ok': continue
    rows.append(j)
n=int(sys.argv[1]); off=int(sys.argv[2]) if len(sys.argv)>2 else 0
sel=rows[-(n+off):len(rows)-off] if off else rows[-n:]
for j in sel:
    u=j['prompt']['user']; 
    try: out=json.loads(j.get('raw') or '{}')
    except Exception as e: out={}
    print('=====',j['at'],j['id'])
    print(u)
    print('--- OUT')
    for k,v in out.items():
        if k=='intro': print('intro:', ' / '.join(f"{x['speaker']}: {x['text']}" for x in v))
        elif k=='reward': print('reward:', ' / '.join(f"{a}: {b.get('end')}" for a,b in v.items()))
        else:
            for part in ('before','after'):
                if part in v: print(f"{k} {part}:", ' / '.join(f"{x['speaker']}: {x['text']}" for x in v[part]))
