import json,os,re,subprocess,collections,glob,io,csv
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import tally as T
W=[r for r in json.load(open('rows.json')) if r[3] in('dog','fox')]; H=json.load(open('hgot.json')); C=glob.glob('/home/irvan/airaider/4/experiments/E-0611*')[0]
R=[r for r in csv.DictReader(open(C+'/samples/pose-census.csv')) if r['game']=='Live A Hero']
def pics(r):
    n=r[1]; h=r[0]=='Housamo'; a=('hs/' if h else 'ls/')+T.key(n)+'.jpg'; p='dogs/'+T.key(n)+'.jpg'
    if not os.path.exists(p):
        try:
            if h: im=Image.open(io.BytesIO(subprocess.run(['curl','-sfL','-m','40','-A','Mozilla/5.0',f'https://cdn.housamo.xyz/housamo/unity/Android/fg/fg_{H[n][:-2]}02.png'],capture_output=True).stdout)).convert('RGBA')
            else: im=Image.open(glob.glob(f"{C}/raw/img/{[x['id'] for x in R if x['name'].split(' ')[-1]==n][1]}.*")[0]).convert('RGBA')
            im=im.crop(im.getbbox()); b=Image.new('RGB',im.size,'#999'); b.paste(im,mask=im.split()[3]); b.thumbnail((800,800)); b.save(p,quality=90)
        except Exception: return [a]
    return [a,p]
P='''Look at %s: %s, a furry man from the game %s, drawn as a %s. Which breed or species is he? Judge by ears, snout, tail, markings and by what you know of the character. One JSON line, nothing else: {"breed":"the closest real breed or species","second":"next closest","coat":"colours in a few words","certain":"yes or no","known":"what you know of him, at most 12 words, or nothing"}'''
def one(a):
    r,k=a; o=f'dogs/{T.key(r[1])}-{k}.txt'
    if not os.path.exists(o):
        q=pics(r); t=subprocess.run(['claude','-p',P%(' and '.join(os.path.abspath(x) for x in q),r[1],'Tokyo Afterschool Summoners' if r[0]=='Housamo' else r[0],r[3]),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=100).stdout
        if '{' in t: open(o,'w').write(t)
    try: return json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return None
with ThreadPoolExecutor(8) as ex: A=list(ex.map(one,[(r,k) for r in W for k in(0,1,2)]))
O=[]
for i,r in enumerate(W):
    v=A[3*i:3*i+3]; O.append(dict(game=r[0],name=r[1],share=r[2],kind=r[3],reads=v)); print(r[0][:5],r[1],r[3],f'{100*r[2]:.1f}%','|',' / '.join(f"{x['breed']} (or {x['second']}) {x['certain']}; {x['coat']}; {x['known']}" if x else 'none' for x in v))
json.dump(O,open('dogs.json','w'),ensure_ascii=False,indent=1)
