"""python3 check.py LAND SEASON [view...]: the joined land from six places, rendered from near.json alone, each looked at once by Haiku -> look/*.jpg, look/*.txt"""
import sys,os,fcntl,subprocess as P,concurrent.futures as F
l,s,*only=sys.argv[1:]; O=f'/mnt/work/airaider/airaider-data/panorama-all/{l}-{s}/'; H=os.path.dirname(os.path.abspath(__file__)); os.makedirs(O+'look',exist_ok=True)
V={'whole':(4000,-1100,.17),'left':(-1500,-1500,.35),'right':(9500,-1500,.35),'high':(4000,-5000,.25),'room':(4000,-500,.6),'deep':(4000,2600,.3),'gate':(4000,-392,1.2)}
Q=f"This is a painted background for a game: the land called {l}, in {s}, without the castle that stands in it. Below the grass or earth line comes the cut earth, wanted so. Look for FAULTS only: 1) trees, palms, bushes, rocks or islands that are cut off in a straight line or have a missing half (not at the picture's own edge); 2) straight seams, or rectangles of another colour or sharpness; 3) a road or strip that sticks up into the air; 4) things floating in the air; 5) pink or magenta edges; 6) empty holes. Judge only what you plainly see; a small thing is no fault. For each fault one line: place in per cent from left and top, what it is, slight/clear/bad. If there is none: 'none'. Then one line: does it all look like one painting?"
def one(n):
    x,y,z=V[n]
    with open('/mnt/work/airaider/airaider-data/panorama-all/heavy.lock','w') as k: fcntl.flock(k,fcntl.LOCK_EX); P.run(['nice','-n','8',sys.executable,H+'/see.py',O+'out/near.json',O+f'look/{n}.jpg',str(x),str(y),str(z)],check=True,timeout=170)
    t=P.run([sys.executable,'/mnt/work/airaider/airaider-data/panorama-page/work/see.py',Q,O+f'look/{n}.jpg'],capture_output=True,text=True,timeout=170).stdout.strip(); open(O+f'look/{n}.txt','w').write(t); return n,t
with F.ThreadPoolExecutor(3) as e:
    for n,t in e.map(one,only or V): print(f'== {l} {s} {n}\n{t}',flush=True)
