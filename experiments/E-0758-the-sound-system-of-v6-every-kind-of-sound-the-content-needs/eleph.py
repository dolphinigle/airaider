"""The elephant (no free recording was easy to get, the designer said to replace it): a trumpet note bent and roughened over the growl of a big beast.  raw/ears/venv/bin/python eleph.py go"""
import cut, numpy as np, sys
SR=cut.SR
def src(k,a,d): x=cut.raw(cut.pick(k)[0])[:,0]; return x[int(a*SR):int((a+d)*SR)]
def bend(x,t,r):  # play x at the changing rate r(t)
    n=len(t); p=np.cumsum(r); p=p[p<len(x)-1]; return np.interp(p,np.arange(len(x)),x)
def trumpet(note,d,curve,rough,seed=1):
    x=src(note,0,9); e=np.abs(x); s=int((e>e.max()*.1).argmax()); x=x[s:]; x=np.concatenate([x]+[x[SR//2:int(len(x)*.8)]]*6) if len(x)<d*SR*3 else x
    t=np.arange(int(d*SR))/SR; g=np.random.default_rng(seed); j=np.interp(t,np.arange(0,d+.05,.02),g.normal(0,.018,len(np.arange(0,d+.05,.02))))
    y=bend(x,t,np.interp(t/d,*zip(*curve))*(1+j)); y=y/np.abs(y).max(); t=t[:len(y)]
    f=np.interp(t,np.arange(0,d+.1,.05),g.uniform(55,85,len(np.arange(0,d+.1,.05)))); am=1-rough*(.5+.5*np.sin(2*np.pi*np.cumsum(f)/SR)); nz=cut.band(g.standard_normal((len(y),1)),900,5000)[:,0]; nz/=np.abs(nz).max()
    y=np.tanh(4*y*am)+.35*nz*np.abs(y)*am; env=np.minimum(1,t/.05)*np.minimum(1,(t[-1]-t)/.28); return y*env
C=[[(0,.8),(.15,1.25),(.5,1.35),(.8,1.15),(1,.7)],[(0,.9),(.1,1.1),(.3,1.4),(.6,1.3),(.75,1.45),(1,.8)],[(0,.7),(.25,1.2),(.6,1.2),(1,.6)]]
N=['SHTrumpet_sus_A#3','SHTrumpet_sus_D4','SHTrumpet_sus_F4','SHTrumpet_sus_G3']
B=['Large Herbivore Roar','Large Beast - Taunt','Monster_Roar_Growl_009']
out=[]
for i,n in enumerate(N):
    for c,cv in enumerate(C):
        for ro in (.35,.7):
            d=(1.5,1.9,1.2)[c]; y=trumpet(n,d,cv,ro,i*10+c); 
            b=src(B[c],{0:1.1,1:0,2:0}[c],d+.6); b=cut.band(b[:,None],0,900)[:,0]; b=b/(np.abs(b).max()+1e-9); z=np.zeros(int((d+.7)*SR)); z[:len(y)]+=y*.8; b=b[:len(z)]; z[:len(b)]+=.45*b*np.minimum(1,(len(b)-np.arange(len(b)))/SR/.4)
            z=cut.band(z[:,None],120,6500); z=.85*cut.shape(z)+0; w=cut.room(z,.12); w=cut.soft(cut.loud(w)); out.append((cut.fit(w,'an elephant trumpets'),cut.fit(w,'a trumpet plays music'),n,c,ro,w))
out.sort(key=lambda o:-o[0]); [print(o[:5]) for o in out[:9]]
if len(sys.argv)>1:
    seen=[]; J=[]
    for o in out:
        if o[3] in seen: continue
        seen.append(o[3]); J.append(o)
    import json; K = json.loads((cut.O / 'cuts.json').read_text()); K['ambience/elephants'] = V = []
    for i, o in enumerate(J, 1):
        f = f'ambience/elephants-{i}.ogg'; cut.enc(o[5], cut.O / f, 4); V.append(dict(f=f, file='eleph.py', at=0, long=round(len(o[5]) / SR, 2), fit=o[0], src=[cut.pick(o[2])[0].name, cut.pick(B[o[3]])[0].name], say='an elephant trumpets', loop=False))
    (cut.O / 'cuts.json').write_text(json.dumps(K, indent=1))
