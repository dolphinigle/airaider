"""python3 lookwhole.py <whole id> ...   a cheap look at whole drafts and their Gate views (after drafts.sh): the path, the drop behind the front strip, faults"""
import sys, look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
o=lambda f:Image.open('raw/pics/'+f).convert('RGB')
q='A landscape for a side-on game, no fort; the ground is cut open below. Short answers. 1 The footpath: where does it start (percent from the left)? Describe its course exactly, where does it end or vanish? 2 Just behind the front strip in the middle, does the land drop, so that the far country lies open lower down and an edge hides the near slope, or does the ground run on level or rise? How thick is the strip in percent of the height? 3 Is the front edge level from left to right? 4 Any building besides a tiny village, person, animal, writing, oversized flower, or odd thing? 5 Beauty 1 to 10.'
g='A big open gate of a fort seen from the side; outdoors shows through the opening. Short: 1 What is seen outside? 2 Does the footpath start at the gate floor, and where does it lead? 3 Any cut earth, gap or odd edge? 4 Does one look down over lower country?'
J=[(f'{i}.png',q) for i in sys.argv[1:]]+[(f'gw-{i}.jpg',g) for i in sys.argv[1:]]
with T(4) as x:
  for (f,_),r in zip(J,x.map(lambda j:K.L.ask([o(j[0])],j[1]),J)): print('==',f,r[:1100],'\n')
