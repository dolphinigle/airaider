"""Who has 'bulge: large' in the table row, and whose finished splash was drawn from a text without it: python3 -B bulge_list.py -> body/men-left-to-redraw.{json,md}"""
import json,re,os,glob,collections,shutil
from redo_fix import E as FX
W7=glob.glob('../E-0707-*')[0]; VP='/mnt/work/airaider/airaider-splash-v6/prompts/'; V='/mnt/work/airaider/airaider-splash-v6/pics'; nm=lambda i:i.replace('/','~'); R={}
for f in glob.glob('../E-0564-*/tables/*-man/rows/*.json')+glob.glob('../E-0707-*/tables/*-man/rows/*.json'):
    r=f.split('/tables/')[1].split('/')[0]
    for x in json.load(open(f)): R[x['id'] if '/' in x['id'] else r+'/'+x['id']]=x
def cur(i):   # the finished splash and the text it was drawn from
    for p,t in((f'raw/pics/{nm(i)}.png',f'prompts/{nm(i)}.txt'),(f'{V}/{i}.webp',next((t for t in(f'prompts/{nm(i)}.txt',f'{W7}/prompts/{nm(i)}.txt') if os.path.exists(t)),VP+i+'.txt')),(f'{W7}/raw/pics/{nm(i)}.png',f'{W7}/prompts/{nm(i)}.txt'),(f'{V}/{i}.png',VP+i+'.txt')):
        if os.path.exists(p): return os.path.realpath(p),open(t).read() if os.path.exists(t) else ''
    return '',''
def sh(i): return next((os.path.realpath(p) for p in(f'raw/pics/sheet-{nm(i)}.png',f"/mnt/work/airaider/airaider-splash/pages/pose10/out/{i.replace('/','--')}.png") if os.path.exists(p)),'')
o=json.load(open('raw/old-heavy.json')); B={i:b for b,I in o.items() for i in I}; T={'musclegut':'Beefy','bear':'Burly','chubby':'Chubby','bara':'Muscular','hunk':'Hunk'}
big=[i for i,x in R.items() if x.get('bulge')=='large']; c=collections.Counter(); L=[]
for i in big:
    p,t=cur(i); has='crotch' in t; c[(T.get(R[i]['body'],R[i]['body']),'heavy redraw' if i in B else 'not redrawn','has it' if has else 'text lacks it' if t else 'no text' )]+=1
    if i in B: L.append({'id':i,'name':R[i]['name'],'body':T[B[i]],'bulge':'large','now':'in the text' if has else 'missing from the text','splash':p,'sheet':sh(i)})
for k,n in sorted(c.items()): print(n,*k)
if __name__=='__main__':
    H=set(json.load(open('body/held-men.json'))); new=[x['id'] for x in L if x['id'] not in H]; print('to add',len(new),new); assert H<={x['id'] for x in L}
    json.dump(new,open('raw/bulge-new.json','w')); json.dump(L,open('raw/bulge-list.json','w'),ensure_ascii=False)
    print('of the new, drawn already',sum(os.path.exists(f'raw/pics/redo-{nm(i)}.png') for i in new))
