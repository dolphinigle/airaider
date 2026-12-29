"""every line that gives advice about an attack, asked blind: which element does it say to use, which to leave at home? Then code compares with the enemy's true pair (enemy-types.md). python3 hints.py [voice ..]"""
import sys, re, json, collections; from concurrent.futures import ThreadPoolExecutor
vs = sys.argv[1:]; sys.argv = ['x']; import openings as o
S = """Each item is one line that somebody says to a squad before a fight. Say which kind of attack it tells them to use or says works on the enemy (use), and which it says does not work, is enjoyed by the enemy or should be left at home (not). The kinds: Physical (steel, blades, axes, hammers, arrows), Fire, Frost, Storm (lightning), Dark (dark magic, curses), Spirit (holy or spirit magic). Only what the line really says about hurting the enemy counts: fire, ice, storms or swords that are merely part of the scene do not, nor plain talk of fighting, cutting or smashing.
Answer with JSON lines only, one for each item that says anything: {"n": number, "use": [kinds], "not": [kinds]}. Leave out the rest."""
KEY = re.compile(r"fire|flame|torch|burn|frost|ice|freez|cold|lightnin|storm|dark|holy|spirit|steel|blade|sword|axe|hammer|arrow|spear|knife|metal|magic|spell|curse|light\b", re.I)
R = [(v, r) for v in vs or o.V for r in o.load(v) if o.hint(v, r['p'], r['i']) or KEY.search(r['t'])]; P = [R[a:a+100] for a in range(0, len(R), 100)]
def one(p):
    out, _ = o.q.ask(S, '\n'.join(f"{k+1}. {r['t']}" for k, (v, r) in enumerate(p)), 'low'); D = {}
    for l in out.splitlines():
        try: d = json.loads(l.strip().rstrip(',')); D[int(d['n']) - 1] = d
        except Exception: pass
    return D
c = collections.Counter(); bad = []
with ThreadPoolExecutor(8) as ex:
    for p, D in zip(P, ex.map(one, P)):
        for k, (v, r) in enumerate(p):
            res, weak = o.ELEM[o.LOC[r['p']]['enemies'][0]]; d = D.get(k); h = o.hint(v, r['p'], r['i']); c['dealt'] += h; c['dealt, no advice heard'] += h and not d
            if not h and d: c['advice without a deal'] += 1
            if d and (set(d['use']) - {weak} or set(d['not']) - {res}): bad.append((v, r['p'], r['i'], f'weak {weak}, resists {res}', f"use {d['use']} not {d['not']}", r['t']))
            elif h and d: c['true'] += 1
print(len(R), 'lines asked', dict(c), '\nto look at:', len(bad)); [print('  ', *b, sep=' | ') for b in bad]
