"""Haiku over all rows: what looks modern and breaks the fantasy RPG feeling? python3 modern.py   (round 30)"""
import sys,os,glob; sys.path[:0]=[os.getcwd(),glob.glob('../E-0674-*')[0]]; import look as L, readall as R
from concurrent.futures import ThreadPoolExecutor as X
J=R.J; C=[J[i:i+14] for i in range(0,len(J),14)]
def f(c):
    t='\n'.join(f"[{k[0]} {k[1]}{' below' if u else ''}] {x}" for u,k,x in c)
    return L.ask([],'Rooms of a fort in a medieval fantasy RPG, like a Japanese mobile RPG: knights, orcs, elves, magic. Which things in them break that feeling because they look modern, like a modern gym, school, office, factory, hospital, shop, zoo, sport or playground? Magic, fantasy machines of wood, iron and brass, taverns, baths, libraries are fine. Be strict about what a player would SEE, not about words. One line each: [room] thing - what modern thing it recalls. If none, say NONE.\n\n'+t)
with X(8) as x:
    for a in x.map(f,C): print(a)
