"""The 69 big disasters of 4 and 5 stars (D-1103 point 4084): each takes the goods of a whole need, or of a whole production building, which then makes less too. The plan: table/disasters.json; the stories, four an event: table/disasters-1.txt, -2.txt (titles and pictures stay). Called by finalize.py after late_in.py; python3 disasters_in.py check"""
import json, re, sys
WHAT = dict(food='food', drink='drinks', hygiene='things for washing', clothing='clothes', medicine='medicines', leisure='things for the evenings', quarters='beds, blankets and furniture', care='salve, cloaks and blankets', discipline='chains, ropes and cages')
GEN = {'e0034': 'Countless people need help all at once', 'e1304': 'Something terrible comes over the whole land, only fire holds it back', 'e2174': 'A lying merc is found out by somebody out of legend',
       'e4283': 'Something out of the old legends keeps the food ships from our {dock}', 'e0032': 'A disaster takes the water from the whole land', 'e2050': 'Our squad loses its armour to a dragon', 'e4467': 'An ancient evil wakes, the whole land has to fight it',
       'e0407': 'It is the worst day our {beast pens} keeper has ever had', 'e2714': 'A lazy merc leaves one small thing undone, the whole land pays for it', 'e1212': 'A proud merc insults somebody out of legend', 'e5260': 'A former hunter shoots at a creature out of legend'}
TITLE = {'e3529-1': 'Boats Made of Beds'}  # new titles
def stories():
    out = {}
    for f in '12':
        for l in open(f'table/disasters-{f}.txt').read().splitlines():
            if re.fullmatch(r'e\d{4}', l): out[l] = cur = []
            elif l: cur.append(l)
    return out
def plan(): return {i: (g, k) for g, D in json.load(open('table/disasters.json')).items() for k, I in D.items() for i in I}
def cause(e): return GEN.get(e['id']) or re.sub(r',? (and|but|so) [^,]*$', '', e['general'].rstrip('.'))
def put_in():
    p = 'table/final/four.jsonl'; L = [json.loads(l) for l in open(p)]; S, P = stories(), plan(); assert set(S) == set(P) and all(len(v) == 4 for v in S.values()), set(S) ^ set(P)
    for e in L:
        if e['id'] not in P: continue
        g, k = P[e['id']]; much = {4: 'half', 5: 'nearly all'}[e['star']]; pc = {4: 'half', 5: '90%'}[e['star']]; needs = '' if e['needs'] == 'any week' else e['needs']; add = None
        if g == 'need':
            thr = k.startswith('thralls: '); n = k.removeprefix('thralls: '); who = 'thralls' if thr else 'mercs'; e['general'] = f"{cause(e)}, and it costs us {much}{' of' if e['star'] == 4 else ''} our {WHAT[n] if not (thr and n == 'food') else 'food'}{' for the thralls' if thr else ''}."
            e['effect'] = f"- {pc} of all goods for the {who}' need {n}"; e['does'] = [dict(t='need_goods', who=who, need=n, by='down')]
            if thr: add = ({'t': 'have_thralls'}, 'we have at least one thrall')
        else:
            e['general'] = f"{cause(e)}, and it costs us {much + ' of' if e['star'] == 4 else 'nearly'} everything in our {{{k}}}."; e['effect'] = f"- {pc} of all goods made at our {{{k}}}; our {{{k}}} makes {'a quarter less for a week' if e['star'] == 4 else 'half as much for two weeks'}"
            e['does'] = [{'t': 'building_goods', 'is': k, 'by': 'down'}, {'t': 'output', 'is': k, 'by': 'down'}]
            if not any(w['t'] in ('building', 'job') and w['is'] == k for w in e['when']): add = ({'t': 'building', 'is': k}, f'our {{{k}}} stands')
        if add: e['when'] = e['when'] + [add[0]]; needs = '; '.join(filter(None, [needs, add[1]]))
        e['needs'] = needs
        for c, t in zip(sorted(e['cards'], key=lambda c: c['v']), S[e['id']]): c['text'] = t; c['title'] = TITLE.get(f"{e['id']}-{c['v']}", c['title'])
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print('disasters', len(P), 'events,', sum(map(len, S.values())), 'stories')
def check():
    S, P = stories(), plan(); n = 0
    for i, T in S.items():
        g, k = P[i]
        for v, t in enumerate(T, 1):
            f = []; b = re.findall(r'\{([^}]+)\}', t)
            if g == 'building' and k not in b: f.append('no building')
            if len(re.sub(r'\{[^}]+\}', 'X', t).split()) > 45: f.append('long')
            if v == 1 and re.search(r'\b(she|her|women)\b', t, re.I) or v == 2 and re.search(r'\b(he|his|him|men)\b', t, re.I): f.append('sex?')
            if re.search(r'\d|★', t): f.append('figure')
            if f: n += 1; print(i, v, f, t)
    print(n, 'to look at of', sum(map(len, S.values())))
if __name__ == '__main__': globals()[sys.argv[1]]()
