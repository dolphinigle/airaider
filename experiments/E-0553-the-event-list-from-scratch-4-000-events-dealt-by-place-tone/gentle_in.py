"""The new stories go into the final list (D-1103 points 4066 to 4070): called by finalize.py after cruel.py. table/cruel/gentle.jsonl (stories in the place of rejected ones), fresh.jsonl (six 1★ events new from the ground up), neutral.jsonl (good stories of six events made true for a merc or a thrall), handed-over.json (the news n0062); Chained to the Post joins Punished at Sunset.
A card whose picture is not drawn yet carries "new": 1 until its picture is in (table/cruel/drawn-new.json, a list of ids)."""
import collections, json, os, re
rd = lambda f: [json.loads(l) for l in open(f)] if os.path.exists(f) else []; ev = lambda i: i.rsplit('-', 1)[0]
MOVE = {'e2450-4': ('e4703-4', 'Now the other thralls are more afraid of us.')}
ANY = {'e2356': '{A} is a wrathful merc; {B} is somebody whom nothing upsets, a merc or a thrall', 'e2652': '{A} is a deceitful merc; {B} is anybody, a merc or a thrall', 'e3190': '{A} is a gregarious merc; {B} was an entertainer, and is a merc or a thrall', 'e4450': '{A} is somebody who can never say no, a merc or a thrall', 'e4528': '{A} is a reckless merc; {B} is somebody easily scared, a merc or a thrall', 'e6142': '{A} is a merc who was a thief; {B} was a thief too, and is a merc or a thrall'}
any_of = lambda u, *p: [dict(t='any_of', u=u, of=[dict(t=t, **{'is': i}) for t, i in p])]; m = lambda t, u, i: dict(t=t, u=u, **{'is': i})
EITHER = {'e2356': [m('kind', 'A', 'merc'), m('personality', 'A', 'wrathful'), *any_of('B', ('personality', 'calm'), ('disposition', 'unruffled'))], 'e2652': [m('kind', 'A', 'merc'), m('personality', 'A', 'deceitful')], 'e3190': [m('kind', 'A', 'merc'), m('personality', 'A', 'gregarious'), m('past', 'B', 'entertainer')],
          'e4450': any_of('A', ('personality', 'kind'), ('disposition', 'docile')), 'e4528': [m('kind', 'A', 'merc'), m('personality', 'A', 'reckless'), *any_of('B', ('personality', 'craven'), ('disposition', 'fearful'))], 'e6142': [m('kind', 'A', 'merc'), m('past', 'A', 'thief'), m('past', 'B', 'thief')]}  # B without a kind: a merc or a thrall
def effect(t):  # the parts of a fresh event's outcome
    u = re.match(r'\{([AB])\}', t); u = u and u[1]; by = 'down' if re.search(r'down|less', t) else 'up'
    if 'friends' in t: return [dict(t='bond', **{'is': 'friends'})]
    if t == 'Morale up for both': return [dict(t='morale', who='A', by='up'), dict(t='morale', who='B', by='up')]
    if 'Morale' in t: return [dict(t='morale', who=u or 'mercs', by=by)]
    if 'works' in t: return [dict(t='work', who=u, by=by)]
    if 'XP' in t: return [dict(t='xp', who=u)]
    raise SystemExit('no parts for ' + t)
