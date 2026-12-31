"""E-0626: draws every prompt on the Codex subscription, safe to stop (touch STOP in the data folder) and to start again. First every table's first looks, then the second ones, so a part run is a fair part of every race.
  nohup python3 -B run.py [AT ONCE] > /mnt/work/airaider-splash/run.log &     python3 run.py state"""
import fcntl,glob,hashlib,json,os,random,re,shutil,subprocess,sys,tempfile,threading,time,collections
D='/mnt/work/airaider-splash'; H=os.path.dirname(os.path.abspath(__file__)); K=glob.glob(H+'/../E-0619-*')[0]; STOP=D+'/STOP'; GEN=os.path.expanduser('~/.codex/generated_images')
def todo():
    J=[(f.split('/')[-2],os.path.basename(f)[:-4]) for f in glob.glob(D+'/prompts/*/*.txt')]
    F=open(D+'/first.txt').read().split() if os.path.exists(D+'/first.txt') else []   # ids to draw before the rest
    return sorted(J,key=lambda j:('/'.join(j) not in F,int(j[1].rsplit('-',1)[1]),hashlib.md5('/'.join(j).encode()).hexdigest()))
def paused(): return set(open(D+'/paused.txt').read().split()) if os.path.exists(D+'/paused.txt') else set()   # tables on hold, read before every picture
pic=lambda j:f'{D}/pics/{j[0]}/{j[1]}.png'
has=lambda j:os.path.exists(pic(j)) or os.path.exists(pic(j)[:-3]+'webp')   # the final set is WebP since 31 December 2026: never draw it again
def rows(): return [json.loads(l) for l in open(D+'/log.jsonl')] if os.path.exists(D+'/log.jsonl') else []
def state():
    J=todo(); R=rows(); no={tuple(r['id']) for r in R if r['what']=='refused'}; n=sum(has(j) for j in J); ok=[r for r in R if r['what']=='ok']
    last=[r for r in ok if r['t']>time.time()-3600]; print(f"{n} of {len(J)} drawn, {len([j for j in no if not has(j)])} refused, {len(last)} in the last hour, {sum(1 for r in R if r['what']=='limit')} limit waits, {collections.Counter(r['what'] for r in R)}; faces not cut: {sum(1 for r in ok if not r.get('key'))}; free {shutil.disk_usage(D).free>>30} GB")
if sys.argv[1:]==['state']: state(); sys.exit()
ONE=[tuple(a.split('/')) for a in sys.argv[2:]] if sys.argv[1:2]==['one'] else []   # python3 run.py one TABLE/ID..: redraws a faulty picture beside the big run; the old one goes to redo/
N=int(sys.argv[1]) if len(sys.argv)>1 and not ONE else 6
if not ONE: lock=open(D+'/lock','w'); fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
for p in ('OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL','CODEX_THREAD_ID'): os.environ.pop(p,None)   # never the paid API
R=rows(); refused={tuple(r['id']) for r in R if r['what']=='refused'}; Q=[j for j in todo() if not has(j) and j not in refused]; tries=collections.Counter(); mu=threading.Lock(); wait_until=[0]; bad=[0]
def log(j,what,**k):
    with mu: open(D+'/log.jsonl','a').write(json.dumps(dict(id=j,what=what,t=int(time.time()),**k))+'\n'); print(time.strftime('%H:%M'),'/'.join(j),what,k.get('s',''),k.get('why',''),flush=True)
