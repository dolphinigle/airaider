"""The accepted new splashes in place, the old pictures and their sheets kept in raw/old-body: python3 -B redo_install.py -> raw/redo-sheets.json (whose sheet is drawn again)"""
import json,os
H=set(json.load(open('body/held-men.json'))); I=[i for i in json.load(open('raw/redo-all.json')) if i not in H]; nm=lambda i:i.replace('/','~'); n=w=0; go=[]
for i in I:
    k=nm(i); new=f'raw/pics/redo-{k}.png'; f=f'raw/pics/{k}.png'
    if not os.path.exists(new): print('NOT YET',i); continue
    go.append(i)
    if os.path.exists(f) and os.path.samefile(f,new): continue
    for o in(f'{k}.png',f'sheet-{k}.png'):
        a,b=f'raw/pics/{o}',f'raw/old-body/men-{o}'
        if os.path.exists(a):
            if os.path.exists(b): b=b[:-4]+'-2.png'
            assert not os.path.exists(b),b; os.rename(a,b); w+=1
    os.link(new,f); open(f'prompts/{k}.txt','w').write(open(f'prompts/redo-{k}.txt').read()); n+=1
json.dump(go,open('raw/redo-sheets.json','w')); print('in place',n,'old kept',w,'sheets to draw',sum(not os.path.exists(f'raw/pics/sheet-{nm(i)}.png') for i in go))
