"""The heavy men drawn again in the final body words: draw prompts/redo-<k>.txt, Haiku looks for faults, the clean ones go in place (the old picture to raw/old-body/men-*).
python3 -B redraw_heavy.py WIDTH ids.json   carries on after a stop; log raw/redo.log, looks raw/redo-look.json; raw/sp/STOP-REDO or 90 % of the Codex week stops it"""
import sys,json,os,re,subprocess,threading,time,shutil,random
from concurrent.futures import ThreadPoolExecutor as X
sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); sys.dont_write_bytecode=True
from hk import ask
from PIL import Image
ME=os.path.dirname(os.path.abspath(__file__)); os.chdir(ME); W=int(sys.argv[1]); I=json.load(open(sys.argv[2])); random.Random(7).shuffle(I)
STOP='raw/sp/STOP-REDO'; os.path.exists(STOP) and os.remove(STOP); LK=threading.Lock(); LF='raw/redo-look.json'; LOOK=json.load(open(LF)) if os.path.exists(LF) else {}; HS=threading.Semaphore(4); nm=lambda i:i.replace('/','~'); os.makedirs('raw/redo-jpg',exist_ok=True); fails=[0]
Q='One painted splash of a fantasy man with four small faces at the right. List only REAL faults, or the single word NONE: a wrong number of arms, legs, hands, heads or tails on him; a child or a person who looks like a child; a baby animal; a Christian cross or church; a cut, bleeding or bruised face; gore; bare genitals; readable letters; his feet cut off by the edge; one of the four faces missing or of another man. Blood on weapons or ground, scars, chains, and his being fat or muscular are fine.'
def log(*a):
    with LK: open('raw/redo.log','a').write(time.strftime('%d %H:%M ')+' '.join(map(str,a))+'\n')
def one(i):
    k=nm(i); new=f'raw/pics/redo-{k}.png'
    if os.path.exists(STOP) or not os.path.exists(f'prompts/redo-{k}.txt'): return
    if not os.path.exists(new):
        r=subprocess.run(['nice','./draw.sh','redo-'+k],capture_output=True,text=True).stdout.strip()
        if not os.path.exists(new):
            fails[0]+=1; log('FAILED',i,r.replace('\n',' / ')[-250:]); fails[0]>=15 and open(STOP,'w').write('x'); return
        fails[0]=0; log('ok',i,r.split()[1] if len(r.split())>1 else '')
    if i not in LOOK:
        with HS:
            j=f'raw/redo-jpg/{k}.jpg'; Image.open(new).convert('RGB').save(j,quality=88)
            try: a=str(ask([os.path.abspath(j)],Q)).strip()
            except Exception as e: return log('NO LOOK',i,repr(e)[:120])
            os.remove(j)
        with LK: LOOK[i]=a; json.dump(LOOK,open(LF+'.t','w'),indent=0,ensure_ascii=False); os.replace(LF+'.t',LF)
def watch():
    while True:
        try: u=int(re.search(r'"usedPercent": (\d+)',subprocess.run(['python3','/tmp/claude-1000/s/949761096634/scratchpad/codexleft.py'],capture_output=True,text=True,timeout=60).stdout).group(1)); free=shutil.disk_usage('/mnt/work').free>>30; log('used',u,'% free disk',free,'GB, looked',len(LOOK)); (u>=90 or free<5) and open(STOP,'w').write('x')
        except Exception as e: log('no reading',repr(e))
        time.sleep(300)
threading.Thread(target=watch,daemon=True).start(); log('START',len(I),'width',W)
for n in (1,2):
    with X(W) as ex: list(ex.map(one,I))
log('END drawn',sum(os.path.exists(f'raw/pics/redo-{nm(i)}.png') for i in I),'of',len(I),'looked',len(LOOK))