def draw(j):
    if os.path.exists(pic(j)): return
    o=pic(j); os.makedirs(os.path.dirname(o),exist_ok=True); os.makedirs(f'{D}/keyed/{j[0]}',exist_ok=True); w=tempfile.mkdtemp(prefix='splash-'); tmp=w+'/out.png'; t=time.time()
    b=f'Use the built-in Codex image tool once on the ChatGPT subscription. Read "{D}/prompts/{j[0]}/{j[1]}.txt" and pass its whole text verbatim as the prompt. Set transparent_background false. Pass no referenced images. Locate the generated PNG from output_hint and copy its unmodified bytes to "{tmp}". Report the saved path or the exact provider error.'
    try: p=subprocess.run(['timeout','-k','30','900','codex','exec','--ignore-user-config','--ignore-rules','--skip-git-repo-check','--ephemeral','--enable','code_mode','--enable','image_generation','-m','gpt-6.2-sol','-c','model_reasoning_effort="low"','-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-s','danger-full-access','--',b],cwd=w,stdin=subprocess.DEVNULL,capture_output=True,text=True,errors='replace'); out,err=p.stdout,p.stderr
    except Exception as e: out,err='',str(e)
    s=int(time.time()-t); ok=os.path.exists(tmp) and os.path.getsize(tmp)>300000 and open(tmp,'rb').read(8)==b'\x89PNG\r\n\x1a\n'
    if ok:
        shutil.move(tmp,o+'.part'); os.rename(o+'.part',o); bad[0]=0
        k=subprocess.run(['nice','-n','10','python3','-B',K+'/facekey.py',o,f'{D}/keyed/{j[0]}/{j[1]}.png'],capture_output=True,text=True); m=re.search(r"\{.*\}",k.stdout); log(j,'ok',s=s,key=m.group(0)[:160] if k.returncode==0 and m else '')
        for g in set(re.findall(re.escape(GEN)+r'/[0-9a-f-]{36}(?=/)',err+out)):   # Codex's own second copy of this very picture
            f=glob.glob(g+'/*')
            if len(f)==1 and os.path.getsize(f[0])==os.path.getsize(o) and open(f[0],'rb').read()==open(o,'rb').read(): os.remove(f[0]); os.rmdir(g)
    else:
        a=out[-1500:]; e=a+err[-3000:]; open(f'{D}/logs/{j[0]}-{j[1]}.txt','w').write(a+'\n----\n'+err[-6000:])
        if re.search(r'moderation_blocked|safety system|safety_violations',e): log(j,'refused',s=s,why=(re.search(r'safety_violations=\[([^\]]*)',e) or [0,'?'])[1])
        elif re.search(r'usage limit|rate.?limit|too many requests|\b429\b|quota|try again (?:at|in)',e,re.I):
            with mu: wait_until[0]=max(wait_until[0],time.time()+1200); Q.append(j)
            log(j,'limit',why=(re.search(r'[^\n]*(?:usage limit|rate.?limit|too many requests|\b429\b|quota|try again)[^\n]*',e,re.I) or [''])[0][:200])
        else:
            tries[j]+=1; bad[0]+=1; log(j,'failed',s=s,why=a.strip()[-160:].replace('\n',' '))
            with mu:
                if tries[j]<3: Q.append(j)
                if bad[0]>=N*2: wait_until[0]=time.time()+900; bad[0]=0
    shutil.rmtree(w,ignore_errors=True)
if ONE:
    for j in ONE:
        if os.path.exists(pic(j)): os.makedirs(D+'/redo',exist_ok=True); shutil.move(pic(j),f'{D}/redo/{j[0]}-{j[1]}-{int(time.time())}.png')
        draw(j)
    sys.exit()
def worker(n):
    time.sleep(n*4)
    while not os.path.exists(STOP):
        if time.time()<wait_until[0]: time.sleep(20); continue
        if shutil.disk_usage(D).free<20<<30 or shutil.disk_usage(os.path.expanduser('~')).free<4<<30: print('disk is low, stopping'); return
        with mu:   # first.txt is read before every picture, so ids can jump the queue without a stop
            F=open(D+'/first.txt').read().split() if os.path.exists(D+'/first.txt') else []; P=paused(); G=[k for k,q in enumerate(Q) if q[0] not in P]; n=next((k for k in G if '/'.join(Q[k]) in F),G[0] if G else None); j=Q.pop(n) if G else None
        if not j: return
        draw(j)
print(len(Q),'to draw,',N,'at once',flush=True); W=[threading.Thread(target=worker,args=(n,)) for n in range(N)]; [w.start() for w in W]; [w.join() for w in W]; state()
