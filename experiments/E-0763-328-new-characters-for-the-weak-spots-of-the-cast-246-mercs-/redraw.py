"""A faulty sheet is drawn again: python3 -B redraw.py   puts aside the sheet of everybody in redraw.json that is older than its entry's `n`-th try (raw/pics/out/sheet-ID-tryN.png), writes the mended line into sprites/mend.json (so sprites.py art() has it) and the prompt; then ./sheets.sh draws what is missing
redraw.json: {ID: {"why": "..", "n": 1, "who"|"surprised"|..: new line}}"""
import json,os,sprites as S; H=S.ME; D=json.load(open(H+'/redraw.json')); f=H+'/sprites/mend.json'; M=json.load(open(f)); os.makedirs(H+'/raw/pics/out',exist_ok=True); go=[]
def heads(t,d):     # `heads`: taller than the style's 2.5, for who kept coming out as a child
    a='2.5 heads tall, expressive mature faces, broad compact torsos'; assert t.count(a)==1; return t.replace(a,f"{d['heads']} heads tall, grown faces of people in their thirties with defined cheekbones and jaws and narrow eyes, broad adult torsos, long legs").replace('In every picture the face, the size','In every picture the character is plainly a grown adult in their thirties. In every picture the face, the size') if d.get('heads') else t
for n,d in D.items():
    o=f"{H}/raw/pics/out/sheet-{n}-try{d['n']}.png"; p=f'{H}/raw/pics/sheet-{n}.png'
    if os.path.exists(o) or d.get('refused') and os.path.exists(p): continue
    if os.path.exists(p): os.replace(p,o)
    i=n.replace('~','/'); new={k:v for k,v in d.items() if k in S.T.F or k in('who','torn')}
    if new: M.setdefault(i,{}).update(new)
    go.append(n)
    import re; q=H+'/raw/look/second.txt'; B=re.split(r'^(?=## \S+ \d+ )',open(q).read(),flags=re.M); open(q,'w').write(''.join(b for b in B if not b.startswith(f'## {n} '))); open(q[:-4]+'-old.txt','a').write(''.join(b for b in B if b.startswith(f'## {n} ')))     # what was seen on the old sheet
json.dump(M,open(f,'w'),indent=1,ensure_ascii=False); A=S.art(); [open(f'{H}/prompts/sheet-{n}.txt','w').write(heads(S.text(A[n.replace('~','/')]),D[n])) for n in go]; print(len(go),'to draw again:',*go)
