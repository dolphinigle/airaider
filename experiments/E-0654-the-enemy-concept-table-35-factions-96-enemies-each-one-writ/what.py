"""Haiku: what is it, is it a person in a costume, is it silly: python3 -B what.py PIC..."""
import sys, concurrent.futures as cf; sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); import hk
Q='A picture from a fantasy game. Go by the body, not the scenery. Four short lines: 1. What is it at a first glance, and what is its body made of? 2. A mark from 1 (plainly a human, perhaps painted or dressed up) to 10 (nobody could take it for a human). 3. Which is it most: scary, majestic, beautiful, cool, cute, silly, dull? 4. Anything wrong with the drawing: broken anatomy, bare private parts, gore, or none.'
with cf.ThreadPoolExecutor(6) as e:
    for p,a in zip(sys.argv[1:], e.map(lambda p: hk.ask([p],Q), sys.argv[1:])): print('\n##', p.split('/')[-1][:-4], '\n', a.strip())
