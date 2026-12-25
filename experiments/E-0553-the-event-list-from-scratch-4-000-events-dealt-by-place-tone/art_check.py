"""The spread of planned pictures against the approved shares (kinds/proposal.json), and the rules code can see: python3 art_check.py NAME.."""
import collections, json, re, sys
import art_lean as A
P = json.load(open('kinds/proposal.json')); R = [r for n in sys.argv[1:] for r in A.load(A.D + n + '.jsonl')]; S = {e['id']: e for n in sys.argv[1:] for e in json.load(open(A.D + n + '-in.json'))}
ppl = [p for r in R for p in r['people']]; C = collections.Counter
RACES = A.T.RACES; m, w, o = (C(p[1] for p in ppl if p[2] == 'man'), C(p[1] for p in ppl if p[2] == 'woman'), C(x if isinstance(x, str) else x[0] for r in R for x in r['others']))
print(len(R), 'pictures', len(ppl), 'people, tones', dict(C(r['tone'] for r in R)), 'nobody behind', sum(not r['others'] for r in R)); print(f"{'':11}men women behind"); [print(f'{x:11}{m[x]:3} {w[x]:5} {o[x]:6}') for x in RACES]
CAT = [('Orange tiger', 'orange tiger'), ('White tiger', 'white tiger'), ('Other tigers', 'tiger'), ('Snow leopard', 'snow leopard'), ('Black panther', 'panther'), ('Leopard, jaguar', 'leopard|jaguar'), ('Lynx, puma, cheetah', 'lynx|puma|cheetah|cougar'), ('Lion', 'lion'), ('House cat', 'cat|tabby|tom')]
WOLF = [('Fox', 'fox'), ('Jackal', 'jackal'), ('Grey, silver', '(grey|gray|silver|ash).*wol(f|v)'), ('Black', 'black.*wolf'), ('Brown', '(brown|tan|chestnut).*wolf'), ('White', 'white.*wolf'), ('Red', '(red|russet|auburn).*wolf'), ('Gold, sand', '(gold|sand|blond|tawny).*wolf'), ('Other wolf', 'wolf$'), ('Dog', '')]
DRAG = [('Red', 'red|crimson'), ('Black', 'black'), ('Blue, teal', 'blue|teal'), ('White', 'white'), ('Gold, bronze', 'gold|bronze'), ('Green', 'green|jade'), ('Grey, silver', 'grey|silver|ash'), ('Purple, pink', 'purple|violet|pink'), ('Orange, copper', 'orange|copper'), ('Brown', 'brown')]
TAIL = [('Flame, crystal, ice or glowing tip', 'flame|crystal|ice|glow|ember'), ('Blade, horn or hook tip', 'blade|hook|horn at|horn tip'), ('Spade or arrow tip', 'spade|arrow'), ('Fin along the top, or a fan of fins at the tip', 'fin'), ('Eastern: long, with a fur tuft or mane', 'tuft|eastern|mane'), ('Ridged like a crocodile', 'crocodile|ridge'), ('Spikes or plates along the top', 'spike|plate'), ('Smooth', 'smooth')]
def sort(k, L): return next((n for n, x in L if re.search(x, k.lower())), '? ' + k)
def show(title, kinds, L, want):
    c = C(sort(k, L) for k in kinds); n = len(kinds); w = {a: b for a, *_, b in want}; print(f'\n{title} ({n})')
    for k in list(w) + [k for k in c if k not in w]: print(f'  {k[:46]:46} {c[k]:3} = {100 * c[k] / n:3.0f}%   wanted {w.get(k, 0)}%')
K = lambda x, g: [p[4] for p in ppl if p[1] == x and p[2] == g]
show('catfolk men', K('catfolk', 'man'), CAT, P['catkin-man']['rows']); wolf = [(('Dog' if a.startswith('Husky') else a), b, c, d) for a, b, c, d in P['wolfkin-man']['rows']]; show('wolfkin men', K('wolfkin', 'man'), WOLF, wolf)
print('  dogs:', dict(C(k for k in K('wolfkin', 'man') if sort(k, WOLF) == 'Dog')))
dm, dw = K('dragonkin', 'man'), K('dragonkin', 'woman'); crocs = [p for p in ppl if p[1] == 'dragonkin' and p[4].startswith(A.CROC)]; print(f'\ncrocodiles: {len(crocs)} of {len(dm)} dragonkin men = {100 * len(crocs) / max(1, len(dm)):.1f}%   wanted 6%; builds', dict(C(p[3] for p in crocs))); dm = [k for k in dm if not k.startswith(A.CROC)]; show('dragonkin men', [k.split(',')[0] for k in dm], DRAG, P['dragonkin-man']['rows']); show('their tails', [k.split(',', 1)[-1] for k in dm], TAIL, P['tails']['dragonkin-man']); show("the women's tails", [k.split(' and ', 1)[-1] for k in dw], TAIL, P['tails']['dragonkin-woman'])
for x in ('wolfkin', 'catfolk'): print(f'\n{x} women:', dict(C(k.split(',')[0] for k in K(x, 'woman')).most_common()))
print('\nRULES')
for r in R:
    i, e = r['id'], S[r['id']]; mine = {p[4].lower() for p in r['people'] if p[4]}; bad = []
    for x in r['others']:
        if isinstance(x, str): bad += ['no kinds behind'] * (x in A.ANIMAL)
        else: k = [y.strip().lower() for y in x[1].split(',')]; bad += ['few kinds behind'] * (len(set(k)) < 3) + ["the main one's animal behind"] * bool(mine & set(k))
    bad += ['no kind'] * any(p[1] in A.ANIMAL and not p[4] for p in r['people']) + ['hot thrall'] * (r['tone'] == 'hot' and 'thrall' in e['why'] + e['text']) + ['child or giant'] * bool(re.search(r'\b(child|children|kids?|boys?|girls?|giant|teen)\b', json.dumps([r['people'], r['place'], r['view']]).lower())) + ['club tail'] * bool(re.search('club|mace', json.dumps(r['people']))) + ['more than three'] * (len(r['people']) > 3)
    if bad: print(' ', i, bad)
ev = collections.defaultdict(list); [ev[r['id'].rsplit('-', 1)[0]].append(r) for r in R]; F = [v for v in ev.values() if len(v) == 4]
if F: print('events with four:', len(F), '| same first person\'s people in 3 or 4 of the four:', sum(max(C(r['people'][0][1] for r in v if r['people']).values(), default=0) > 2 for v in F), '| same place words twice:', sum(len({r['place'] for r in v}) < 4 for v in F))
