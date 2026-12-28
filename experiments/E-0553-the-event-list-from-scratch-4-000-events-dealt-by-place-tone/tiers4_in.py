"""The 159 tier-ups into the final list, and the old ones and the older nickname events out of it (D-1103 points 3263, 3296, 3305, 3322). put_in() is called last by finalize.py; no other id moves.
one.jsonl: row "A building reaches tier 2, 3 or 4", id n0005t2, kind "small" (minor news: the left column of the newspaper that week, never the week's event; point 3370), 1 star, four cards by cast; card 4 has `when` (its land), `chance` 0.5 (there it shows half the time, otherwise one of the other three) and `does` (its small gift).
python3 tiers4_in.py pics   moves the pictures that stay to the new ids, and those of what went out aside (once)"""
import json, os, shutil, sys
rd = lambda f: [json.loads(l) for l in open(f)]; P = 'table/final/one.jsonl'; OUT = 'table/tiers/taken-out.jsonl'; STEP = 'A building grows a step'; ROW = 'A building reaches tier 2, 3 or 4'; B = '/mnt/work/airaider-events/'
def gift(g):
    g = g.replace('+', '').strip(); return {'none': [], 'gold': [dict(t='gold', by='up')], 'Morale': [dict(t='morale', who='mercs', by='up')], 'Terror': [dict(t='terror', who='thralls', by='up')]}.get(g, [dict(t='good', **{'is': g}, by='up')])
def gone(e): return e['row'] == STEP or e['row'].startswith('A nickname for ')
def events():
    A = json.load(open('table/tiers/all.json')); S = {r['id']: r['all'] for r in rd('table/tiers/sprites.jsonl')}; O = {e['id']: e for e in rd(OUT) if e['row'] == STEP}; N = json.load(open('table/tiers/names.json'))
    for i, L in A.items():
        b, k = i.split('-'); cards = []
        for r in L:
            old = O[b]['cards'][int(r['card'].split('-')[1]) - 1] if r.get('card') and not r.get('mended') else None; s = S[f"{i}/{r['v']}"]
            c = dict(v=r['v'], who=r['who'], title=r['title'], text=r['text'], sprites=old['sprites'] if old else {'all': s} if s else {})
            if 'land' in r: c.update(when=[dict(t='land', **{'is': r['land']})], chance=0.5, does=gift(r['gift']))
            cards.append(c)
        yield dict(id=f'{b}t{k}', kind='small', cat='The fort grows', row=ROW, thing=O[b]['thing'], tier=int(k), to=N[i], star=1, does=[], cards=cards)
def put_in():
    L = rd(P); out = [e for e in L if gone(e)]
    if out: open(OUT, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in out))
    if not os.path.exists('table/tiers/names.json'): import tiers4 as T; json.dump({f"{e['id']}-{k}": T.BY[e['thing']][1]['tiers'][k - 1] for e in T.STEP for k in (2, 3, 4)}, open('table/tiers/names.json', 'w'), indent=0)
    N = list(events()); L = [e for e in L if not gone(e) and e['row'] != ROW] + N; open(P, 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in L))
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
