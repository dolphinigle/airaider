"""Puts the two workers and the bust into drawn rooms, then Haiku says only where they stand wrongly: peoplecheck.py <file of names> [part of 2]   (round 34)"""
import sys, os, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, demo_row as M, from_row as F; from concurrent.futures import ThreadPoolExecutor as X
N = [l.strip() for l in open(sys.argv[1]) if l.strip()]; N = N[int(sys.argv[2])::2] if len(sys.argv) > 2 else N
def ask(s): return s, L.ask([f'raw/shots/{s}-demo.webp'], 'In a painted game room stand two big pixel-art people (some hold tools; a dark silhouette may belong to one) and a pale marble bust on a pedestal. Name only real faults, at most 30 words: a person standing on or inside a painted thing, a painted thing cutting through a person, feet floating, a person hiding the main thing of the room. Overlap between the two people and the bust is fine. If none, say FINE.').strip()
if __name__ == '__main__':
    with X(4) as x:
        J = []
        for n in N:
            try: J.append(x.submit(ask, M.demo(n)))
            except Exception as e: print('NO DEMO', n, repr(e)[:120])
        for j in J:
            s, a = j.result(); a.startswith('FINE') or print('==', s, '|', a.replace('\n', ' '))
