import sys; sys.path.insert(0,'.'); import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
S='/tmp/claude-1000/s/986768924743/scratchpad/cn/'
def O(n,z=1.5): i=Image.open(S+n+'.png').convert('RGB'); return i.resize((round(i.width*z),round(i.height*z)))
q='Close up: the end of a roof at the outer wall of a castle fort (middle of the picture). A scroll bracket hangs under the eave. Is it whole, all its curls and its lower tip, or is some part sliced off? Does it lie in front of the wall or does the wall cover part of it? Does it reach into the room? How wrong does the place look, 0-5? 45 words.'
N=sys.argv[1:] or ['4-0-L-f1','4-0-R-f1','4-1-L-f3','4-1-R-f3','4-1-L-f1','4-1-R-f1']
with X(6) as p:
    for n,r in zip(N,p.map(lambda n:L.ask([O(n)],q),N)): print('==',n,r.strip().replace('\n',' '))
