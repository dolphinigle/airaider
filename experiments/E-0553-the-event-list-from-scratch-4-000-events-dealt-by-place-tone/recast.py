"""The latest unit art guide in the event plans (D-1103 points 2111, 2116): every dragonkin woman gets a tail of the new kind, Rottweilers and most golden retrievers become other animals.
python3 recast.py ask -> table/art/recast/NN.jsonl (Opus medium, all of a table side by side) ; python3 recast.py put -> writes them into the plans (run/ and rest/)"""
import collections, glob, json, os, re, sys
os.environ['RUN'] = '1'
from concurrent.futures import ThreadPoolExecutor
import art_lean as A
O = 'table/art/recast/'; os.makedirs(O, exist_ok=True); FILES = sorted(glob.glob('table/art/run/r0??.jsonl') + glob.glob('table/art/rest/s*.jsonl'))
S = {f'{e["id"]}-{k + 1}': c for e in A.everything() for k, c in enumerate(e.get('cards') or [e])}; DOG = re.compile('rottweiler|golden retriever', re.I)
CUT = re.compile(r'^(.*?),?\s+(?:and\s+)?((?:a|an)\s+(?:(?!\ba\b|\ban\b)[^,]){0,70}?\btail\b.*)$', re.I)
def rows():
    for f in FILES:
        for r in A.load(f):
            for i, p in enumerate(r['people']):
                if p[1] == 'dragonkin' and p[2] == 'woman': yield 'tail', f'{r["id"]}.{i}', r, p
                elif p[1] == 'wolfkin' and DOG.search(p[4]): yield 'dog', f'{r["id"]}.{i}', r, p
TAIL = '''Give every dragonkin woman below a new tail for her event picture. She is human-skinned, with dragon horns and a dragon's tail; you see her id, who she is, her hair and horns and her old tail. You see the whole table at once: no two neighbours alike, and few phrases twice.

Every tail reads at once as a dragon's, never a devil's. So every phrase says "dragon tail", says that it is thick or heavy at the base, and that it is covered in scales; its colour goes with her horns or her hair (keep the old colour where it fits). Five to twelve words, starting with "a": "a thick plum dragon tail covered in scales, its heavy tip burning with pink flame", "a heavy scaled jade dragon tail with bony plates along the top". Never slim, thin or short; never a spade, arrow, hook, blade or club at the tip.

Out of 100 women, about: smooth scales 31, spikes along the top 19, bony plates along the top 15, a low crest along the top 11, a flame, crystal, ice or glowing tip 11, a long eastern tail with a fur tuft 11, fins 2 (only a woman of the water: a sailor, a diver, a fisher). The kind fits who she is; the shares are a guide.

One JSON line a woman, nothing else: {"id":"...","tail":"a ..."}

'''
DOGS = '''Give every wolfkin below another animal for the event picture: you see the id, the person and the old animal (a Rottweiler or a golden retriever, of which there are too many). Out of 100, about: wolves 66 (grey 24, black 13, brown 13, white 9, red 4, golden 3), dogs 25 (mostly German shepherds and huskies, then Samoyeds and Dobermans, now and then a Saint Bernard), foxes 9. One or two of the table stay a golden retriever where nobody else would be as right; never a Rottweiler. For a woman, keep her hair after the animal ("wolf, short brown hair").

One JSON line each, nothing else: {"id":"...","kind":"..."}

'''
def bad(kind, x):
    if kind == 'dog': return not x.get('kind') or 'rottweiler' in x['kind'].lower()
    t = x.get('tail', '').lower(); return not (t.startswith(('a ', 'an ')) and 'dragon tail' in t and 'scale' in t and re.search('thick|heav', t)) or bool(re.search(r'\b(slim|thin|slender|short|spade|arrow|hook\w*|blade\w*|club|mace)\b', t)) or len(t.split()) > 18
def ask(n, kind, L):
    p = f'{O}{n}.jsonl'
    if os.path.exists(p): return
    got = {}; tok = 0
    for turn in range(3):
        need = [(i, r, q) for k, i, r, q in L if i not in got]
        if not need: break
        line = lambda i, r, q: f'{i} | {q[0]} | {q[4]} | {S[r["id"]]["title"] if r["id"] in S else ""}'
        t, c = A.ask('You are the art director of a fantasy RPG.', (TAIL if kind == 'tail' else DOGS) + '\n'.join(line(*x) for x in need), 'low', 1200, writes=False); tok += c; ids = {x[0] for x in need}
        got |= {x['id']: x for x in A.lines(t) if x.get('id') in ids and not bad(kind, x)}
    open(p, 'w').write('\n'.join(json.dumps(x, ensure_ascii=False) for x in got.values()) + '\n'); print(n, len(got), 'of', len(L), tok, 'tokens', flush=True)
if __name__ == '__main__':
    R = list(rows()); W = [x for x in R if x[0] == 'tail']; D = [x for x in R if x[0] == 'dog']; miss = [x[3][4] for x in W if not CUT.match(x[3][4])]
    if sys.argv[1] == 'look': print(len(W), len(D), 'no tail phrase found:', len(miss), miss[:12]); import random; [print(CUT.match(x[3][4]).groups()) for x in random.sample(W, 8) if CUT.match(x[3][4])]
    if sys.argv[1] == 'ask':
        J = [(f'tail{k // 250 + 1:02}', 'tail', W[k:k + 250]) for k in range(0, len(W), 250)] + [('dogs', 'dog', D)]
        with ThreadPoolExecutor(5) as ex: list(ex.map(lambda j: ask(*j), J))
    if sys.argv[1] == 'put':
        N = {x['id']: x for f in glob.glob(O + '*.jsonl') for x in A.load(f)}; c = collections.Counter(); ALT = ['Doberman', 'husky', 'German shepherd', 'Samoyed', 'brown wolf', 'white wolf', 'grey wolf']
        for f in FILES:
            rs = A.load(f)
            for r in rs:
                for i, p in enumerate(r['people']):
                    x = N.get(f'{r["id"]}.{i}')
                    if not x: continue
                    if 'tail' in x: m = CUT.match(p[4]); p[4] = f'{m[1] if m else p[4].split(" and ")[0]} and {x["tail"].rstrip(".")}'; c['tail'] += 1
                    else: p[4] = x['kind']; c['dog'] += 1
                mine = {p[4].lower() for p in r['people']}
                for o in r['others']:
                    if isinstance(o, list) and DOG.search(o[1]):  # the choice for the painter behind: another dog or wolf that is not yet on the list
                        k = [y.strip() for y in o[1].split(',')]
                        for z, y in enumerate(k):
                            if DOG.search(y): k[z] = next(a for a in ALT[c['behind'] % 4:] + ALT if a.lower() not in {q.lower() for q in k} | mine); c['behind'] += 1
                        o[1] = ', '.join(k)
            open(f, 'w').write('\n'.join(json.dumps(r, ensure_ascii=False) for r in rs) + '\n')
        print(dict(c))
