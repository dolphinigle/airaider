"""The other session's 167 splashes in place; the old pictures and sheets kept in raw/old-body: python3 -B late_install.py [skip.json] -> raw/late-sheets.json. Their texts stay in prompts/late-*.txt"""
import json,os,sys
skip=set(json.load(open(sys.argv[1]))) if len(sys.argv)>1 else set(); nm=lambda i:i.replace('/','~'); n=w=0; go=[]
for i in json.load(open('body/held-men.json')):
    if i in skip: continue
    k=nm(i); new=f'raw/pics/late-{k}.png'; f=f'raw/pics/{k}.png'; go.append(i)
    if os.path.exists(f) and os.path.samefile(f,new): continue
    for o in(f'{k}.png',f'sheet-{k}.png'):
        a,b=f'raw/pics/{o}',f'raw/old-body/men-{o}'
        if os.path.exists(a):
            if os.path.exists(b): b=b[:-4]+'-2.png'
            assert not os.path.exists(b),b; os.rename(a,b); w+=1
    os.link(new,f); n+=1
json.dump(go,open('raw/late-sheets.json','w')); print('in place',n,'old kept',w,'sheets to draw',sum(not os.path.exists(f'raw/pics/sheet-{nm(i)}.png') for i in go))