WHO = ['{A} a man, {B} a man', '{A} a woman, {B} a woman', '{A} a man, {B} a woman', '{A} a woman, {B} a man']
def put_in():
    one = rd('table/final/one.jsonl'); ONE = {e['id'] for e in one}; four = {e['id']: e for e in rd('table/final/four.jsonl') + one}; gone = {e['id']: e for e in rd('table/cruel/removed.jsonl')}; n = collections.Counter(); drawn = set(json.load(open('table/cruel/drawn-new.json'))) if os.path.exists('table/cruel/drawn-new.json') else set(); fresh = {x['id']: x for x in rd('table/cruel/fresh.jsonl')}
    cards = lambda i: {c.get('v') or k: c for e in (gone.get(i), four.get(i)) if e for k, c in enumerate(e['cards'], 1)}; mark = lambda i: {} if i in drawn else {'new': 1}
    def base(i):
        if i not in four: four[i] = {**{k: v for k, v in gone[i].items() if k != 'cruel'}, 'cards': []}; n['events back'] += 1
        return four[i]
    def put(i, c):
        e = base(ev(i)); v = int(i.rsplit('-', 1)[1]); [x.setdefault('v', k) for k, x in enumerate(e['cards'], 1)]; e['cards'] = sorted([x for x in e['cards'] if x['v'] != v] + [c], key=lambda x: x['v'])
    for x in rd('table/cruel/gentle.jsonl'):
        i = x['id']; v = int(i.rsplit('-', 1)[1]); o = cards(ev(i))[v]; put(i, {**{k: o[k] for k in ('src',) if k in o}, **dict(v=v, who=o['who'], title=x['title'], text=x['text'], sprites=x['sprites']), **mark(i)}); n['new stories'] += 1
    for i, (a, end) in MOVE.items():
        c = dict(cards(ev(a))[4]); c.pop('cruel', None); S = re.split(r'(?<=[.!?]) ', c['text']); put(i, {**c, 'text': ' '.join(S[:-1] + [end])}); n['moved'] += 1
    for i, x in fresh.items():
        e = base(i); two = '{B}' in x['needs']; t = [m('kind', 'A', 'merc'), m('personality', 'A', re.search(r'\{A\} is an? (\w+)', x['needs'])[1])] + ([m('kind', 'B', 'merc'), m('personality', 'B', re.search(r'\{B\} is an? (\w+)', x['needs'])[1])] if two else [])
        e.pop('cruel', None); e.update(needs=x['needs'], side=x['side'], general=x['general'], effect=x['effect'], when=t, does=effect(x['effect']), cards=[dict(v=c['v'], who=WHO[c['v'] - 1] if two else WHO[c['v'] - 1].split(',')[0], title=c['title'], text=c['text'], sprites=c['sprites'], **mark(f"{i}-{c['v']}")) for c in x['cards']]); n['events all new'] += 1
    for x in rd('table/cruel/neutral.jsonl'):
        c = next(c for c in four[ev(x['id'])]['cards'] if c['v'] == int(x['id'].rsplit('-', 1)[1])); c.update(title=x['title'], text=x['text']); n['made true for both'] += 1
    for i, w in EITHER.items(): four[i].update(needs=ANY[i], when=w)
    for e in four.values():
        k = sum('cruel' in c for c in e['cards']); e.pop('cruel', None)
        if k: e['cruel'] = 'all' if k == len(e['cards']) else 'some'
        if e['id'][0] == 'e' and len(e['cards']) != 4 and e['id'] in {ev(x) for x in json.load(open('table/cruel/changes.json'))['new']}: n['events short of four'] += 1
    open('table/final/four.jsonl', 'w').writelines(json.dumps(four[i], ensure_ascii=False) + '\n' for i in sorted(four) if i[0] == 'e' and i not in ONE)
    one = [four[e['id']] for e in one]; [one.insert(max([k + 1 for k, o in enumerate(one) if o['id'] < i], default=0), e) for i, e in sorted(four.items()) if i[0] != 'e' and i not in ONE]; H = json.load(open('table/cruel/handed-over.json')); e = next(e for e in one if e['id'] == 'n0062'); old = e['cards'] + (gone.get('n0062') or {'cards': []})['cards']
    e.pop('cruel', None); e['cards'] = [{**{k: v for k, v in old[0].items() if k not in ('cruel', 'title', 'text', 'v', 'who', 'sprites')}, 'v': x['v'], 'who': ('{A} a woman' if x['v'] % 2 else '{A} a man') + ', our captive', 'title': x['title'], 'text': x['text'], 'sprites': {'A': 'walk'}, **mark('n0062-1')} for x in H]; n['news handed over'] = len(H)
    open('table/final/one.jsonl', 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in one); print('new stories in:', dict(n))
