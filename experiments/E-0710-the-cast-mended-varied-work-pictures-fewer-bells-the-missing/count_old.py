"""How many finished pictures of the heavy men were drawn with the old body words: ROUND=x python3 -B count_old.py"""
import sys,re,json,collections,os,glob,contextlib,io
ME=os.path.dirname(os.path.abspath(__file__)); sys.argv=['x']; sys.path.insert(0,ME)
with contextlib.redirect_stdout(io.StringIO()):
    from work_all import R,A
os.chdir(ME); W7=glob.glob('../E-0707-*')[0]; V6='/mnt/work/airaider/airaider-splash-v6/pics'
nm=lambda i:i.replace('/','~')
def splash(i): return next((p for p in(f'raw/pics/{nm(i)}.png',f'{V6}/{i}.webp',f'{W7}/raw/pics/{nm(i)}.png',f'{V6}/{i}.png') if os.path.exists(p)),None)
new={os.path.basename(p)[4:-4] for p in glob.glob('raw/pics/men-*~*.png')}|{os.path.basename(p)[7:-4] for p in glob.glob('raw/pics/beefyc-*.png')}   # the nine in the accepted words
pat=re.compile(r'\b(big|huge|great|large|massive|enormous|vast|heavy|hanging)\b[\w, -]{0,18}\b(belly|gut|paunch)\b|pot-?belly|\bfat\b',re.I)
pr=lambda i:next((open(p).read() for p in(f'prompts/{nm(i)}.txt',f'{W7}/prompts/{nm(i)}.txt',f'{V6}/../prompts/{i}.txt') if os.path.exists(p)),'')
out={}
for b in('musclegut','bear','chubby'):
    c=collections.Counter(); ids=[]
    for k in R:
        i=k[1]
        if R[k]['body']!=b or '-man/' not in i: continue
        c['people']+=1; s=splash(i); sh=os.path.exists(f'raw/pics/sheet-{nm(i)}.png'); n=nm(i) in new
        c['splash']+=bool(s); c['sheet']+=sh; c['splash new words']+=n
        if s and not n: ids.append(i); c['old splash']+=1; c['old, sheet too']+=sh; t=pr(i); c['old with a prompt']+=bool(t); c['old, prompt says big belly']+=bool(pat.search(t))
        c['row says big belly']+=bool(pat.search(R[k].get('bodyText') or ''))
    out[b]=ids; print(b,dict(c))
json.dump(out,open('raw/old-heavy.json','w'))
import random; random.seed(3)
for b in('bear','chubby'): print(b,[ (R[k].get('bodyText') or '')[:130] for k in random.sample([k for k in R if R[k]['body']==b],5)])
