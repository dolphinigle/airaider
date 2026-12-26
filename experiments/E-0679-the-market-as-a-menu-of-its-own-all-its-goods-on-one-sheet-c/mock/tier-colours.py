"""python3 mock/tier-colours.py: how far apart the goods' tier colours are (CIE Lab, plain distance), border against border and wash centre against wash centre on the paper; also for red-green colour blindness (Machado 2009, full deutan and protan)"""
import numpy as np
PAPER='#fbf3df'
OLD={1:('#6e6152','#6e6152',.46),2:('#475c2c','#475c2c',.46),3:('#315a7f','#315a7f',.46),4:('#754068','#6a4596',.46),5:('#a06406','#a06406',.46),6:('#8c1e26','#8c1e26',.46)}  # border, wash, strength
NEW={1:('#a9a8a5','#a9a8a5',.10),2:('#1a7f28','#5ab83f',.46),3:('#1a6cc4','#315a7f',.46),4:('#85249a','#6a4596',.46),5:('#dc9800','#a06406',.46),6:('#bb1020','#8c1e26',.46)}
rgb=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
M=np.array([[.4124564,.3575761,.1804375],[.2126729,.7151522,.0721750],[.0193339,.1191920,.9503041]])
SEE={'normal':np.eye(3),'deutan':np.array([[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]]),'protan':np.array([[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]])}
def lab(c,see='normal'):
    x=M@np.clip(SEE[see]@lin(c),0,1)/np.array([.95047,1,1.08883]);f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.array([116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])])
wash=lambda t:rgb(t[1])*t[2]+rgb(PAPER)*(1-t[2])
dist=lambda a,b,s:np.linalg.norm(lab(a,s)-lab(b,s))
white=lambda h:1.05/((M@lin(rgb(h)))[1]+.05)
if __name__=='__main__':
    for a,b in((1,2),(2,3),(3,4),(4,5),(5,6),(2,5),(2,6)):print(a,b,*(f"{s} border {dist(rgb(OLD[a][0]),rgb(OLD[b][0]),s):.0f} -> {dist(rgb(NEW[a][0]),rgb(NEW[b][0]),s):.0f}, wash {dist(wash(OLD[a]),wash(OLD[b]),s):.0f} -> {dist(wash(NEW[a]),wash(NEW[b]),s):.0f}" for s in SEE),sep=' | ')
    for t in NEW:c=white(NEW[t][0]);print(t,NEW[t][0],'white numeral',round(c,1),'dark numeral',round(white('#2f2015')/c,1),'border on paper',round(c/white(PAPER),1),'from the green button',round(dist(rgb(NEW[t][0]),rgb('#3f7d46'),'normal')))
