"""Haiku looks at every shot in raw/look/ -> raw/see/. Usage: see.py [part of a name]"""
import glob,os,sys
from concurrent.futures import ThreadPoolExecutor
from ask import ask
os.makedirs('raw/see',exist_ok=True)
Q="""This is a 1920x1080 mock screen of a fantasy game: one character's page. Left a painting, right a paper with facts, at the foot of the paper a short grey story and, at its bottom right, one or two grey words saying what kind of person this is (such as "Smooth talker").
1. Copy out those one or two words and the first six words of the grey story.
2. Does the grey text touch, overlap or get covered by anything? Is it readable? Does it stand back behind the facts, as quiet flavour text should?
3. On the paper only: is any text or icon cut off or overlapping? Is there a big empty hole? Say "none" if none.
Be short."""
def one(f):
    n=os.path.basename(f)[:-4]; r=ask([f],Q); open(f'raw/see/{n}.txt','w').write(r); return n,r
F=sorted(f for f in glob.glob('raw/look/*.jpg') if not sys.argv[1:] or sys.argv[1] in f)
with ThreadPoolExecutor(4) as x:
    for n,r in x.map(one,F): print('##',n,'\n'+r)
