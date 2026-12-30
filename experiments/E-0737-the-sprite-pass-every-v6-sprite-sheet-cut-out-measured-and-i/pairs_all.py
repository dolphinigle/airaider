"""Every pair of the whole cast lined up (pairs.py) from the finished read: python3 -B pairs_all.py [names..] -> raw/pairs/<u>.json; what is there is skipped. Needs only the first pass (raw/raw2); writes nothing into raw/data2, which final.py build makes later."""
import sys,os,json,glob; sys.path[:0]=[glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../E-0738-*')[0]]; A=sys.argv[1:]; sys.argv=['x']
import final, pairs, read; from concurrent.futures import ProcessPoolExecutor
pairs.RAW, pairs.DATA, pairs.load = read.RAW, '/nowhere', final.load; O=final.R+'/pairs'; os.makedirs(O,exist_ok=True)
def one(u):
    f=f'{O}/{u}.json'
    if os.path.exists(f): return u,'there'
    try:
        fr=final.load(u)[0]; D={}; d0=read.DATA; read.DATA=final.R+'/tmp/first-data'; os.makedirs(read.DATA,exist_ok=True)
        try: D=json.loads(json.dumps(read.build(u,'',fr),default=float))['frames']
        finally: read.DATA=d0
        d=pairs.pair(u,fr,D); json.dump(d,open(f+'.part','w'),separators=(',',':')); os.replace(f+'.part',f); return u,'ok' if len(d)==2 else 'one pair only'
    except Exception as e: return u,'ERR '+repr(e)[:200]
if __name__=='__main__':
    import collections; U=A or sorted(i.replace('/','--') for i in json.load(open(final.R+'/people.json'))); c=collections.Counter()
    with ProcessPoolExecutor(3) as X:
        for u,r in X.map(one,U,chunksize=4):
            c[r[:3]]+=1
            if r not in ('ok','there'): print(u,r,flush=True)
    print(dict(c))
