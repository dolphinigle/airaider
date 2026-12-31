"""Two late sets of stories (D-1103 points 3964, and the designer's yes of 31 December 2026): the eight missing first-win stories (table/firstwin/draft.json), and the two of the lustful epithet for the player's own character (table/extra/e5719-avatar.json, in the event's own field `avatar_cards`: shown when {A} is the avatar, in the place of its four). Called by finalize.py before poses.py. No pictures yet: `new`."""
import json
POSE = {('n0450', 1): 'celebrate', ('n0450', 2): 'rest', ('n0055', 1): 'idle', ('n0055', 2): 'talk', ('n0350', 1): 'leisure', ('n0350', 2): 'rest', ('n0244', 1): 'walk', ('n0244', 2): 'talk'}
def put_in():
    p = 'table/final/one.jsonl'; L = [json.loads(l) for l in open(p)]; E = {e['id']: e for e in L}; n = 0
    for x in json.load(open('table/firstwin/draft.json')):
        C = E[x['id']]['cards']
        if any(c['title'] == x['title'] for c in C): continue
        C.append(dict(src=f"firstwin/{x['id']}-{x['v']}", who='our squad, nobody named', title=x['title'], text=x['text'], sprites={'all': POSE[x['id'], x['v']]}, new=1)); n += 1
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
    a = json.load(open('table/extra/e5719-avatar.json')); k = 0
    for p in ('table/final/four.jsonl', 'table/final/one.jsonl'):
        L = [json.loads(l) for l in open(p)]
        for e in L:
            if e['id'] == a['id']: e['avatar_cards'] = [{**{q: v for q, v in c.items() if q != 'avatar'}, 'new': 1} for c in a['cards']]; k += 1
        open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L)
    assert k == 1, k; print('first-win stories in:', n, '; stories for the avatar in:', len(a['cards']))
    captives()
def captives():  # a captive is converted in one week (D-1103 point 4099, v6-todo B59): Count to Ten mended, Already Friends new; its four have no picture yet (`new`)
    D = json.load(open('table/extra/captives.json')); p = 'table/final/four.jsonl'; L = [json.loads(l) for l in open(p)]; E = {e['id']: e for e in L}; F = D['fix']; b = E[F['id']]; first = b['needs'].split(': ')[0]
    b['needs'] = f"{first}: {F['deed']}"
    for c in b['cards']: c.update(F['cards'][str(c['v'])])
    for x in D['new']:
        if x['id'] in E: continue
        L.append({**b, 'id': x['id'], 'src': f"epithet/{x['thing']}|merc", 'thing': x['thing'], 'needs': f"{first}: {x['deed']}", 'when': [{**w, 'is': x['thing']} if w['t'] == 'epithet' else w for w in b['when']], 'cards': [{**c, 'new': 1} for c in x['cards']]})
    E = {e['id']: e for e in L}
    for i, (u, needs, effect, does) in D['recover'].items():  # events of newcomers that now change a recovery; the stories stay (D-1103 points 4106, 4108, 4110)
        E[i].update(needs=needs, effect=effect, does=does); life = {'t': 'life', 'u': u[1], 'is': 'recovering'}; life in E[i]['when'] or E[i]['when'].append(life)
    for i, r in D['recover_cards'].items():  # two stories that leaned on people from outside, written anew (point 4115); their old pictures no longer fit
        E[i]['general'] = r['general']
        for c in E[i]['cards']:
            if str(c['v']) in r['cards']: c.update(r['cards'][str(c['v'])], new=1)
    L += [e for e in D['events'] if e['id'] not in E]
    open(p, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print('Count to Ten mended; new epithet events:', len(D['new']))
