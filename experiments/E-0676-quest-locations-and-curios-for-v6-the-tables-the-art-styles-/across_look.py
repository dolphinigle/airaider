"""E-0676: does a trap or barrier really lie across the squad's way? Haiku looks at the scenes. across_look.py p10-w2 .."""
import sys
from look import ask
from concurrent.futures import ThreadPoolExecutor
q="A scene of a side-view fantasy game. The heroes at the left walk along the road to the right, towards the right edge of the picture. Something at the right is in their way. Answer in one short line each: 1) What is it, and what stands behind the road, what is on or above the road itself? 2) If they walk straight on to the right, do they run into it (or into what it shoots, drops or swings), or could they walk past in front of it? 3) Does it run slantwise from the back to the front? 4) Does everything stand on the ground? 5) Anything clearly wrong?"
F=[f'raw/play/final/{i}-{z}.jpg' for i in sys.argv[1:] for z in 'ab']
with ThreadPoolExecutor(6) as ex:
    for f,a in zip(F,ex.map(lambda f: ask(q,f),F)): print('##',f[16:],'\n'+a)
