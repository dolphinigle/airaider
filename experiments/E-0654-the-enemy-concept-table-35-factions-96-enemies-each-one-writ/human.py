"""how human or monstrous a zombie looks: python3 -B human.py PIC..."""
import sys, concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
Q='A picture from a fantasy game. Go by the body, not the scenery. Answer in four short lines: 1. What is it at a first glance? 2. A mark from 1 (a living person, perhaps sick or painted) to 10 (a zombie or undead monster nobody could take for a living person). 3. What still looks like a living person, if anything? 4. Is it disgusting gore, or fine for a game; anything wrong with the limbs?'
with cf.ThreadPoolExecutor(6) as e:
    for p,a in zip(sys.argv[1:], e.map(lambda p: hk.ask([p],Q), sys.argv[1:])): print('\n##', '/'.join(p.split('/')[-3:]), '\n', a.strip())
