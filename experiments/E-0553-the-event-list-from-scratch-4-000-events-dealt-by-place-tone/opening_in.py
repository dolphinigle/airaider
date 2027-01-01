"""The opening events in the list (D-1103 points 4398 to 4419): python3 opening_in.py, after table/opening/write.py. put_in() may be run again and again.
e8431 to e8455: Hostel 10, Prison 10, Warehouse 5; the old fifteen of those buildings: ten turned random, five out. p0343 to p0360: Prestige tier 1, two a land. Tier 2's stories bring materials. Tiers 7 and 8: their stories changed places. n0899: the Work Yard. Three small news no longer name a building that may not stand."""
import json, sys
sys.path.insert(0, '/mnt/work/airaider/airaider-data/opening-news')
F = 'table/final/'; rd = lambda n: [json.loads(l) for l in open(f'{F}{n}.jsonl')]
def wr(n, L): open(f'{F}{n}.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
ITEM = {'healing potion': ([{'t': 'potion'}], 1.5, 'a healing potion'), 'skill book': ([{'t': 'skill_item'}], 1, 'a skill book'), 'random skill book': ([{'t': 'item', 'is': 'book-of-random-skill'}], 1, 'a book of a random skill'), 'reroll orb': ([{'t': 'item', 'is': 'reroll-orb'}], 2, 'a reroll orb'), 'exalt orb': ([{'t': 'item', 'is': 'exalt-orb'}], 2, 'an exalt orb')}
LANDS = ['NW', 'NO', 'WE', 'NE', 'SW', 'SE', 'SO', 'EA', 'CE']  # in the order of the proposal page
SEX = {'hostel': (['man', 'man'], ['woman', 'woman'], ['man', 'woman'], ['woman', 'man']), 'prison': (['man'], ['woman'], ['man'], ['woman'])}  # who the tickets are, as the story and its picture say: the game has no field for it yet
def tier1():
    s = open('/mnt/work/airaider/airaider-data/opening-news/proposal.py').read(); a = s.index('R=[("Wolfkin Tribes"') if 'R=[("Wolfkin Tribes"' in s else s.index("R=[('Wolfkin Tribes'"); b = s.index('Y=[('); d = {}; exec(s[a:b], d); return d['R']
def put_in():
    W = json.load(open('table/opening/written.json')); drawn = set(json.load(open('table/art/drawn.json'))); four, one, fame = rd('four'), rd('one'), rd('fame'); new = lambda i: {} if i in drawn else {'new': 1}
    N, n = [], 8431
    for b, name in (('hostel', 'Hostel'), ('prison', 'Prison'), ('warehouse', 'Warehouse')):
        for p, idea, cards in W[b]:
            i = f'e{n}'; n += 1
            if b == 'warehouse': does, star, eff = ITEM[p]
            else: k = 'recruit' if b == 'hostel' else 'captive'; does, star, eff = [{'t': k, **({'people': p} if p else {})}] * (2 if b == 'hostel' else 1), 2, ('two recruits' if b == 'hostel' else 'a captive') + (f', {p}' if p else '')
            sure = {'sure': [{'skill': 'leadership', 'atLeast': 2}, {}]} if b == 'hostel' else {}  # the first of the Hostel's two tickets surely leans on Leadership (D-1103, 2 January 2027); the game has no field for it yet
            N.append(dict(id=i, **sure, src='opening', kind='big', cat='A building opens', row='A building opens', thing=name, star=star, side='good', needs=f'our new {{{b}}} opens this week', when=[{'t': 'opens', 'is': b}], general=idea, effect=eff, does=does, slot='queued',
                cards=[dict(v=v, who=('men', 'women', 'men and women', 'men and women')[v - 1], title=t, text=x, sprites={'all': s}, **({'brings': SEX[b][v - 1]} if b in SEX else {}), **new(f'{i}-{v}')) for v, (t, x, s) in enumerate(cards, 1)]))
    assert n == 8456; ids = {e['id'] for e in N}; out = []
    for e in four:
        if e['id'] in ids or e['id'] in W['drop']: continue
        if e['id'] in W['old']:
            star, b, idea, cards = W['old'][e['id']]; rest = [w for w in e['when'] if w['t'] not in ('opens', 'building')]
            e.update(kind='drawn', cat='The fort', star=star, slot='random', needs=f'we have a {{{b}}}', when=[{'t': 'building', 'is': b}] + rest, general=idea)
            for c, (t, x) in zip(e['cards'], cards): c.update(title=t, text=x)
        out.append(e)
    wr('four', out + N)
    fame = [e for e in fame if e['tier'] != 1]
    for e in fame: e['tier'] = {10: 8, 11: 8, 12: 7, 13: 7}.get((int(e['id'][1:]) - 1) % 38, e['tier'])  # written for 7 and 8 the other way round (D-1103 point 4420)
    for e in fame:
        if e['id'] in W['tier2']: e['title'], e['text'] = W['tier2'][e['id']]; assert e['tier'] == 2
    T, k = [], 343
    for land, (_, *two) in zip(LANDS, tier1()):
        for kind, (t, x) in zip(('faction', 'other'), two): T.append(dict(id=f'p{k:04d}', tier=1, land=land, kind=kind, title=t, text=x.replace('’', "'"), sprites={'all': 'talk'}, slot='queued')); k += 1
    wr('fame', fame + T)
    Y = W['yard']; model = next(e for e in one if e.get('head') == 'WOODSHOP BUILT'); SWAP = {'n0095': ('to our {market}, dressed', 'to us, dressed'), 'n0449': ('every room in our {hostel}', 'every spare room in our fort'), 'n0677': ('from our {warehouse}', 'at our gate')}
    one = [e for e in one if e['id'] != 'n0899']
    for e in one:
        if e['id'] in SWAP:
            o, w = SWAP[e['id']]; c = next((c for c in e['cards'] if o in c['text'] or w in c['text']), None); assert c, e['cards']; c['text'] = c['text'].replace(o, w)
            if e['id'] == 'n0677': c['title'] = 'They Meet at Our Gate'
    assert not any(e.get('thing') == 'Work Yard' and e['row'] == model['row'] for e in one)
    one.append({**model, 'id': 'n0899', 'thing': 'Work Yard', 'head': 'WORK YARD BUILT', 'cards': [dict(src='opening', who='nobody named', title=Y[0], text=Y[1], sprites={'all': Y[2]})]}); wr('one', one)
    print(len(N), 'new,', len(W['old']), 'turned random,', len(W['drop']), 'out,', len(T), 'for tier 1')
if __name__ == '__main__': put_in()
