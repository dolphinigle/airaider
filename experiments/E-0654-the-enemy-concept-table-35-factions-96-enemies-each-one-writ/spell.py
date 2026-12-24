import sys,concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
Q='A picture from a fantasy game. Four short lines: 1. What state is this character in, going by the face and body (for example calm, angry, drunk, asleep, under a spell, dead)? 2. What magic do you see on the body? 3. A mark from 1 (plainly in their own mind) to 10 (plainly not in control of themselves). 4. Anything wrong: broken anatomy, bare private parts, someone who looks young, gore, or none.'
with cf.ThreadPoolExecutor(4) as e:
    for p,a in zip(sys.argv[1:],e.map(lambda p:hk.ask([p],Q),sys.argv[1:])): print('##',p.split('/')[-1],'\n',a.strip())
