"""Cut the samples and write page/data.js. usage: build.py full_dir site_dir"""
import json,re,sys,os,subprocess,shutil
from multiprocessing import Pool
import numpy as np
full,site=sys.argv[1:]; R=json.load(open('raw/an.json')); P=json.load(open('proposals.json'))
OMIT={'GoNotGently.mp3':'in the game','InTheField.mp3':'another cut of a track in the game','WalkInThePark.mp3':'another cut of a track in the game','RunningWaters.mp3':'another cut of a track in the game','RP-DirtRoadTraveler.mp3':'another cut of a track in the game','ColdMorning.mp3':'rejected by the designer, point 1468'}
GUEST=('hugh','christofi','mya shaw','rob wood')
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower().removesuffix('.mp3')).strip('-')
def clean(t): return re.sub(r'\s*\(?:?\d*:\d\d\s*\)?|\s+Hs$|\s*\+$','',t).strip()
G=[('Epic, cinematic and orchestral',('soundtrack','symphony'),'His soundtrack list, minus what is proposed: suspense, comedy, horror and drama.'),('Acoustic, folk and country',('acoustic','folk','country','bluegrass','ballad','ethnic','gospel'),'Most of this list is in the game already.'),('Easy listening and meditative',('easy listening','meditative'),'Pop-flavoured background music.'),('Rock',('rock','hard rock','punk rock'),'Modern band sound. A few could be fights.'),('Blues, jazz and funk',('blues','jazz','jazz+funk','acid jazz','pop/funk','reggae'),'Wrong period for the hold.'),('Electronic, dance and pop',('electronic','dance','house','techno','top 40','hip-hop','trip-hop','lo-fi'),'Modern sound, included so you can judge his whole range.'),('Other',('other',),'His own leftovers list.')]
T=[];groups=[]
def add(f,st,g,use='',why=''):
    r=R[f]; gen=r['genre'].strip(); gen='Top 40' if gen.lower()=='top 40' else gen.replace('+',' + ').title() if gen.upper()!=gen or 1 else gen
    T.append(dict(id=slug(f),title=clean(r['title']),set=st,group=g,use=use,why=why,genre=gen,tempo=r['tempo'].strip(),mood=r['mood'].replace('Meloncholy','Melancholy'),dur=r['dur'],url='https://audionautix.com/Music/'+__import__('urllib.parse').parse.quote(r['href'].split('/')[-1]),_f=f))
for g,n,note,L in P:
    groups.append(dict(id=g,set='proposed',name=n,note=note))
    for f,u,w in L: add(f,'proposed',g,u,w)
done={t['_f'] for t in T}
who=lambda r:' '.join(r['tags'].get(k,'') for k in('artist','composer','album_artist')).lower()
rest=[f for f in R if f not in done and f not in OMIT]
guest=[f for f in rest if 'guest' in R[f]['mood'].lower() or any(g in who(R[f]) for g in GUEST)]
xmas=[f for f in rest if f not in guest and 'christmas' in R[f]['mood'].lower() or f=='Noel.mp3']
for i,(n,gs,note) in enumerate(G):
    L=[f for f in rest if f not in guest and f not in xmas and R[f]['genre'].lower().strip() in gs]
    if L: groups.append(dict(id=f'r{i}',set='rest',name=n,note=note)); [add(f,'rest',f'r{i}') for f in L]
groups.append(dict(id='xmas',set='rest',name='Christmas carols',note='Real-world carols, so they do not fit the game world.')); [add(f,'rest','xmas') for f in xmas]
groups.append(dict(id='guest',set='rest',name='Written by or with someone else',note='The file tags or his site name another composer. The site licenses them the same way, but I would leave them out unless you love one, and then ask him first.')); [add(f,'rest','guest') for f in guest]
left=set(R)-{t['_f'] for t in T}-set(OMIT); assert not left,left
assert len({t['id'] for t in T})==len(T)
def cut(t):
    n=60 if t['set']=='proposed' else 30; r=R[t['_f']]; s=r['start60'] if n==60 else r['start30']; out=f"{site}/s/{t['id']}.mp3"
    n=min(n,r['dur']); src=os.path.join(full,t['_f'].replace('/','_')); io=['ffmpeg','-v','error','-threads','1','-ss',str(s),'-t',str(n),'-i',src]
    x=np.frombuffer(subprocess.run(io+['-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
    gain=float(np.clip(-18-10*np.log10(np.mean(x**2)+1e-9),-15,18))
    q=subprocess.run(io+['-af',f'volume={gain:.1f}dB,alimiter=limit=0.89:level=0,afade=in:d=0.15,afade=out:st={max(0,len(x)/22050-1.2):.2f}:d=1.2','-map_metadata','-1','-metadata',f"title={t['title']}",'-metadata','artist=Jason Shaw, audionautix.com','-metadata','copyright=CC BY 4.0','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','96k','-y',out],capture_output=True,text=True)
    return t['id'],q.returncode,q.stderr[-200:],len(x)/22050
if __name__=='__main__':
    shutil.copy('page/index.html',site); os.makedirs(site+'/s',exist_ok=True)
    np_=sum(t['set']=='proposed' for t in T)
    lead=f"We already use 53 of his tracks. These are the ones we do not: {np_} I would try in the game, and the other {len(T)-np_} so you can judge his whole range. I have not heard them; I picked by his own labels and by measuring the audio against our music."
    lic=[["What it is","All free music on audionautix.com is released under CC BY 4.0. His FAQ says yes to making money from it and names video games as an allowed use."],["What we must do","Credit him in the game, link the license and say if we changed a track. The game's music credits already do this for the 53 we use."],["What we may not do","Sell or release the music on its own, for example as a paid soundtrack album, or claim it as ours."],["Not exclusive","Anyone else can use the same tracks, and many videos do. He does not sell exclusive rights."],["Can it be withdrawn?","The license cannot be revoked while we keep to its terms."],["File tags","I read the tags inside all 347 files. None says non-commercial, no-derivatives or share-alike. Some older files say Creative Commons 3.0 where the site now says 4.0. We follow the site."],["Other composers",f"{len(guest)} tracks name someone besides him, mostly Hugh Shaw and Christopher Christofi. They have their own group under Everything else and none is proposed."]]
    D=dict(lead=lead,license=lic,groups=groups,tracks=[{k:v for k,v in t.items() if k!='_f'} for t in T])
    open(site+'/data.js','w').write('window.DATA={"lead":'+json.dumps(lead)+',\n"license":'+json.dumps(lic)+',\n"groups":'+json.dumps(groups)+',\n"tracks":[\n'+',\n'.join(json.dumps(t) for t in D['tracks'])+'\n]};\n')
    print('proposed',np_,'rest',len(T)-np_,'guest',len(guest),'xmas',len(xmas),'omitted',OMIT)
    todo=[t for t in T if not os.path.exists(f"{site}/s/{t['id']}.mp3")]
    with Pool(3) as p: out=p.map(cut,todo,4)
    bad=[o for o in out if o[1] or o[3]<4]; print('cut',len(out),'bad',bad)
