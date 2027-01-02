"""The game's files.  python3 export.py -> assets v6/decorations: <id>.webp, decorations.json (one line a decoration)"""
import json, os, shutil, sys, tabs, epic, table as A, fx, effects5 as F, list_check as LC; from PIL import Image
OUT=os.environ.get('OUT','/mnt/work/airaider/assets/v6/decorations/'); ROOM={'Smithing':['Smithy','Armory'],'Cooking':['Kitchen','Mess Hall'],'Lore':['Library','Scriptorium'],'Nature':['Garden','Farm']}
W,H=420,505; WALL=250
# a beam of light: from x, y (share of the picture), angle in degrees (0 = right, -90 = up), length (share of the picture's height), width at the lens and at the end (shares of the length)
BEAM={'spotlight':{'x':.6,'y':.232,'angle':-20,'length':1.2,'from':.19,'to':.6,'color':'#fff0c0'}}
def size(w,h,mw,mh): k=min(mw/w,mh/h); return [round(w*k),round(h*k)]
def foot(im):   # the middle of what touches the ground, share of the width
    a=im.getchannel('A').crop((0,round(im.height*.96),im.width,im.height)).point(lambda v:255 if v>90 else 0).getbbox(); return round((a[0]+a[2])/2/im.width,3) if a else .5
def main():
    os.makedirs(OUT,exist_ok=True); P=json.load(open('points-all.json')); P7=json.load(open('points7.json')); sk=[l.split(' | ') for l in open('skills.txt').read().split('\n') if l and l[0]!='#']; rooms={f[0]:[x.strip() for x in f[1].split(',')] for f in sk}; pick=json.load(open('picks.json')) if os.path.exists('picks.json') else {}
    o={}
    def add(i,name,kind,frm,what,wall,unl,eff,mot,rm=None):
        f=pick.get(i,i); shutil.copy(f'raw/all/{f}.webp',f'{OUT}{i}.webp'); im=Image.open(f'{OUT}{i}.webp').convert('RGBA'); name=' '.join(w if w in('of','the','on','a','in') else w[0].upper()+w[1:] for w in name.replace("'",'’').split(' ')); d={'name':name,'tab':tabs.tab(i),'from':{'kind':kind,'name':frm},'text':what,'copies':'unlimited' if unl else 'one','places':['room','wall'] if wall else ['room'],'pixels':list(im.size),'foot':foot(im),'inRoom':size(*im.size,W,H)}
        if wall: d['inWall']=size(*im.size,WALL,H)
        if rm: d['suits']=rm
        o[i]=d|{'motion':mot,'effects':eff}
    for r in A.rows():
        p=P[r['id']]; add(r['id'],r['name'],{'Goals':'goal'}.get(r['group'],'achievement'),r['from'].replace("'",'’'),r['what'].replace("'",'’'),r['wall'],r['unlimited'],fx.effects(r,p),fx.motion(r,p))
        rod=next((q for q in p if q['name'] in('crossbar','golden rod')),None)
        if rod: o[r['id']]['flag']={'cloth':'hanging','x':round(rod['x']/100,4),'y':round(rod['y']/100,4),'w':round(rod['w']*.8/100,4)}
    for l in sk:
        s=l[0]; k,v=next((k,v) for k,v in epic.L.items() if v[0]==s) if s!='Lore' else ('globe',(s,'','Star globe','')); i=A.slug(v[2]); im=Image.open(f'raw/all/{i}.webp'); slim=im.width*H/im.height<=275
        eff=F.one(k,P7['t-'+k]) if k!='globe' else F.one('globe',[{**q,'name':'ball'} for q in P['star-globe']]); add(i,v[2],'achievement','Master of a skill: '+s,(epic.L[k][3] if k!='globe' else 'A globe of dark blue glass with golden stars shining inside it.').replace("'",'’'),slim,False,eff,[],rooms[s])
    LY=json.load(open('layers.json')); lay=[]
    for i,m in LY.items():   # the moving part is a drawing of its own
        o[i]['motion']=[m]
        for k in('part','still','front'):
            if k in m: shutil.copy(f'raw/all/{m[k]}.webp',f'{OUT}{m[k]}.webp'); lay.append(m[k])
    b=BEAM['spotlight']; o['spotlight']['beam']=b
    assert len(o)==169,len(o); extra=[f for f in os.listdir(OUT) if f.endswith('.webp') and f[:-5] not in o and f[:-5] not in lay]
    for f in extra: print('gone from the list, removed',f); os.remove(OUT+f)
    open(OUT+'decorations.json','w').write('{\n'+',\n'.join(json.dumps(k)+': '+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in o.items())+'\n}\n')
    import collections; print(len(o),collections.Counter((d['from']['kind'],d['copies']) for d in o.values()),'wall',sum('wall' in d['places'] for d in o.values()),'moving part',sum(bool(d['motion']) for d in o.values()),'no effect',[k for k,d in o.items() if not d['effects']],round(sum(os.path.getsize(f'{OUT}{k}.webp') for k in o)/1e6,1),'MB')
if __name__=='__main__': main()
