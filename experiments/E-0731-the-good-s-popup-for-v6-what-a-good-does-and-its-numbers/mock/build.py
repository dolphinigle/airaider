# The good's popup: its data (v5's uses, the goods list's stock) and pictures into raw/page. Run from the experiment folder.
import json, glob, os, shutil, random, re
from PIL import Image
R='../../'; W=json.load(open(glob.glob(R+'experiments/E-0670*/where.json')[0])); C=glob.glob(R+'experiments/E-0670*/raw/cut')[0]
V=json.load(open('mock/v5-goods.json')); G=V['goods']; slug=lambda s:re.sub(r'[^a-z]+','-',s.lower()).strip('-')
s=open(glob.glob(R+'experiments/E-0669*/mock/play/goods-data.js')[0]).read(); L=json.loads(s[s.index('['):s.rindex(']')+1])
ST={x['n'].lower():x for b in L for x in b['L']}
def ic(key,name,px=192):
    if key not in W: print('no icon',key); return
    if os.path.exists(f'raw/page/i/{name}.webp'): return   # delete the file to make it again
    im=Image.open(f'{C}/{W[key]}.webp').convert('RGBA'); im.thumbnail((px,px),Image.LANCZOS); im.save(f'raw/page/i/{name}.webp',quality=90,method=4)
BL={x['makers'][0][0] for x in G.values()}|{u[2] for x in G.values() for u in x['users']}
W.setdefault("Buildings / Broker's Hall",next((v for k,v in W.items() if k.startswith('Buildings / Broker')),None) or W['Buildings / Embassy'])
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(3) as ex: list(ex.map(lambda g: ic('Goods / '+g[0].upper()+g[1:],'g-'+slug(g),320),sorted(G)))
BL.add('Market')
for b in sorted(BL): ic('Buildings / '+b,'b-'+slug(b),128)
for k,n in {'Company numbers / Morale':'morale','Company numbers / Terror':'terror','Company numbers / Effectiveness':'eff','Company numbers / Gold':'gold','States of things and buildings / Locked':'lock','Buttons / Build here':'build','States of things and buildings / Switched off':'swoff','States of things and buildings / Out of stock':'out'}.items(): ic(k,n,96)
ITEM={'Climbing rope':'+25% on skill checks','Whetstone':'+15% damage','Padded jack':'+15% HP','Map':'+100% on skill checks','Healing draught':'Heals 30% HP, once','Smelling salts':'Stands up again, once',
 'Coating: Venom':'Stops Vampiric foes','Coating: Corrosive':'Stops Thorns','Coating: Soulbane':'Stops Ethereal foes','Withering rite':'Stops Regenerating foes','Null ward':'Stops Mirrored foes','Vigil charm':'Stops ambushes',
 'Fire ward scroll':'−47% Fire damage','Frost ward scroll':'−47% Frost damage','Storm ward scroll':'−47% Storm damage','Shrapnel Bomb':'Breaks Iron-skinned foes','Spirit Bomb':'Breaks Hex-skinned foes','Dark Bomb':'Breaks Radiant-skinned foes',
 'Turn undead scroll':'Weakens Undying foes','Coating: Melting':'Weakens Ironclad foes','Chilling elixir':'Weakens Frenzied foes','Blinding smoke':'Weakens Herculean foes'}
