"""Measure every track: length, embedded tags, loudest passage, and how close it sits (MFCC, chroma, onset
statistics) to Go Not Gently and to the music that already ships in each role. usage: analyse.py cat.json full_dir library.json audio_dir out.json"""
import json,re,sys,os,subprocess,random
from multiprocessing import Pool
import os as _o; _o.environ['OPENBLAS_NUM_THREADS']='1'
import numpy as np
from scipy.fftpack import dct
SR=22050; N=2048; H=1024
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-t','600','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(r.stdout,np.float32)
f=np.fft.rfftfreq(N,1/SR); mel=lambda x:2595*np.log10(1+x/700)
pts=700*(10**(np.linspace(mel(40),mel(11000),42)/2595)-1)
FB=np.array([np.clip(np.minimum((f-a)/(b-a),(c-f)/(c-b)),0,None) for a,b,c in zip(pts,pts[1:],pts[2:])])
def feat(x):
    x=x[SR*10:SR*100] if len(x)>SR*60 else x; n=(len(x)-N)//H
    if n<200: return None
    w=np.hanning(N); S=np.empty((n,N//2+1),np.float32)
    for i in range(n): S[i]=np.abs(np.fft.rfft(x[i*H:i*H+N]*w))
    P=S**2; L=np.log(P@FB.T+1e-6); M=dct(L,axis=1,norm='ortho')[:,1:14]
    on=np.maximum(np.diff(L,axis=0),0).mean(1); e=P.sum(1)+1e-9
    o=on-on.mean(); ac=np.correlate(o,o,'full')[len(o)-1:]; ac/=ac[0]+1e-9
    fr=SR/H; lo,hi=int(fr*60/180),int(fr*60/60); k=lo+int(np.argmax(ac[lo:hi+1]))
    low=P[:,f<100].sum(1).sum()/e.sum(); cen=((P*f).sum(1)/e).mean(); flat=np.exp(np.log(P+1e-9).mean(1)).mean()/P.mean()
    return dict(v=np.r_[M.mean(0),M.std(0),on.mean()*20,on.std()*20,low*10,cen/500,ac[k]*5].tolist(),bpm=round(60*fr/k),pulse=round(float(ac[k]),2),onset=round(float(on.mean()),3),low=round(float(low),3),cen=round(float(cen)))
def tags(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-f','ffmetadata','-'],capture_output=True)
    e,o=r.stderr.decode(errors='replace'),r.stdout.decode(errors='replace'); m=re.search(r'Duration: (\d+):(\d+):([\d.]+)',e)
    return (int(m[1])*3600+int(m[2])*60+float(m[3]) if m else 0.),{l.split('=',1)[0].lower():l.split('=',1)[1] for l in o.splitlines() if '=' in l}
def loudest(x,win):
    b=SR//2; e=np.array([np.mean(x[i:i+b]**2) for i in range(0,len(x)-b,b)]); k=win*2
    if len(e)<=k: return 0.
    c=np.convolve(np.minimum(e,np.percentile(e,95)),np.ones(k),'valid'); return float(np.argmax(c>=c.max()*.97))/2
def one_ref(j):
    t=feat(load(j[2])); return t and (j[0],j[1],t['v'])
def one_track(j):
    e,full=j; p=os.path.join(full,e['file'].replace('/','_'))
    if not os.path.exists(p): return e,None
    d,t=tags(p); x=load(p)
    return e,{**e,'dur':round(d,1),'tags':t,'start60':loudest(x,60),'start30':loudest(x,30),**(feat(x) or {})}
if __name__=='__main__':
    cat,full,lib,aud,out=sys.argv[1:]; L=json.load(open(cat)); lib=json.load(open(lib)); R={}
    random.seed(643)
    hold=[h['id'] for h in lib['hold'] if h['artist']!='Jason Shaw']
    pools={'hold':hold,'exploration':[q['exploration']['id'] for q in lib['quest']],'battle':[q['battle']['id'] for q in lib['quest']]}
    jobs=[]
    for role,ids in pools.items():
        ids=sorted(set(ids)); random.shuffle(ids)
        jobs+=[(role,i,os.path.join(aud,i+'.ogg')) for i in ids if os.path.exists(os.path.join(aud,i+'.ogg'))][:30]
    with Pool(3) as pool:
        ref=[r for r in pool.imap(one_ref,jobs,4) if r]; print('refs',len(ref),flush=True)
        for e,r in pool.imap(one_track,[(e,full) for e in L],4):
            if r is None: print('missing',e['file'])
            else: R[e['file']]=r
    A=np.array([r[2] for r in ref]+[r['v'] for r in R.values() if 'v' in r]); mu,sd=A.mean(0),A.std(0)+1e-9
    Z=np.array([(np.array(r[2])-mu)/sd for r in ref]); roles=np.array([r[0] for r in ref]); g=(np.array(R['GoNotGently.mp3']['v'])-mu)/sd
    for r in R.values():
        if 'v' not in r: continue
        z=(np.array(r.pop('v'))-mu)/sd; dist=np.sqrt(((Z-z)**2).mean(1)); near=np.argsort(dist)[:12]
        r['gng']=round(float(np.sqrt(((g-z)**2).mean())),2); r['near']={k:int((roles[near]==k).sum()) for k in pools}; r['nd']=round(float(dist[near].mean()),2)
    json.dump(R,open(out,'w'),indent=0); print('analysed',len(R))
