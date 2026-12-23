"""Stage 1 (rows): copy sources to the author cache and write candidate catalog rows with measured entrances.
Stage 2 (master N K): master shard N of K into the staging folder. Stage 3 (entries): choose each battle entrance that passes the
guide's check, then write the candidate catalog."""
import json,sys,re,shutil,hashlib,math,collections,subprocess
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(ROOT/'v6/tools/music')); import prepare as P
W=Path('/mnt/work/shaw-audition'); OUT=W/'masters'; ROWS=W/'rows.json'; CAND=W/'library.json'
R=json.load(open('raw/an.json')); L=json.load(open('placement.json'))
START={'Saharah.mp3':4,'ATallShip.mp3':10,'LegendsOfTheRiver.mp3':2,'Antarctica.mp3':12,'InAWorld.mp3':34,'TheGreatUnknown.mp3':6,'EventHorizon.mp3':14,'TheMightyKingdom.mp3':4}
ENTRY={'AshesOfAnEmpire.mp3':2,'EpicTVTheme.mp3':8,'RememberTheHeroes.mp3':6,'NightRunner.mp3':0,'TheHunter.mp3':2,'Assasins.mp3':2,'RP-FightScene.mp3':10,'EpicSeries.mp3':10,'LineOfFire.mp3':6,'IntenseSuspense.mp3':6,'HorrorEpic.mp3':14,'Pentagram.mp3':2,'OpusOne.mp3':10,'Tattoo.mp3':12,'TemptingFate.mp3':8,'LongLiveDeath.mp3':4}
def pcm(p,sr=16000): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def onset(x,t,sr=16000):
    "strongest attack within 1.2 s of t, a hair early"
    if t==0: return 0.
    h=sr//50; e=np.array([np.log(np.mean(x[i:i+h]**2)+1e-7) for i in range(int((t-1.2)*sr),int((t+1.2)*sr),h)])
    d=[e[i:i+4].mean()-e[max(0,i-4):i].mean() for i in range(4,len(e)-4)]; return round(t-1.2+(4+int(np.argmax(d)))/50-.03,2)
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def title(t): return re.sub(r'\s*\(:?\d*:?\d\d\s*\)?$','',t).strip()
def row(f,id_,**k):
    src=W/'full'/f; r=R[f]; page=next(p for p in r['pages'] if p!='new_stuff')
    dst=P.CACHE/(id_+'.mp3'); P.CACHE.mkdir(parents=True,exist_ok=True)
    if not dst.exists(): shutil.copy(src,dst)
    return dict(id=id_,title=title(r['title']),artist='Jason Shaw',license='CC BY 4.0',source='https://audionautix.com/free-music/'+page,download='https://audionautix.com/Music/'+r['href'].split('/')[-1].replace(' ','%20'),**k,source_sha256=P.digest(dst))
if sys.argv[1]=='rows':
    out=dict(hold=[],victory=[],battle=[])
    for s,fs in L['hold'].items():
        for f in fs: out['hold'].append(row(f,'hold-jason-shaw-'+slug(title(R[f]['title'])),seasons=[s]))
    for t,fs in L['victory'].items():
        for f in fs:
            x=pcm(W/'full'/f); s=onset(x,START.get(f,0)); y=x[int(s*16000):]; b=800
            e=np.array([np.mean(y[i:i+b]**2) for i in range(0,len(y)-b,b)]); end=min(len(y)/16000-.02,(np.nonzero(e>e.max()*10**-4.8)[0][-1]+1)*.05+.4)
            c=math.floor(end*100)/100; q=row(f,f'victory-{t}-jason-shaw-'+slug(title(R[f]['title'])))
            if s: q['source_start_seconds']=s
            q.update(clip_seconds=c,loop_start_seconds=round(c/4,4),terrain=t)
            if s: q['credit_note']=f'Edited to start at {s:g} s.'
            out['victory'].append(q); print(f,s,c)
    for t,fs in L['battle'].items():
        for f in fs: out['battle'].append([t,ENTRY.get(f,0),row(f,'quest-jason-shaw-'+slug(title(R[f]['title'])))])
    json.dump(out,open(ROWS,'w'),indent=1,ensure_ascii=False); print({k:len(v) for k,v in out.items()})
D=json.load(open(ROWS)); J=[(r,False) for r in D['hold']+D['victory']]+[(b[2],True) for b in D['battle']]
if sys.argv[1]=='master':
    n,k=map(int,sys.argv[2:])
    for i,(r,b) in enumerate(J):
        if i%k==n and not (OUT/(r['id']+'.ogg')).exists():
            try: P.master(r,P.CACHE,battle=b,output=OUT)
            except Exception as e: print('FAIL',r['id'],e,flush=True)
if sys.argv[1]=='entries':
    c=json.loads(P.CATALOG.read_text()); c['hold']+=D['hold']; c['victory']+=D['victory']
    sites=[s for s in c['routes'] if '/' in s]
    for t,want,r in D['battle']:
        p=OUT/(r['id']+'.ogg'); x=pcm(p); dur=len(x)/16000; ok=None
        for s in np.arange(want,dur-16,2):
            e=onset(x,float(s)) if s>=2 else 0.
            try: P.check_battle_entry(p,e); ok=e; break
            except ValueError as err: last=err
        print(r['id'],'wanted',want,'entry',ok,'' if ok is not None else last)
        r['entry_seconds']=ok if ok is not None else float(want)
        first=next(q for q in c['quest'] if q['terrain']==t)
        pid='score-'+r['id'][6:]; c['quest'].append(dict(id=pid,terrain=t,exploration=first['exploration'],battle=r))
        for _ in range(2):
            n=collections.Counter(c['routes'][s] for s in sites if s.startswith(t+'/')); n.pop(pid,None)
            donor,k=n.most_common(1)[0]
            if k<2: break
            site=[s for s in sites if s.startswith(t+'/') and c['routes'][s]==donor][-1]; c['routes'][site]=pid
    P.validate_catalog(c); CAND.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n'); print('valid; hold',len(c['hold']),'victory',len(c['victory']),'pairs',len(c['quest']),'recordings',len(list(P.all_tracks(c))),collections.Counter(h['seasons'][0] for h in c['hold']))
