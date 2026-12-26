"""Takes the magenta out of every drawn sheet that is not yet in raw/key, two at a time, then stops: ./heavy.sh python3 prekey.py"""
import glob, os, sys, time; import pieces3 as Q; from multiprocessing import Pool
def one(i):
    try: Q.load(i); return 1
    except Exception as e: print(i, e); return 0
if __name__ == '__main__':
    I = [i for i in (os.path.basename(f)[:-4] for f in glob.glob(Q.H+'/raw/pics/*.png')) if (i[-1] in 'pw' or i in ('more1', 'more2', 'beam1', 'stair1', 'floor1', 'floor2', 't2-wu-b')) and i not in ('landw', 'c-5w') and os.path.exists(f'{Q.H}/raw/plan/{i}.png') and not (os.path.exists(f'{Q.H}/raw/key/{i}.png') and os.path.getmtime(f'{Q.H}/raw/key/{i}.png') > os.path.getmtime(f'{Q.H}/raw/pics/{i}.png'))]
    print(len(I), 'to key', flush=True)
    with Pool(2) as p: p.map(one, I, chunksize=1)
