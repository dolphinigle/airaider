import json,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
import tally as T
W=[r for r in json.load(open('rows.json')) if r[3] in('wolf','dog','fox')]+[['Housamo',n,0,'?',''] for n in os.environ.get('MORE','').split(',') if n]
P='Look at %s: %s, a furry man from the game %s. Is he a wolf, a dog, a jackal (slim snout, very tall upright pointed ears, lean, often black or sandy, often Egyptian dress), a fox or a coyote? Judge from the picture and from what you know of the character. One JSON line, nothing else: {"animal":"wolf, dog, jackal, fox, coyote or other","known":"what the game or its fans say he is, or nothing","why":"at most 12 words"}'
def one(a):
    r,k=a; o=f'jk/{T.key(r[1])}-{k}.txt'; q=[('hs/' if r[0]=='Housamo' else 'ls/')+T.key(r[1])+'.jpg']; q+=[x for x in ['dogs/'+T.key(r[1])+'.jpg'] if os.path.exists(x)]
    if not os.path.exists(o):
        t=subprocess.run(['claude','-p',P%(' and '.join(os.path.abspath(x) for x in q),r[1],'Tokyo Afterschool Summoners' if r[0]=='Housamo' else r[0]),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=100).stdout
        if '{' in t: open(o,'w').write(t)
    try: return json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return None
with ThreadPoolExecutor(9) as ex: A=list(ex.map(one,[(r,k) for r in W for k in(0,)]))
for r,x in zip(W,A): print(r[1],r[3],'|',x and (x['animal'],x['known'][:70],x['why'][:80]))
