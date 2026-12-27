"""Pause the sheet run cleanly when Codex has LEFT percent left: no new picture starts, those being drawn are finished and kept.
  python3 -B pause_at.py LEFT [dry]     start again later with the draw line in HOWTO.md (it skips what is drawn)"""
import glob,os,re,shutil,signal,sys,time
import codexleft
OUT='/mnt/work/airaider-splash/pages/enemy2-rest/out'
def cmd(p):
    try: return open(f'/proc/{p}/cmdline').read().split('\0')
    except OSError: return []
P=[int(p) for p in os.listdir('/proc') if p.isdigit()]
run=[p for p in P if cmd(p)[:1]==['python3'] and 'twenty.py' in cmd(p) and 'sheet' in cmd(p)]; assert len(run)==1,run; run=run[0]
def kids():
    o={}
    for p in os.listdir('/proc'):
        if not p.isdigit(): continue
        c=cmd(p)
        if c[:1]!=['timeout'] : continue
        try: pp=int(open(f'/proc/{p}/stat').read().rsplit(')',1)[1].split()[1])
        except OSError: continue
        if pp==run:
            t=' '.join(c); o[int(p)]=(re.search(r'/prompts/([\w-]+)\.txt',t)[1],re.search(r'bytes to "([^"]+)"',t)[1])
    return o
def left():
    try: return 100-codexleft.left()['result']['rateLimits']['primary']['usedPercent']
    except Exception: return None
if 'dry' in sys.argv: print(run,left(),len(kids()),list(kids().values())[:2]); sys.exit()
bad=0; last=None
while cmd(run):
    n=left(); bad=0 if n is not None else bad+1
    if bad>=15: sys.exit('cannot read the Codex limit any more; the run goes on')
    if n is not None and n!=last: print(time.strftime('%H:%M'),n,'% left',len(glob.glob(OUT+'/sheet-*')),'sheets',flush=True); last=n
    if n is not None and n<=int(sys.argv[1]): break
    time.sleep(60)
else: print('the run ended by itself'); sys.exit()
os.kill(run,signal.SIGSTOP); K=kids(); t=time.time(); alive=lambda p: cmd(p)[:1]==['timeout']   # an ended child of a stopped parent has an empty command line
while any(map(alive,K)) and time.time()-t<960: time.sleep(3)
ok=0
for name,tmp in K.values():
    o=f'{OUT}/{name}.png'
    if os.path.exists(tmp) and os.path.getsize(tmp)>200000 and not os.path.exists(o): shutil.move(tmp,o); ok+=1
os.kill(run,signal.SIGKILL); print(time.strftime('%H:%M'),'PAUSED; last ones kept:',ok,'of',len(K),'; sheets:',len(glob.glob(OUT+'/sheet-*')))
