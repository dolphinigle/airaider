"""The 159 tier-ups, two events each, into the final list, and the old ones and the older nickname events out of it (D-1103 points 3263, 3296, 3305, 3322). put_in() is called last by finalize.py; no other id moves.
one.jsonl: row "A building reaches tier 2, 3 or 4", ids n0005t2 and n0005t2b, kind "small" (minor news: the left column of the newspaper that week, never the week's event; point 3370), 1 star, four cards by cast, no reward. The fourth, which belonged to one land, went out with point 3399; it stays in table/tiers/all.json.
python3 tiers4_in.py pics   moves the pictures that stay to the new ids, and those of what went out aside (once)"""
import json, os, shutil, sys
rd = lambda f: [json.loads(l) for l in open(f)]; P = 'table/final/one.jsonl'; OUT = 'table/tiers/taken-out.jsonl'; STEP = 'A building grows a step'; ROW = 'A building reaches tier 2, 3 or 4'; B = '/mnt/work/airaider-events/'
def gone(e): return e['row'] == STEP or e['row'].startswith('A nickname for ')
def events():
    """two events a tier-up (point 3400): n0161t2 and n0161t2b, four variants each: 1 men, 2 women, 3 a man leads, 4 a woman leads (table/tiers8/final.json)"""
    X = json.load(open('table/tiers8/final.json')); A = json.load(open('table/tiers/all.json')); S = {r['id']: r['all'] for r in rd('table/tiers/sprites.jsonl')}; S8 = {r['id']: r['all'] for r in rd('table/tiers8/sprites.jsonl')}; O = {e['id']: e for e in rd(OUT) if e['row'] == STEP}; N = json.load(open('table/tiers/names.json')); WHO = {'1': 'men', '2': 'women', '3': 'men and women', '4': 'men and women'}
    for i, D in X.items():
        b, k = i.split('-')
        for ev in 'ab':
            cards = []
            for v in '1234':
                r = D[ev + v]; o = next(x for x in A[i] if x['v'] == r['was']) if r.get('was') in (1, 2, 3) and not r['new'] else {}; old = O[b]['cards'][int(o['card'].split('-')[1]) - 1] if o.get('card') and not o.get('mended') else None; s = S.get(f"{i}/{r['was']}") if o else S8.get(f'{i}/{ev}{v}')
                cards.append(dict(v=int(v), who=WHO[v], title=r['title'], text=r['text'], sprites=old['sprites'] if old else {'all': s} if s else {}))
            yield dict(id=f"{b}t{k}{'b' if ev == 'b' else ''}", kind='small', cat='The fort grows', row=ROW, thing=O[b]['thing'], tier=int(k), to=N[i], star=1, does=[], cards=cards)
def put_in():
    L = rd(P); out = [e for e in L if gone(e)]
    if out: open(OUT, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in out))
    if not os.path.exists('table/tiers/names.json'): import tiers4 as T; json.dump({f"{e['id']}-{k}": T.BY[e['thing']][1]['tiers'][k - 1] for e in T.STEP for k in (2, 3, 4)}, open('table/tiers/names.json', 'w'), indent=0)
    N = list(events()); L = [e for e in L if not gone(e) and e['row'] != ROW] + N; open(P, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
    assert all([c['v'] for c in e['cards']] == [1, 2, 3, 4] and not any('does' in c or 'when' in c for c in e['cards']) for e in N)
    print('tier-ups:', len(N), 'events in;', len(out), 'taken out;', len(L), 'in one.jsonl')
def pics():
    A = json.load(open('table/tiers/all.json')); F = 'table/art/drawn.json'; D = json.load(open(F)); n = 0
    for i, L in A.items():
        b, k = i.split('-')
        for r in L:
            c = r.get('card')
            if c in D and r['v'] == 3 and stays(i, r) and f'{b}t{k}-3' not in D:
                for d, x in (('pics', 'webp'), ('prompts', 'txt')):
                    if os.path.exists(f'{B}{d}/{c}.{x}'): shutil.copy2(f'{B}{d}/{c}.{x}', f"{B}{d}/{b}t{k}-{r['v']}.{x}")
                assert os.path.exists(f"{B}pics/{b}t{k}-{r['v']}.webp"); D[f"{b}t{k}-{r['v']}"] = D[c]; n += 1
    ids = {e['id'] for e in rd(OUT)}; old = [c for c in D if c.rsplit('-', 1)[0] in ids]; os.makedirs(B + 'taken-out', exist_ok=True)
    for c in old:
        for d, x in (('pics', 'webp'), ('pics', 'png'), ('prompts', 'txt')):
            if os.path.exists(f'{B}{d}/{c}.{x}'): shutil.move(f'{B}{d}/{c}.{x}', f'{B}taken-out/{c}.{x}')
        del D[c]
    json.dump(D, open(F, 'w'), indent=1); print(n, 'pictures stay under their new id;', len(old), 'put aside in taken-out/;', len(D), 'marked')
def stays(i, r):
    """does the drawn picture of this story stay: not mended, and Haiku saw the accepted room or the story plays elsewhere"""
    C = {x['id']: x for x in rd('table/tiers/rooms.jsonl')}; return bool(r.get('card')) and not r.get('mended') and i in C and C[i]['card'] == r['card'] and (float(C[i]['clash']) < 6 or i in json.load(open('table/tiers/elsewhere.json')))
if __name__ == '__main__': dict(put_in=put_in, pics=pics)[sys.argv[1]]()
