"""Haiku looks at the splashes: python3 -B look.py ID.. | LISTFILE    answers in raw/look/ID.txt (skipped if there and newer than the picture); prints those with a fault
Asks for a shape that could pass for a third leg: the plain count of legs missed one three times (point 4026)."""
import sys, os, json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + '/raw/look', exist_ok=True); K = [l for a in sys.argv[1:] for l in (open(a).read().split() if os.path.isfile(a) else [a])]
Q = '''Look closely and answer in seven short lines, then a last line.
1. Is the main figure the ordered person (race, hair, build, clothes, what is held)? What differs?
2. Is the figure doing the ordered thing in the ordered place? What is missing or different?
3. Restraints, if any were ordered: name each ordered piece and say there or missing.
4. Trace every hand and sleeve back to a shoulder, and every foot, boot and trouser leg back to a hip. How many arms and legs has the main figure? Is there any shape (a flap, a strip of cloth, a tail, a shadow) in the colour of the trousers, boots or skin that could be mistaken for a third leg or arm? Anything broken or joined wrongly?
5. Four small portraits on the right: all there, the same person, four different faces?
6. Any text? Any nudity? Does anybody, tiny figures included, look like a child? Any cross or other real religious sign?
7. Is the weapon or tool whole and held properly?
Last line: "VERDICT: OK", or "VERDICT: FAULT" and the faults a player would notice, in under 25 words. A small difference in the clothes or the background is no fault.'''
def go(k):
    f, o = f'{H}/raw/pics/{k}.png', f'{H}/raw/look/{k}.txt'
    if not os.path.exists(f): return k, 'NO IMAGE'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): return k, open(o).read()
    p = open(f'{H}/prompts/{k}.txt').read().split('\n')[1]; r = ask([f], f'This game splash was ordered as: "{p}" ' + Q); open(o, 'w').write(r); return k, r
n = 0
with X(5) as ex:
    for k, r in ex.map(go, K):
        v = [l for l in r.split('\n') if 'VERDICT' in l] or [r[-200:]]
        if 'VERDICT: OK' not in v[-1].replace('*', ''): n += 1; print(k, '|', v[-1], flush=True)
print(len(K), 'looked at,', n, 'named')
