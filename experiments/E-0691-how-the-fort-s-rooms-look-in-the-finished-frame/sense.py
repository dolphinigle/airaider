#!/usr/bin/env python3
"""does each production room fit what the building makes (made.txt)? Haiku, text only:  sense.py"""
import sys,glob; sys.path.insert(0,glob.glob('../E-0674-*')[0]); import look as L, rows as W
from concurrent.futures import ThreadPoolExecutor as X
made={l.split(' | ')[0]:l.strip().split(' | ',1)[1] for l in open('made.txt') if ' | ' in l}
Q='A fantasy fort game. {b} makes these goods, by tier: {m}.\nThis is its room at tier {t} (a room at a tier may show goods of that tier or lower): {s}. {g}. Also: {h}. Walls: {w}.\n1. Which thing in the room is NOT the work, tools, materials, goods or ordinary furniture of this building, or belongs to a higher tier? 2. Is anything impossible or absurd in it? At most 40 words. If both are fine, say only FINE.'
J=[(u,k,r) for u in (False,True) for k,r in W.rows(u).items() if k[0] in made]
f=lambda j: L.ask([],Q.format(b=j[1][0],t=j[1][1],m=made[j[1][0]],s=j[2]['space'],g='. '.join(x for x,_ in j[2]['big']),h=', '.join(j[2]['things']),w=j[2]['walls'])).strip()
with X(8) as x:
    for j,a in zip(J,x.map(f,J)):
        if not a.startswith('FINE'): print('==',*j[1],'below' if j[0] else '','|',a.replace('\n',' '))
print(len(J),'rooms read')
