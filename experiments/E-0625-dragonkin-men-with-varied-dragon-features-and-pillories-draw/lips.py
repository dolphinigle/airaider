"""E-0625: the designer, 2026-12-23: "the trex one, dont show teeth when their snout is closed". The six T-rex men, by hand: no teeth in the look, lips that cover them, no fang over a closed mouth. Run after `heads.py snoutlines`, before `heads.py save`"""
import json,glob
H=glob.glob('/home/irvan/airaider/4/experiments/E-0625*')[0]; LIPS='firm scaly lips that cover his teeth when his mouth is closed'
X={ # id: (face old>new, look old>new, faces, pose old>new)
'thrall-athletics-5':([('massive, deep snout and big teeth','massive, deep snout, '+LIPS)],[('a massive snout and big teeth','a massive snout, '+LIPS)],['lips squeezed, holding in a joke','weeping with laughter, mouth wide open','cross-eyed mock scowl, lips pressed shut','grin gone, mouth open, eyes bulging'],[]),
'thrall-tailoring-1':([('massive, scarred snout with huge teeth, a brutal, heavy jaw with lower fangs showing','massive, scarred snout, '+LIPS+', a brutal, heavy jaw')],[('massive scarred snout and huge teeth','massive scarred snout, '+LIPS)],['fierce cross-eyed squint, lips tight','eyes shut, tender closed-mouth smile','roaring, jaws open, brows low','wide guilty stare, lips clamped'],[('glowering with one fang showing','glowering, mouth closed')]),
'animal-handling-5':([('massive, deep snout with big teeth just showing','massive, deep snout, '+LIPS)],[('massive deep snout and big teeth','massive deep snout, '+LIPS)],['lips pushed out, chuffing like bears','eyes half shut, small closed-mouth smile','growling, jaws open, brows low','head low, sniffing, eyes wide'],[('his still, heavy stare on the viewer, fangs just showing','his still, heavy stare on the viewer, mouth closed')]),
'cooking-5':([('broad, noble snout with big clean teeth','broad, noble snout, '+LIPS)],[('broad noble snout, big clean teeth','broad noble snout, '+LIPS)],None,[]),
'artistry-4':([('massive square snout with huge bared teeth, an immense jaw with two lower fangs showing','massive square snout, '+LIPS+', an immense jaw')],[('massive square snout, huge bared teeth','massive square snout, '+LIPS)],['scowling, lips rounded in soft hum','eyes closed, crooning, brows melting','silent hushing glare, lips pressed shut','voice cracked, mouth snapped shut, blushing'],[]),
'mining-3':([('straight, powerful snout, big even teeth and clean cheek ridges','straight, powerful snout, '+LIPS+', clean cheek ridges')],[('straight powerful snout, big even teeth','straight powerful snout, '+LIPS)],None,[]),
}
def rep(t,ab,i):
    for a,b in ab:
        if b in t: continue
        assert t.count(a)==1,(i,a,t); t=t.replace(a,b)
    return t
done=set()
for k in ('merc','thrall'):
    p=f'{H}/written-{k}.json'; W=json.load(open(p))
    for w in W:
        if w['id'] in X:
            f,l,q,_=X[w['id']]; w['face']=rep(w['face'],f,w['id']); w['look']=rep(w['look'],l,w['id']); w['faces']=q or w['faces']; done.add(w['id'])
    json.dump(W,open(p,'w'),indent=0,ensure_ascii=False)
assert done==set(X)
for p in glob.glob(f'{H}/../E-0620*/dragonkin-man-*/batches/*.json'):
    s=n=open(p).read()
    for i in X: 
        for a,b in X[i][3]: n=n.replace(a,b)
    if n!=s: open(p,'w').write(n); print('pose fixed',p[-40:])
