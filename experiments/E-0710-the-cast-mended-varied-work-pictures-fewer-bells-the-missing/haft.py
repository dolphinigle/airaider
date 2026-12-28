"""Haiku on one fault: the reaper's scythe across the lap, the hammer's bent haft. python3 haft.py PNG.."""
import sys,os; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from concurrent.futures import ThreadPoolExecutor as X
Q={'n':'Look only at the seated man and his scythe. Follow the scythe\'s pole from top to bottom: what does it pass in front of or touch? Does any part of the pole or blade cross his lap, crotch or thighs, or seem to rise out of his lap? Is the pole one straight line? Last line: CLEAR (it never touches or crosses his lap or legs) or LAP.',
'd':'Look only at the hammer the woman carries. Follow its handle from her hand to the hammer head: is it one straight line all the way, also where it passes behind her shoulder, hair or cape? Does the visible part near the hand point exactly at the head? Is the head set squarely on the end of the handle? Is it bent, broken or shifted anywhere? Last line: STRAIGHT or BENT.'}
def one(f): return f,ask([f],Q[os.path.basename(f)[0]])
with X(4) as ex:
    for f,a in ex.map(one,sys.argv[1:]): print('##',f,'\n  ',a.strip().replace('\n','\n   ')[:1000])
