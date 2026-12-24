import sys,concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
Q='A sprite sheet of one game enemy on magenta, thin cyan lines between seven cells. In four short lines: 1. what is it at a glance? 2. how many figures in the top row and in the bottom row? 3. is any figure or weapon truly cut off by a line or the edge (not merely close)? 4. broken anatomy, bare private parts, or none; does the attack (bottom row, second) reach to the right?'
with cf.ThreadPoolExecutor(4) as e:
    for p,a in zip(sys.argv[1:],e.map(lambda p:hk.ask([p],Q),sys.argv[1:])): print('##',p.split('/')[-1][6:-4],'|',a.strip().replace('\n',' ')[:560])
