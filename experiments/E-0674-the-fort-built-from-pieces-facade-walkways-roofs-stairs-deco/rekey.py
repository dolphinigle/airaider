import sys; sys.path.insert(0,'.')
import pieces3 as Q, glob, os
from concurrent.futures import ProcessPoolExecutor as X
def f(i): Q.load(i); return i
if __name__=='__main__':
    ids=[os.path.basename(p)[:-4] for p in sorted(glob.glob('raw/pics/t4-*.png'))]
    with X(3) as p: print(len(list(p.map(f,ids))),'keyed')
