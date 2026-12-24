"""Haiku says what a picture shows without being told: python3 -B kind.py PIC..."""
import sys, concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
Q='A character from a fantasy game. Do not guess from the scenery; go by the body. Answer in three short lines: 1. At a first glance, what kind of being is it (one or two words)? 2. Which things on the body show that? 3. Anything wrong: extra or missing limbs, bare private parts, gore, or none.'
with cf.ThreadPoolExecutor(6) as e:
    for p,a in zip(sys.argv[1:], e.map(lambda p: hk.ask([p],Q), sys.argv[1:])): print('\n##', '/'.join(p.split('/')[-3:]), '\n', a.strip())
