"""python3 dune.py cut|join [season]: the Desert's new ground (dunes without a road, desert-ground/raw/pics/G.png as laid in ground-noroad.webp) in full detail: ten large pieces, painted again, joined and laid over the small one. join.py makes near.json anew with the old ground, so this runs after it."""
import sys,os,json,functools,numpy as np; import join; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'; O=D+'desert-summer/out/'; HD=D+'desert-hi/'; SRC=D+'desert-summer/ground-noroad.webp'; U=3840/2332; X0,Y0=-325.,-47.
CW=640.; R0,R1=214.,712.; XS=[X0+i*(2332-CW)/4 for i in range(5)]; YS=[R0,R1-CW/2]; T=[(f'd-{i}-{j}',x,y) for j,y in enumerate(YS) for i,x in enumerate(XS)]
def cut():
    for d in('ask','prompts','raw/pics','raw/logs','out'): os.makedirs(HD+d,exist_ok=True)
    g=Image.open(SRC).convert('RGBA')
    for n,x,y in T:
        c=g.transform((1774,887),Image.EXTENT,((x-X0)*U,(y-Y0)*U,(x-X0+CW)*U,(y-Y0+CW/2)*U),Image.BICUBIC); q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').save(HD+f'ask/{n}.png')
        open(HD+f'prompts/{n}.txt','w').write("""The attached picture is a piece of our own painting, the dunes and the far mesas of the desert land of our own side-on fantasy game, in summer, seen from a hill and enlarged so much that it is blurred.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: every mesa, dune, ridge, shadow, bush, stone and stretch of water in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta, where there is some, stays flat magenta, with a clean natural edge, no light rim.

It lies behind brightly painted rooms, so it must be calm: clear simple shapes, soft contrast, clear air. The sand lies in large smooth dunes with clean crests and a few fine, flat, level wind ripples, small for the far dunes and wider for the near ones. Each bush is a small clear shape of leaves with its own soft shadow. No road, no path, no track, no footprints, no mist, no people, no animals, no text. Add nothing else.""")
    print(*[t[0] for t in T])
def put(season='summer'):
    global HD,O
    HS=HD; O=D+f'desert-{season}/out/'; HD=D+'desert-hi'+('' if season=='summer' else '-'+season)+'/'
    assert all(join.pic(HD+'raw/pics/'+t[0]) for t in T),[t[0] for t in T if not join.pic(HD+'raw/pics/'+t[0])]
    z=1774/CW; w=round(2332*z); h=round((R1-R0)*z); s=join.Job.__new__(join.Job); s.D=HD; s.notes=[]; 
    def turned(n):   # another season (grove.py): the summer piece's own correction of its broad colours, so that the sand runs on from piece to piece
        q,qa=join.split(join.pic(HS+'ask/'+n)); a,al=join.split(join.pic(HS+'raw/pics/'+n)); c,cl=join.split(join.pic(HD+'raw/pics/'+n)); return np.clip(c+np.clip(join.low(q,qa)-join.low(a,al),-.12,.12),0,1),cl
    s.piece=functools.lru_cache(maxsize=6)(s._piece if season=='summer' else turned); new=[]
    for f,tx,ty,tw,th in s.block([{'id':n,'x':x,'y':y} for n,x,y in T],w,h,lambda p:((p['x']-X0)*z,(p['y']-R0)*z),None,'dune'):
        Image.open(HD+'out/'+f).save(O+f,quality=90,method=4); new.append({'f':f,'at':[round(X0+tx/z,3),round(R0+ty/z,3)],'size':[round(tw/z,3),round(th/z,3)]})
    J=json.load(open(O+'near.json')); l=next(l for l in J['layers'] if l['name']=='ground'); Image.open(SRC).save(O+'ground-bushes.webp',quality=90,method=4); l['pieces']=[{'f':'ground-bushes.webp','at':[X0,Y0],'size':[2332,round(1301/U,3)]},*new]; json.dump(J,open(O+'near.json','w')); print(len(new),'pieces')
if __name__=='__main__': cut() if sys.argv[1:]==['cut'] else put(*[a for a in sys.argv[2:3]])
