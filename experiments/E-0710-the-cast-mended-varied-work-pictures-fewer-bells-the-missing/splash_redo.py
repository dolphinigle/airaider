"""12 combat thrall splashes with a real fault Haiku saw twice (4 a child, 4 limbs, 3 a cut face, 1 topless fairies): their lines mended in E-0707's table and prompts. Blood, bells and low necklines are allowed (art.md; pt 3238 only asks for fewer bells). python3 -B splash_redo.py go"""
import json,glob,os,sys
GO=sys.argv[1:]==['go']; H=os.path.dirname(os.path.abspath(__file__)); W=glob.glob(H+'/../E-0707-*')[0]
R='''catkin-man~thrall-crossbow-2|pose|a shivering new captive|a shivering, bearded, grown new captive
catkin-woman~thrall-natural-weapons-1|pose|a pinned, baffled gladiator|a pinned, baffled gladiator, his dusty face unhurt
dragonkin-woman~thrall-two-handed-graceful-1|pose|her chained opponent's helmet plume flies off|the plume flies off the closed steel helmet of her chained opponent
easterner-man~thrall-blood-1|pose|two frightened captives|two frightened, grown captives with unhurt faces
easterner-man~thrall-fire-1|pose|He lies on his back, holding a huge soup cauldron up on his flaming feet|He sits on a stool with both bare feet stretched out, small flames on his soles heating a soup cauldron on a tripod, hands behind his head
northerner-woman~thrall-fae-2|pose|a ring of glowing fairies|a ring of glowing fairies in petal dresses
northerner-woman~thrall-spirit-unorthodox-1|place|with weeping cooks and hungry thralls|with three weeping bearded cooks and broad-shouldered, hungry men on the benches
orc-man~thrall-bow-2|pose|He leans on the cage bars, tucking a rose|He leans his back on the cage bars, one hand hooked in his waistband, the other tucking a rose
orc-man~thrall-single-weapon-1|pose|He lies along a thick branch, his long wrist chain dangling|He sits astride a thick branch, back against the trunk, both hands resting on his knee, his long wrist chain dangling
southerner-woman~thrall-faith-2|pose|hauling a dangling fellow captive up|hauling a dangling, broad-shouldered, bearded fellow captive up
westerner-man~thrall-lightning-1|pose|He sits hunched on a step, fat pigeons|He sits hunched on a step, his two hands locked in the neck plank at either side of his head, elbows on his knees, fat pigeons
westerner-woman~thrall-two-handed-heavy-2|place|hungry captives waiting with empty bowls|hungry, bearded men waiting with empty bowls'''
E={}
for l in R.split('\n'): n,f,a,b=l.split('|'); E.setdefault(n,[]).append((f,a,b))
bad=json.load(open(H+'/splash-redo.json')); assert set(E)==set(bad),set(bad)^set(E); c=0
for t in {n.split('~')[0] for n in E}:
    p=f'{W}/splash/tables/{t}.json'; raw=open(p).read(); q=json.loads(raw)
    for x in q:
        for f,a,b in E.get(f"{t}~{x['id']}",[]): assert x[f].count(a)==1,(t,x['id'],f,a); x[f]=x[f].replace(a,b); c+=1
    if GO: open(p,'w').write(json.dumps(q,indent=1 if raw.startswith('[\n ') else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
for n,L in E.items():
    p=f'{W}/prompts/{n}.txt'; t=open(p).read()
    for f,a,b in L:
        assert t.count(a)==1,(n,a,t.count(a)); t=t.replace(a,b)
    if GO: open(p,'w').write(t)
print(c,'changes',len(E),'people','written' if GO else 'dry')
