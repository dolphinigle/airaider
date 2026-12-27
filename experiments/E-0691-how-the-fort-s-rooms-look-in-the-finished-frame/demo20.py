#!/usr/bin/env python3
"""Rooms of raw/demo20.names (or named): people put in, then Haiku looks: demo20.py [name ...]   -> raw/shots/<slug>-demo.webp, raw/demo20.json"""
import sys, os, re, json, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, from_row as F, demo_row as M; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
N = sys.argv[1:] or [l.strip() for l in open('raw/demo20.names') if l.strip()]; T = '/tmp/claude-1000/s/986768924743/scratchpad/th'; os.makedirs(T, exist_ok=True)
def parts(n): b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); return b, int(t), bool(u)
def one(n):
    b, t, u = parts(n); r = F.row(b, t, u); s = F.slug(b, t, u); p = f'raw/shots/{s}-demo.webp'; Image.open(p).convert('RGB').resize((200, 100), Image.LANCZOS).resize((800, 400), Image.BICUBIC).save(f'{T}/{s}.png')
    g = L.ask([f'{T}/{s}.png'], 'A tiny picture of one room in a fantasy fort. In at most 12 words: what stands out, and what kind of room is it?').strip()
    a = L.ask([f'raw/pics/solo-{s}.png'], f'A painted game room, meant to show: {r["space"]}. {r["say"]} Also some of: {r["things"]}. Walls: {r["walls"]}. Flat magenta areas are windows or open air, on purpose. Answer each in a few words: 1. which named thing is missing or in another place? 2. anything absurd or out of place? 3. any person painted (living, not a statue)? 4. any letters or numbers? 5. any banner or coat of arms? 6. a balcony, gallery or stairs to another floor? 7. is the front of the floor clear at the left and right edge?').strip()
    c = L.ask([p], 'Two people and a pale bust stand in a painted room. 1. Do they stand believably on the floor, at a size that fits the furniture? 2. Does anything painted stand in front of them wrongly, or do they stand on or inside a thing? At most 30 words.').strip()
    return n, g, a, c
if __name__ == '__main__':
    for n in N: M.demo(n)   # one at a time: heavy
    old = json.load(open('raw/demo20.json')) if os.path.exists('raw/demo20.json') else {}
    with X(8) as x:
        for n, g, a, c in x.map(one, N): old[n] = [g, a, c]; print(f'== {n}\n  far: {g}\n  {a}\n  people: {c}'.replace('\n\n', '\n'))
    json.dump(old, open('raw/demo20.json', 'w'), indent=1)
