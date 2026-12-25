"""The doubtful redraws asked without the old complaint in the question, three reads each, old picture beside new as a control (neither named).  python3 -B check/neutral.py"""
import json, os, sys, collections, hashlib
from concurrent.futures import ThreadPoolExecutor
sys.argv = sys.argv[:1]; import recheck as C; W, B, lib = C.W, C.B, C.lib
H = 'Look at the main character of this painted scene (left part of the picture; ignore the four portraits and other people). List every {} that is painted on the main character, one by one: its place in the picture and which {} it is joined to. Count only what you really see; most characters are drawn right. Answer with one JSON object only: {{"list": ["place, joined to"], "count": number}}'
Q = {('splash', 'catkin-man/thrall-mining-4'): H.format('hand', 'arm'), ('splash', 'easterner-woman/roguery-4'): H.format('hand', 'arm'), ('splash', 'orc-woman/thrall-nature-3'): H.format('hand', 'arm'),
     ('splash', 'catkin-woman/bow-4'): H.format('foot', 'leg'), ('splash', 'catkin-man/survival-1'): H.format('foot', 'leg (a foot under water counts as hidden, not as missing)'),
     ('splash', 'easterner-woman/bow-4'): 'An archer in a painted scene (left part of the picture). Say what each of the two hands does. Answer with one JSON object only: {"bow_hand": "", "other_hand": "", "count": "natural if the other hand is on the string or plausibly has just let it go, odd if not"}',
     ('splash', 'southerner-woman/artistry-1'): 'A dancer in a painted scene (left part of the picture). Where is the curved sabre? Answer with one JSON object only: {"where": "", "count": "on head | gap above head | in hand | other"}',
     ('splash', 'dragonkin-man/smithing-3'): 'A dragon man in a painted scene, with four portraits beside it. Look at his horns, whole or broken. Answer with one JSON object only: {"scene": "", "portraits": "", "count": "how many horns or horn stubs on his head in the scene"}',
     ('sheet', 'dragonkin-woman/thrall-intimidation-5', 5): 'One picture of a small game character. Look at her head. Answer with one JSON object only: {"on_head": "what is painted on her head besides hair", "count": number of horns you see}',
     ('sheet', 'southerner-woman/blood-1', 8): 'One picture of a small game character on magenta. Look at the outer edges of the character and of each thing with them. Answer with one JSON object only: {"seen": "", "count": "whole | cut: which thing ends in a straight flat line at which side"}',
     ('sheet', 'dragonkin-woman/spirit-nature-4', 11): 'One picture of a small game character on magenta. Look at the outer edges of the character and of each thing with them. Answer with one JSON object only: {"seen": "", "count": "whole | cut: which thing ends in a straight flat line at which side"}'}
def old(k, i): return f'{W.V6}/pics/{i}.png' if k == 'splash' else f'{W.P10}/out/{W.q8(i)}.png'
def ask(z):
    key, side, n = z; k, i = key[:2]; p = (old if side == 'old' else C.path)(k, i)
    if k == 'sheet': p = B.cell(p, key[2], f'{side}{n}-' + W.q8(i))[0]
    return key, side, lib.ask([p], Q[key])[1]
J = [(q, s, n) for q in Q for s in ('old', 'new') for n in range(3)]; R = collections.defaultdict(list)
same = [i for k, i in C.F if hashlib.md5(open(old(k, i), 'rb').read()).digest() == hashlib.md5(open(C.path(k, i), 'rb').read()).digest()]; print('files the same as before:', same, flush=True)
with ThreadPoolExecutor(5) as ex:
    for q, s, j in ex.map(ask, J): R[(q, s)].append(j)
for q in Q:
    for s in ('old', 'new'): print(q[1], s, [str((j or {}).get('count'))[:90] for j in R[(q, s)]], '|', json.dumps({a: b for a, b in (R[(q, s)][0] or {}).items() if a != 'count'})[:330])
json.dump([[*map(str, k), v] for k, v in R.items()], open(W.R + '/neutral.json', 'w'), indent=1)
