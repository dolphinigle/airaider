"""E-0625: the pilot: ten dragonkin men at random inside the kinds the designer asked for, two winged women, and the four flagged pictures again -> pilot.json [[TABLE, KIND, ID]]"""
import glob, json, os, random, re
H = os.path.dirname(os.path.abspath(__file__)); T = lambda g: {x['id']: x for f in glob.glob(f'{H}/../E-0564-*/tables/dragonkin-{g}/rows/*.json') for x in json.load(open(f))}; M, F = T('man'), T('woman'); random.seed(625)
E = {x['id']: x for k in ('merc', 'thrall') for x in json.load(open(f'{H}/extras-{k}.json'))}; dino = lambda i: E.get(i, {}).get('dino'); stock = lambda x: re.search(r'\bstocks?\b', x.get('restraint') or ''); used = set()
def one(X, k, ok):
    P = [i for i, x in X.items() if x['kind'] == k and x.get('bulge') != 'large' and x['group'] not in used and ok(i, x)]; i = random.choice(P); used.add(X[i]['group']); return i
plain = lambda i, x: not dino(i) and not x.get('wings') and not stock(x); D = lambda n: lambda i, x: re.search(n, dino(i) or '') and not x.get('wings'); wing = lambda i, x: x.get('wings') and not dino(i)
out = [['dragonkin-man', 'thrall', one(M, 'thrall', lambda i, x: stock(x) and re.search('neck', x['restraint'].split('collar')[0]))]]
out += [['dragonkin-man', k, one(M, k, f)] for k, f in (('merc', D('tyranno')), ('merc', D('raptor|carno|allo')), ('thrall', D('.')), ('merc', wing), ('merc', wing), ('thrall', wing), ('merc', plain), ('merc', plain), ('thrall', plain))]
out += [['dragonkin-woman', k, one(F, k, wing)] for k in ('merc', 'thrall')]
out += [['northerner-man', 'merc', 'animal-companion-2'], ['northerner-man', 'thrall', 'thrall-negotiation-1'], ['westerner-man', 'merc', 'negotiation-2'], ['elf-man', 'thrall', 'thrall-leadership-1']]
json.dump(out, open(H + '/pilot.json', 'w'), indent=0); [print(*o) for o in out]
