"""Haiku looks at every shot in raw/look/ -> raw/see/. Usage: see.py [part of a name]"""
import glob,os,sys
from concurrent.futures import ThreadPoolExecutor
from ask import ask
os.makedirs('raw/see',exist_ok=True)
Q="""This is a 1920x1080 mock screen of a fantasy game: one character's page. Left a painting with the name on it, right a paper with facts, below a row of faces.
1. Copy out the character's archetype (one or a few words of character, such as "Smooth Talker") and the first six words of the bio, or say you cannot find one.
2. Is any text or icon cut off, overlapping, covered, or hard to read against what is behind it? Name each and where. Say "none" if none.
3. Does the bio cover the painted person's face or upper body?
4. Score 0-10: how easily a new player finds who this person is. And 0-10: how tidy and evenly filled the page looks. One reason each.
Be short."""
def one(f):
    n=os.path.basename(f)[:-4]; r=ask([f],Q); open(f'raw/see/{n}.txt','w').write(r); return n,r
F=sorted(f for f in glob.glob('raw/look/*.jpg') if not sys.argv[1:] or sys.argv[1] in f)
with ThreadPoolExecutor(4) as x:
    for n,r in x.map(one,F): print('##',n,'\n'+r)
