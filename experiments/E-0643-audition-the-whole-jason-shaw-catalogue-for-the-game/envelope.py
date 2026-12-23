"""Print each victory and battle pick's level every 2 s against its own loud passage, to choose entrances."""
import json,subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
P=json.load(open('placement.json')); W=[(r,t,f) for r in('victory','battle') for t,L in P[r].items() for f in L]
assert len({f for r in('hold','victory','battle') for L in P[r].values() for f in L}|set(P['left_out']))==58
def one(w):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-threads','1','-i','/mnt/work/shaw-audition/full/'+w[2],'-af','highpass=f=80','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    b=32000; e=np.array([10*np.log10(np.mean(x[i:i+b]**2)+1e-9) for i in range(0,len(x)-b//2,b)]); top=np.percentile(e,85)
    return w,len(x)/16000,(e-top).round().astype(int).tolist()
with ThreadPoolExecutor(3) as p:
    for w,d,e in p.map(one,W): print(w[0][:3],w[1][:10],w[2][:-4],f'{d:.0f}s',*e[:34])
