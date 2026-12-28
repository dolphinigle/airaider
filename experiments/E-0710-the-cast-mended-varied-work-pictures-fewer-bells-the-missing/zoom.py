"""Haiku on enlarged crops, asking for points; the bend of the hammer's haft is then computed. python3 zoom.py PNG.."""
import sys,os,re,json,math; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
T='/tmp/claude-1000/s/949761096634/scratchpad/zoom-'
def one(f):
    im=Image.open(f).convert('RGB'); W,H=im.size; n=os.path.basename(f)[:-4]; a=f"{T}{n}.png"; im.crop((0,0,int(W*.76),H)).save(a)
    w='the hammer: its head, its whole handle and the hand on it' if n[0]=='d' else "the seated man's lap: from his waist to his knees"
    r=ask([a],f'The picture is {int(W*.76)} x {H} pixels. Give the box around {w}, with a small margin, as JSON only: {{"x0":..,"y0":..,"x1":..,"y1":..}}')
    m=re.search(r'\{[^{}]*\}',r); b=json.loads(m.group()) if m else dict(x0=int(W*.2),y0=int(H*.4),x1=int(W*.6),y1=int(H*.75)); B=[max(0,b['x0']-40),max(0,b['y0']-40),min(W,b['x1']+40),min(H,b['y1']+40)]; c=im.crop(B); s=1100/max(c.size); c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS); c.save(a)
    if n[0]=='d': q=f'An enlarged part of a painting, {c.width} x {c.height} pixels: a hammer carried on a shoulder. Look at each visible stretch of the handle. List for each stretch its two end points in pixels, from the hand end to the head end, then the middle of the hammer head. Then: does each stretch point along the same straight line, or does the handle change direction or jump sideways? JSON on one line: {{"stretches":[[[x,y],[x,y]],...],"head":[x,y]}}. Then one sentence. Last line STRAIGHT or BENT.'
    else: q='An enlarged part of a painting: the lap and thighs of a seated man. List everything long or pole-like in it and say where each starts and ends. Does a pole, a staff or a scythe handle stand up between his legs or out of his lap, so that a player would laugh? Last line CLEAR or LAP.'
    return f,B,ask([a],q)
with X(4) as ex:
    for f,B,a in ex.map(one,sys.argv[1:]):
        print('##',f,B,'\n  ',a.strip().replace('\n','\n   ')[:900]); m=re.search(r'\{.*"head".*\}',a)
        if m:
            try:
                d=json.loads(m.group()); an=[math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])) for p,q in d['stretches']]; print('   angles',[round(x) for x in an],'to head',[round(math.degrees(math.atan2(d['head'][1]-p[1],d['head'][0]-p[0]))) for p,_ in d['stretches']])
            except Exception as e: print('  ',e)
