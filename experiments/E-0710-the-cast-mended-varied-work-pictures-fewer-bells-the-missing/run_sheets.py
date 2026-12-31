"""The whole sprite run (the designer: "go ahead and do the sprite run"). Each sheet's prompt and inputs are made just before it is drawn and its copies cleared after.
  ROUND=x python3 -B sheetplan.py ; ROUND=x python3 -B run_sheets.py WIDTH [N]     N = only the first N (a test), or a JSON list of ids
Order: mercs, combat thralls' splashes, their sheets, work thralls. Log raw/run.log. Starts nothing new at 90% of the Codex week, under 5 GB of disk, or once raw/sp/STOP exists; run it again to go on."""
import json,os,sys,random,shutil,subprocess,threading,time,glob,re
from concurrent.futures import ThreadPoolExecutor
sys.exit('The run is over and its sheets are in Google Drive (v6-cast-sheets-png-2026-12), so all would be drawn again. New people: E-0763 sheets.sh')
ME=os.path.dirname(os.path.abspath(__file__)); W=int(sys.argv[1]); X=sys.argv[2] if len(sys.argv)>2 else ''; N=int(X) if X.isdigit() else None
P={'splash':[],**json.load(open(ME+'/raw/plan.json'))}; first=P['ready'][0]; json.dump([first],open(ME+'/raw/one-sheet-'+str(os.getpid())+'.json','w'))
G={'__name__':'pilot_sheets','__file__':ME+'/pilot.py'}; sys.argv=['pilot.py','sheet','list',ME+'/raw/one-sheet-'+str(os.getpid())+'.json']; exec(compile(open(ME+'/pilot.py').read(),ME+'/pilot.py','exec'),G); T,ART,W7,V6=G['T'],G['ART'],G['W7'],G['V6']
STOP=ME+'/raw/sp/STOP'; os.path.exists(STOP) and os.remove(STOP); LK=threading.Lock(); LG=threading.Lock(); bad=[]; n=[0]; run_bad=[0]
nm=lambda i:i.replace('/','~')
def log(*a):
    with LG: open(ME+'/raw/run.log','a').write(time.strftime('%d %H:%M ')+' '.join(map(str,a))+'\n')
def splash(i): return next((p for p in (f'{ME}/raw/pics/{nm(i)}.png',f'{V6}/{i}.webp',f'{W7}/raw/pics/{nm(i)}.png',f'{V6}/{i}.png') if os.path.exists(p)),None)
AN=json.load(open(ME+'/animals.json'))   # who turns into a real animal at work, and into what
HG={k:re.sub(r'^(small )?hanging ',r'\1',v) for k,v in json.load(open(ME+'/hang.json')).items()}   # what hangs from nothing the line names
def text(i):
    t=T.text(ART[i]); m='In both work pictures the thing they work on'; assert t.count(m)==1
    if i in HG: t=t.replace(m,f'The {HG[i]} hangs from a small wooden stand, seen whole. '+m)   # hang.py: else its rope ends in the air
    if i in AN: t=t.replace(m,AN[i]+' '+m)
    return t
def sheet(i):
    if os.path.exists(STOP) or os.path.exists(f'{ME}/raw/pics/sheet-{nm(i)}.png'): return
    s=splash(i)
    if not s: bad.append(('s',i)); return log('NO SPLASH',i)
    src=f'{ME}/raw/in/src/{i}.png'; cut=f"{ME}/raw/cut/raw/inputs/{i.replace('/','--')}.png"; inp=f'{ME}/raw/in/{nm(i)}.png'
    try:
        with LK: os.makedirs(os.path.dirname(src),exist_ok=True); shutil.copy(s,src); T.S.cut(i); shutil.move(cut,inp); os.remove(src); open(f'{ME}/prompts/sheet-{nm(i)}.txt','w').write(text(i))
        r=subprocess.run(['nice','./draw.sh','sheet-'+nm(i),'raw/in/template.png',f'raw/in/{nm(i)}.png'],cwd=ME,capture_output=True,text=True).stdout.strip()
    except Exception as e: r='ERROR '+repr(e)
    done('s',i,f'{ME}/raw/pics/sheet-{nm(i)}.png',r)
    if os.path.exists(inp): os.remove(inp)
def spl(i):
    if os.path.exists(STOP) or splash(i): return
    r=subprocess.run(['nice','./draw.sh',nm(i)],cwd=W7,capture_output=True,text=True).stdout.strip(); done('p',i,f'{W7}/raw/pics/{nm(i)}.png',r)
def done(k,i,f,r):
    ok=os.path.exists(f); n[0]+=ok; run_bad[0]=0 if ok else run_bad[0]+1; log('ok' if ok else 'FAILED',k,i,r.replace('\n',' / ')[-300:] if not ok else r.split()[1] if len(r.split())>1 else '')
    if not ok: bad.append((k,i))
    if run_bad[0]>=20: log('20 failures in a row: stopped'); open(STOP,'w').write('x')
def watch():
    while True:
        try: u=int(re.search(r'"usedPercent": (\d+)',subprocess.run(['python3','/tmp/claude-1000/s/949761096634/scratchpad/codexleft.py'],capture_output=True,text=True,timeout=60).stdout).group(1)); free=shutil.disk_usage('/mnt/work').free>>30; log('used',u,'% free disk',free,'GB, drawn',n[0]); (u>=90 or free<5) and open(STOP,'w').write('x')
        except Exception as e: log('no reading',repr(e))
        time.sleep(240)
threading.Thread(target=watch,daemon=True).start(); r=random.Random(3420); mix=lambda L:(r.shuffle(L),L)[1]; th=lambda i:'/thrall-' in i; new={os.path.basename(f)[:-4].replace('~','/') for f in glob.glob(W7+'/prompts/*.txt')}; new={i for i in new if i in ART}
HOLD=set(json.load(open(ME+'/raw/hold.json'))) if os.path.exists(ME+'/raw/hold.json') else set(); rd=[i for i in P['ready'] if i not in HOLD]; Q=[(sheet,i) for i in mix([i for i in rd if not th(i)])]+[(spl,i) for i in mix(P['splash'][:])]+[(sheet,i) for i in mix([i for i in rd if i in new and th(i)]+P['splash'])]+[(sheet,i) for i in mix([i for i in rd if th(i) and i not in new])]
Q=[(sheet,i) for i in json.load(open(X))] if X and N is None else Q[:N]; log('START',len(Q),'pictures, width',W)
for k in (1,2):
    with ThreadPoolExecutor(W) as ex: list(ex.map(lambda q:q[0](q[1]),Q))
    if os.path.exists(STOP) or not bad: break
    Q=[(sheet if t=='s' else spl,i) for t,i in bad]; bad.clear(); log('once more',len(Q))
log('END drawn',n[0],'failed',len(bad),'STOPPED' if os.path.exists(STOP) else '')
