"""Haiku looks for faults in the pictures of the popups: ask2.py u-silvan carv ... (raw/look/<name>.png)"""
import sys; sys.path.insert(0, '../../tools'); import art_vision as V; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
S = 'You check screens of a fantasy game for faults. Report only what you see, shortly.'
Q = {'u': 'A character page shown as a large window over a darkened screen. Name every fault: text cut off or overlapping, text hard to read, something covering the face or the name, a missing picture, a button lying over something else, a big area that looks empty by mistake. If there is none, say none.', 's': 'A popup about a skill. Name every fault: text cut off or overlapping, hard to read, a missing picture. List the workplaces it shows with their notes. How do the two ornament strips at the sides look: sharp, right way up, fitting?', 'c': 'Eleven ornament strips with their names under them. Which strip does not show what its name says? Which two are hard to tell apart?'}
def f(n):
    j = f'raw/look/{n}.jpg'; m = Image.open(f'raw/look/{n}.png').convert('RGB'); m.save(j, quality=92); return n, V.read_haiku([j], Q[n[0]], S)
with ThreadPoolExecutor(3) as ex:
    for n, r in ex.map(f, sys.argv[1:]): print(f'## {n}\n{r}\n')
