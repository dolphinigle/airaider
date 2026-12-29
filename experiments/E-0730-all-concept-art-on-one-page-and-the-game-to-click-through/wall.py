# python3 wall.py   reads wall.txt, writes wall.json (sections, pictures, captions); --make also writes the page's pictures (full and small) into $OUT
import os,re,sys,json,glob
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
H=os.path.dirname(os.path.abspath(__file__)); I=H+'/../../docs/img/'; OUT='/mnt/work/airaider/airaider-splash/pages/all-screens'
def nice(f):
    n=re.sub(r'\.\w+$','',os.path.basename(f)); n=re.sub(r'^(detail-)?\d+[a-z]?-','',n); n=re.sub(r'^(sky-isles)-[A-G]-',r'\1: ',n); n=re.sub(r'^(crypt|robbers-woods|snow-wastes)-\d+-',r'\1: ',n); n=re.sub(r'^(open|fort|broker)-(\d|T\d)',r'\2',n); n=re.sub(r'^\d-','',n); n=re.sub(r'-?T(\d)$',r' tier \1',n)
    return n.replace('-',' ').strip()
def sheet(k,out):
    A=I+'concept-art/'
    if k=='boxes': fs=sorted(f for f in glob.glob(A+'lootbox/boxes/box-*.webp')); w,h,c=190,190,10
    if k=='strips': fs=sorted(glob.glob(A+'building-strips/*.webp')); w,h,c=230,150,9
    if k=='unit-strips': fs=sorted(glob.glob(A+'merc/strips/*-*.webp')); w,h,c=90,190,14
    if k=='drawings': fs=[f for d in sorted(glob.glob('/mnt/work/airaider/assets/v6/paper-drawings/*')) for f in (d+'/two-handed-heavy.webp',d+'/artistry.webp')]; w,h,c=330,330,6
    if k=='icons': E6=glob.glob(H+'/../E-0670-*')[0]; W=json.load(open(E6+'/where.json')); Q={}; [Q.setdefault(a.split(' / ')[0],[]).append(b) for a,b in W.items()]; fs=[f'{E6}/raw/cut/{b}.webp' for g in('Goods','Buildings','Skills and attributes','Fighting styles','Needs','Damage types','Battle items','Company numbers') for b in Q[g][:22]]; w,h,c=96,96,20
    g=8; n=-(-len(fs)//c); S=Image.new('RGB',(c*(w+g)+g,n*(h+g)+g),(243,232,207))
    for i,f in enumerate(fs):
        m=Image.open(f).convert('RGBA'); m.thumbnail((w,h),Image.LANCZOS); S.paste(m,(g+i%c*(w+g)+(w-m.width)//2,g+i//c*(h+g)+(h-m.height)//2),m)
    S.save(out,'WEBP',quality=86); return S.size
def main():
    seen=set(); secs=[]; listed=set(re.findall(r'^([^\s#*|]+\.\w+) \|',open(H+'/wall.txt').read(),re.M))
    for l in open(H+'/wall.txt'):
        l=l.rstrip('\n')
        if l.startswith('## '): secs.append(dict(name=l[3:],pics=[])); continue
        if not l.strip() or l[0]=='#': continue
        f,_,cap=l.partition('|'); f=f.strip(); cap=cap.strip()
        if f.startswith('SHEET'): secs[-1]['pics'].append(dict(id='sheet-'+f.split()[1],src=f,cap=cap)); continue
        root='' if f[0]=='^' else 'concept-art/'; f=f.lstrip('^')
        fs=[f] if '*' not in f else sorted(x for x in (os.path.relpath(p,I+root) for p in glob.glob(I+root+f)) if re.search(r'\.(jpg|png|webp)$',x) and x not in listed)
        for x in fs:
            if x in seen: continue
            assert os.path.exists(I+root+x),x
            seen.add(x); c=cap if '*' not in f else (cap+' '+nice(x)).strip(); secs[-1]['pics'].append(dict(id=re.sub(r'\.\w+$','',x).replace('/','--').replace('screens--',''),src=root+x,cap=c[:1].upper()+c[1:]))
    return secs
def make(p):
    out,small=f"{OUT}/full/{p['id']}.webp",f"{OUT}/small/{p['id']}.webp"
    if p['src'].startswith('SHEET'):
        if not os.path.exists(out): sheet(p['src'].split()[1],out)
    elif not os.path.exists(out):
        im=Image.open(I+p['src']); im=im.convert('RGBA' if im.mode in('RGBA','P','LA') else 'RGB')
        if im.mode=='RGBA': b=Image.new('RGB',im.size,(233,221,196)); b.paste(im,(0,0),im); im=b
        im.thumbnail((1920,1920),Image.LANCZOS); im.save(out,'WEBP',quality=80,method=5)
    im=Image.open(out).convert('RGB'); s=im.size
    if not os.path.exists(small): im.thumbnail((440,440),Image.LANCZOS); im.save(small,'WEBP',quality=74,method=5)
    return p['id'],s
if __name__=='__main__':
    S=main(); P=[p for s in S for p in s['pics']]; ids=[p['id'] for p in P]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
    if '--make' in sys.argv:
        for d in('full','small'): os.makedirs(OUT+'/'+d,exist_ok=True)
        with ProcessPoolExecutor(2) as x: Z=dict(x.map(make,P))
        for p in P: p['w'],p['h']=Z[p['id']]
        json.dump(S,open(H+'/wall.json','w'),ensure_ascii=False,indent=0)
    for s in S: print(len(s['pics']),s['name'],'|',', '.join(p['cap'] for p in s['pics'][-3:]))
    print(len(P),'pictures')
