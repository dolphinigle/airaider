"""E-0676: does an art concept keep to docs/design/tables.md "Writing an art concept"? art_check.py [art/x.py ..] : every row there, and what the painter must not be told"""
import sys, re, os, glob, yaml, runpy
PLACE = r"\b(?:at|on|along|against|near|by|in) the (?:back|left|right|side|sides|front|middle|centre|foreground|background|far end|near end|back wall)\b|\b(?:in front of it|behind it stands|at one side|at the other|on both sides|to the left|to the right|slantwise|in the distance|above it all)\b"
LIGHT = r'\b(?:daylight|sunlight|sunny|sunset|sunrise|dawn|dusk|moonlight|noon|evening|morning|weather|winter|summer|in spring|autumn)\b'
CODE = r'\b(?:richly detailed|no text|transparent|background|the squad|the heroes|the painter|the game|empty floor|side view)\b'
DRAWS = r'\b(?:clock|playing cards|portraits?|mirrors?|signposts?|sign|book page|open book|poster|letters? on|written|writing)\b'
KIN = r"\b(?:wolf|cat|dragon)'s (?:head|face)\b|\bmuzzle\b|\bhorned dragonkin\b"
KIN2 = r'\b(?:wolfkin|catkin|catfolk|dragonkin|merfolk|sharkfolk)\b(?! (?:man|men|woman|women)\b)'   # code puts in the look for exactly these words
KID = r'\b(?:child|children|kids?|baby|babies|cubs?|puppy|puppies|kitten|boy|girl|toddler)\b'
def one(f):
    A = runpy.run_path(f); d = yaml.safe_load(open('final/' + os.path.basename(f)[:-3] + '.yaml')); bad = []; C0 = {r['name']: r['concept'].lower() for r in d['rooms']}
    for kind, T, rows in (('room', A['R'], d['rooms']), ('curio', A['C'], d['curios'])):
        con = {r['name']: r['concept'] for r in rows}; bad += [f'{n}: missing or extra' for n in set(con) ^ set(T)]
        for n, v in T.items():
            parts = [('words', v if isinstance(v, str) else v[0], 15, 45)] if kind == 'room' else [('before', v[0], 8, 35), ('after', v[1], 4, 25)]
            for w, t, lo, hi in parts:
                k = len(t.split()); c = con.get(n, '').lower()
                if not lo <= k <= hi: bad.append(f'{n} {w}: {k} words ({lo} to {hi})')
                bad += [f'{n} {w}: "{m}" needs man, men, woman or women after it' for m in re.findall(KIN2, t.lower())]
                for name, rx in (('says where things go', PLACE), ('light, hour or season', LIGHT), ('the code says that', CODE), ('draws writing or people', DRAWS), ('kin words', KIN), ('a child', KID)):
                    bad += [f'{n} {w}: {name}: "{m}"' for m in re.findall(rx, t.lower()) if m not in c]
            if kind == 'room' and not isinstance(v, str) and v[1] and len(v[1].split()) > 8: bad.append(f'{n}: light of {len(v[1].split())} words (8)')
            if kind == 'room' and isinstance(v, str) and next(r['cover'] for r in rows if r['name'] == n) == 'indoors': bad.append(f'{n}: indoors, so it needs a light of its own')
            if kind == 'curio' and len(v) < 3: bad.append(f'{n}: no height')
    out = [r['name'] for r in d['rooms'] if r['cover'] != 'indoors']; sky = {n: isinstance(A['R'].get(n), tuple) and len(A['R'][n]) > 2 and A['R'][n][2] for n in out}
    if len(set(sky.values())) > 1: bad.append(f'one place, one sky: {sky}')
    bad += [f'{n}: daylight indoors: "{A["R"][n][1]}"' for n in A['R'] if n not in out and isinstance(A['R'][n], tuple) and re.search('daylight|sunlight|light (?:from|through|falling)', A['R'][n][1] or '') and not re.search('window|light|hatch|hole|roof', C0[n])]
    return bad
if __name__ == '__main__':
    for f in sys.argv[1:] or sorted(glob.glob('art/*.py')): b = one(f); print(os.path.basename(f), len(b), 'faults', *b, sep='\n  ')