for n in ITEM: ic('Battle items / '+(n if 'Coating' not in n else n.split(': ')[1]+' coating'),'t-'+slug(n),128)
NAMES=dict(re.findall(r"(\w+)=(?:'|\")([^'\"]+(?:'s [A-Z]\w+)?)(?:'|\")",open(glob.glob(R+'experiments/E-0678*/carvings.py')[0]).read())); inv={v:k for k,v in NAMES.items()}
for b in {x['makers'][0][0] for x in G.values()}: shutil.copy(f"{R}docs/img/concept-art/building-strips/{inv[b]}.webp",f'raw/page/i/s-{slug(b)}.webp')
TB={}   # building tiers a material goes into
for l in V['materialLines'].values():
    for i,h in enumerate(l['halves']):
        for g in h: TB.setdefault(g,set()).add(i//2+1)
GONE={'Library','Colosseum','Salon','Hunter\'s Lodge','Training Pit','Training Ground','Discipline Yard','Thrall Mess','Captive Yard','Mess Hall','Tavern','Bathhouse','Laundry','Infirmary','Common Room','Dormitory','Arsenal'}|{b['b'] for b in L if not b['late']}
item_t={'Map':2,'Healing draught':2,'Smelling salts':2,'Climbing rope':1,'Whetstone':1,'Padded jack':1,'Turn undead scroll':4,'Coating: Melting':4,'Chilling elixir':4,'Blinding smoke':4}
ld=json.load(open(R+'v5/src/engine/data/ledger.json')); nt={(n,r['label']):r['tier'] for k in('needs','dreads') for n,rr in ld[k].items() for r in rr}
TXT={l.split(' | ')[0]:l.rstrip('\n').split(' | ')[1:] for l in open(R+'docs/design/goods.txt') if not l.startswith('#')}
for k in('lye','soap','dye'): ST[k]['lock']=True   # the example company has not bought Lye (point 3658), nor what is made of it
NOT={('Kitchen','Firewood')}
O={}
for g,x in G.items():
    st=ST[g]; rnd=random.Random(g); U=[]
    for kind,label,b,need in x['users']:
        if kind=='recipe': u=dict(k='make',g=label,b=b,t=G[label]['tier'],off=bool(ST[label]['lock']))
        elif kind=='need':
            thr=b in('Thrall Mess','Discipline Yard','Captive Yard'); t=nt.get((need.replace('Thrall',''),label),1); u=dict(k='thrall' if thr else 'merc',l=label,b=b,t=t,off=b not in GONE or t>3 or (t==3 and rnd.random()<.35))
        elif kind=='toggle': tg=next(t for t in x['tog'] if t['l']==label and t['b']==b); u=dict(k='tog',l=label,b=b,p=tg['pct'],t=tg['t'],off=b not in GONE or (b,label) in NOT or tg['t']>3 or (tg['t']==3 and rnd.random()<.5))
        else: u=dict(k='item',l=label,b=b,e=ITEM[label],t=item_t.get(label,3),off=item_t.get(label,3)>2)
        u['nb']=int(b not in GONE); u['n']=rnd.randint(3,6); u['on']=0; U.append(u)
    lock=bool(st['lock']); act=[] if lock else [u for u in U if not u['off'] and u['k']!='item']
    for u in act: u['on']=int(u['k'] in('merc','thrall') or (u['k']=='tog' and rnd.random()<.6))
    for u in rnd.sample([u for u in act if u['k']=='make'],min(3,sum(u['k']=='make' for u in act))): u['on']=1
    used=sum(u['n'] for u in U if u['on']); mk=x['makers'][0]
    O[g]=dict(t=x['tier'],b=mk[0],inp=mk[2],st=0 if lock else st['st'],made=0 if lock else max(2,used+max(-6,min(9,st['made']-st['used']))),lock=int(lock),nb=int(mk[0] not in GONE),U=U,bt=sorted(TB.get(g,[])),gold=[0,4,6,8,10][x['tier']],f=TXT[g][1],c=TXT[g][0])
json.dump(O,open('raw/page/data.tmp','w')); open('raw/page/data.js','w').write('window.G='+json.dumps(O,separators=(',',':'),ensure_ascii=False)+';window.ORDER='+json.dumps([[b['b'],[x['n'].lower() for x in b['L'] if x['n'].lower() in O]] for b in L],ensure_ascii=False)); os.remove('raw/page/data.tmp')
src=glob.glob(R+'experiments/E-0703*/raw/page')[0]; shutil.copy(src+'/mw.woff2','raw/page/'); shutil.copy(src+'/i/ground.webp','raw/page/i/')
if not os.path.exists('raw/page/i/fort.webp'): Image.open(R+'docs/img/concept-art/screens/fort-2-goods-expanded.jpg').convert('RGB').resize((1920,1080)).save('raw/page/i/fort.webp',quality=82)
for f in('index.html','style.css','game.js'): shutil.copy('mock/play/'+f,'raw/page/')
r=sorted(O,key=lambda g:-sum(1 for u in O[g]['U'] if u['k']!='make')-(1 if O[g]['bt'] else 0)); print(len(O),'goods;',len(os.listdir('raw/page/i')),'pictures; most rows',[(g,len(O[g]['U'])) for g in r[:6]])
