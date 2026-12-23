import json, sys, numpy as np
from PIL import Image
from scipy import ndimage
W='/mnt/work/airaider-splash/pages/anim/'; PICK=json.load(open(W+'pick.json'))   # {"wolf": "wolf-3", ...}
def feet(f):
    a=np.array(Image.open(W+'grid/'+f))[...,3]>40; b=a[470:506].any(0); l,k=ndimage.label(b); o=[]
    for i in range(1,k+1):
        x=np.where(l==i)[0]
        if len(x)>25: o.append([int(x.mean()),495])
    return o
O={}; WM=json.load(open(W+'grid/walk-marks.json'))
for u in ['wolf','orc','sabre']:
    M=json.load(open(f'{W}grid/{u}-marks.json')); O[u]={}
    for f,m in M.items():
        m['file']=f'{u}-{f}.png'
        for s in ('near','far'): m[s+'Foot']=m.get(s+'Foot') or None
        O[u][f]=m
    fa=feet(f'{u}-walk.png'); assert len(fa)==2,(u,fa); O[u]['walk']['nearFoot'],O[u]['walk']['farFoot']=fa[1],fa[0]
    fb=feet(f'{u}-walk-b.png'); O[u]['walk-b']['nearFoot']=fb[0]
    n=PICK[u]
    for i in (1,2,3,4):
        m=dict(WM[f'{n}-w{1 if i<3 else 3}']); m['file']=f'{n}-w{i}.png'; m['still']=[]
        for k in ('tools','loose'): m[k]=m.get(k) or []
        if i in (1,3):
            ft=feet(m['file']); assert len(ft)==2,(m['file'],ft); m['nearFoot'],m['farFoot']=(ft[1],ft[0]) if i==1 else (ft[0],ft[1])
        else: m['nearFoot']=m['farFoot']=None
        O[u]['w%d'%i]=m
open(W+'marks.js','w').write('const MARKS='+json.dumps(O)+';'); print({u:[(k,O[u][k]['nearFoot'],O[u][k]['farFoot']) for k in ('walk','walk-b','w1','w3')] for u in O})
T={'WALKTEXT':'<p>The main problem is that the same leg leads every step, so the walk looks like a limp. The picture model kept drawing it that way. Now it gets a stick figure with one red and one blue leg to copy, and it draws both steps correctly.</p>',
'WORKTEXT':'<p>A swap at a steady beat looks like two photos. Games with few drawings vary the timing instead: hold, strike in under a tenth of a second, stop on the hit, lift slowly.</p>',
'ATTACKTEXT':'<p>The blow itself is almost instant, so it needs no drawing in between. The wind-up before it and the freeze on the hit make it feel heavy. Shown with a close-range weapon; bows and spells would get their own release.</p>',
'TAIL':'''<section><div class="in"><h2>What other games do</h2><table>
<tr><th>Puppets</th><td>One drawing is cut into parts and moved on bones. This is the standard for 2D games with many characters: <a href="https://us.esotericsoftware.com/spine-showcase-all">Cult of the Lamb and Return to Monkey Island</a> do it with a tool called Spine, and so does <a href="https://steamcommunity.com/app/262060/discussions/0/617329505864157334/">Darkest Dungeon</a>. It needs hand work on every character, which we can’t do for 5,482.</td></tr>
<tr><th>Few drawings, strong timing</th><td>Snap to the hit pose, then let hair and cloth carry the motion (<a href="https://skullgirls.com/?p=118">Skullgirls’ lead animator</a> describes this for fast, strong attacks). Many action games also freeze both fighters for a moment on the hit, as <a href="https://www.ssbwiki.com/Hitlag">Smash Bros.</a> does. I use 0.1 seconds.</td></tr>
<tr><th>My pick for us</th><td>Both ideas together. We keep the two drawings and Godot bends them, as it already does for the idle breathing. Godot has this <a href="https://docs.godotengine.org/en/stable/tutorials/animation/2d_skeletons.html">built in</a>.</td></tr></table>
<h2 style="margin-top:22px">What it would cost</h2><table>
<tr><th>Sheet</th><td>No extra cells. The second walk cell changes from “passing” to “the other leg in front”.</td></tr>
<tr><th>Body points</th><td>Each sprite needs points for the head, hands, feet and tool. Haiku read them here, in several tries with corrections. That has to become reliable before we do 5,482 units.</td></tr>
<tr><th>Not proven yet</th><td>These samples run in the browser, not in Godot. Long robes, wings and four-legged foes are not tested.</td></tr></table></div></section>'''}
s=open(W+'page.html').read()
for k,v in T.items(): assert s.count(k)==1,k; s=s.replace(k,v.replace('`',"'").replace('\n',' '))
open(W+'index.html','w').write(s)
