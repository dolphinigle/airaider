import json,os,re,subprocess,io,glob,csv
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S=os.path.dirname(os.getcwd()); C=[]
def key(n): return re.sub('[^A-Za-z0-9]','_',n)
race=json.load(open(S+'/ak/race.json')); SUI={'Nian','Dusk','Ling','Shu','Chongyue','Yu','Ju','Wang',"Ho'olheyak"}
for k,n,r,s in race:
    if r in('龙','瓦伊凡','德拉克') or (n in SUI and r=='未公开'): C.append(('Arknights',n,'man' if s=='男' else 'woman',[f'ak:{k}_2',f'ak:{k}_1',]))
F=list(csv.DictReader(open(glob.glob('/home/irvan/airaider/4/experiments/E-0611*/samples/pose-census.csv')[0]))); G=glob.glob('/home/irvan/airaider/4/experiments/E-0611*')[0]+'/raw/img/'
seen={}
for r in F:
    if r['game']=='FGO' and re.search(r'^(Elisabeth B.thory$|Kiyohime|Ibuki-Douji|M.lusine|Vritra|Fafnir|Ryougi no|Draco|Tiamat$)',r['name']) and re.search('-a[34]$',r['id']): seen.setdefault((r['name'],r['id'].split('-')[1]),[]).append('file:'+r['id'])
for (n,i),f in seen.items(): C.append(('Fate/Grand Order',f'{n} {i}','woman',sorted(f)[::-1][:2]))
W=S+'/web/'; V=__import__('sys'); 
both=json.load(open(W+'both.json')); th={a['file']:c for a,b,c in json.load(open(W+'third.json')) if c}; H=json.load(open(W+'hgot.json')); HK={key(n):(n,x) for n,x in H.items()}
for a,b in both:
    r=th.get(a['file']) or b or a
    if 'dragon' in r['animal'].lower() or (a['file'].endswith(('Overlord.jpg','Fuxi.jpg','Cerastium.jpg','Shiratori.jpg'))):
        n=os.path.basename(a['file'])[:-4]; h=a['file'][0]=='h'; x=HK.get(n)
        C.append(('Tokyo Afterschool Summoners' if h else 'Live A Hero',x[0] if h and x else n.replace('_',' '),'woman' if a['sex'].startswith('w') else 'man',['old:'+a['file']]+([f'ho:{x[1][:-2]}02',f'ho:{x[1][:-2]}03'] if h and x else [])))
        if not h:
            ids=[q['id'] for q in F if q['game']=='Live A Hero' and q['name'].split(' ')[-1]==n]; C[-1][3].extend('file:'+i for i in dict.fromkeys(ids))
def one(c):
    g,n,s,src=c; out=[]
    for q in src:
        if len(out)==2: break
        p=f'pic/{key(g)[:4]}-{key(n)}-{len(out)}.jpg'
        if os.path.exists(p): out.append(p); continue
        t,v=q.split(':',1)
        try:
            if t=='old': im=Image.open(W+v)
            elif t=='file': im=Image.open(glob.glob(G+v+'.*')[0])
            else:
                u=f'https://raw.githubusercontent.com/yuanyan3060/ArknightsGameResource/main/skin/{v}b.png' if t=='ak' else f'https://cdn.housamo.xyz/housamo/unity/Android/fg/fg_{v}.png'
                im=Image.open(io.BytesIO(subprocess.run(['curl','-sfL','-m','40','-A','Mozilla/5.0',u],capture_output=True).stdout))
            a=im.convert('RGBA'); a=a.crop(a.getbbox()); bg=Image.new('RGB',a.size,'#aaa'); bg.paste(a,mask=a.split()[3]); bg.thumbnail((900,900)); bg.save(p,quality=90); out.append(p)
        except Exception as e: pass
    return [g,n,s,out]
with ThreadPoolExecutor(8) as ex: R=list(ex.map(one,C))
json.dump(R,open('list.json','w'),ensure_ascii=False); print(len(R)); [print(r) for r in R]
