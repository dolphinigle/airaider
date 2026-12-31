"""game.txt's words -> the sources the particle system plays: what each kind of effect is made of, once, for all decorations."""
MIX=['#ff5a4a','#ffb03a','#ffe95a','#5aff7a','#4ad0ff','#6a7aff','#c86aff','#ff7ac8','#ffffff']
def s(t,p,c,k,w=1,h=1,dx=0,dy=0): return {'type':t,'x':round((p['x']+dx*p['w'])/100,4),'y':round((p['y']+dy*p['h'])/100,4),'w':round(p['w']*w/100,4),'h':round(p['h']*h/100,4),'color':c,'strength':k}
def atleast(p,w,h): return {**p,'w':max(p['w'],w),'h':max(p['h'],h)}
K={'candle':lambda p,c:[s('flame',p,c or '#ffb03c',2,.8,.8),s('magic',atleast(p,8,5),c or '#ffb545',2,1.8,1.5)],
 'fire':lambda p,c:[s('flame',p,c,2,.45,.8,dx=d) for d in((-.28,0,.28) if p['w']>16 else (0,))]+[s('embers',p,c,2,.7,.6),s('magic',p,c,1,.8,.7)],
 'lamp':lambda p,c:[s('magic',p,c,2,.8,.8),s('fireflies',p,c,1,1.4,1.4)],
 'glow':lambda p,c:[s('magic',p,c,2,.65,.65),s('fireflies',atleast(p,14,12),c,2,1.25,1.25)],
 'shine':lambda p,c:[s('glint',p,c,3,.85,.85)],
 'petals':lambda p,c:[s('petals',p,c,3,.9,.5)],'leaves':lambda p,c:[s('leaves',p,c,2,.9,.5)],
 'steam':lambda p,c:[s('steam',atleast(p,8,4),c,2,.8,.5,dy=-.4)],'smoke':lambda p,c:[s('smoke',atleast(p,8,4),c,2,.6,.4,dy=-.4)],
 'fall':lambda p,c:[s('flow',p,c,3),s('spray',{'x':p['x'],'y':p['y']+p['h']/2,'w':max(p['w'],8),'h':4},c,1)],
 'pool':lambda p,c:[s('water',p,c,3,.95,.9)],'mist':lambda p,c:[s('mist',atleast(p,20,8),c,2,1,.8)],
 'bubbles':lambda p,c:[s('bubbles',p,c,2,.7,.6)],'arcs':lambda p,c:[s('arcs',atleast(p,14,10),c,3)],'lava':lambda p,c:[s('lava',p,c,2)],
 'rays':lambda p,c:[s('rays',atleast(p,20,16),c,3,1.2,1.4)],'snow':lambda p,c:[s('snow',atleast(p,40,20),c,2,1.1,1)],
 'pollen':lambda p,c:[s('spores',p,c,3,1.1,.8)],'flies':lambda p,c:[s('fireflies',p,c,3,1.2,1.1)],'drips':lambda p,c:[s('drips',p,c,2,.6,.5,dy=.25)],
 'sparks':lambda p,c:[s('sparks',atleast(p,6,4),c,2)],'wisps':lambda p,c:[s('wisps',p,c,2,1.1,1.1)],'frost':lambda p,c:[s('frost',p,c,2,.9,.9)]}
def effects(r,P):
    o=[]
    for name,_,spec in r['parts']:
        for i,q in enumerate([q for q in P if q['name']==name]):
            for e in spec.split('+'): k,_,c=e.partition(':'); o+=K[k](q,MIX[i%9] if c=='mix' else c)
        if name not in [q['name'] for q in P]: raise SystemExit(f'{r["id"]}: no place for {name}')
    return o
TOP={'tapestry','hanging branches','hanging feathers','red banner','iron cage'}
SEC={'sway':3.4,'bob':3.2,'turn':14,'swing':3.0,'rock':2.8}; AMT={'sway':2.5,'bob':2.2,'turn':360,'swing':7,'rock':3}
def motion(r,P):
    """[{kind, x, y, w, h, seconds, amount}]: sway, swing, rock: degrees to each side; bob: % of the picture's height; turn: once round in `seconds`"""
    if not r['motion']: return []
    k,n=r['motion'].split(' ',1); n=n.rstrip('*'); q=[{'x':50,'y':50,'w':100,'h':100}] if n.startswith('whole') else [q for q in P if q['name']==n]
    if not q: raise SystemExit(f'{r["id"]}: no place for {n}')
    return [{'kind':k,**{a:round(p[a]/100,4) for a in 'xywh'},**({'pivot':'top' if n in TOP or k=='swing' else 'bottom'} if k in('sway','swing','rock') else {}),'seconds':SEC[k],'amount':AMT[k]} for p in q]
