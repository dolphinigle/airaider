"""One whole person in one answer: every sound a merc gets.  python3 -B one.py [id]"""
import sys, json, re
who = sys.argv[1] if len(sys.argv) > 1 else 'catkin-man/alchemy-1'; sys.argv = ['one.py']
import wish as w, lists as L
src = open('fit.py').read(); ns = {}; exec(src[:src.index("FLAT = ")].replace("out = sys.argv[1] if len(sys.argv) > 1 else 'fit'", "out = 'one'"), ns); D = ns['D']
p = w.PEOPLE[who]; q = p['art']; pics = {k: v for k, v in q.items() if k in ('sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'a', 'b')}
ask = ns['HEAD'] + 'One person of the player, with all their pictures. EFFECTS are what the person does; AMBIENCE is what would still be heard if they did nothing. Answer one JSON object in a list: {"n": 1, "attack": {"start": from START, "blow": from BLOW, "touches": MATERIAL of the part that touches the enemy, "along": [0 to 2 MATERIALs that rattle or slosh along]}, "struck": {"meets": MATERIAL a blow to their chest meets first, "under": MATERIAL under that or ""}, "pictures": {each picture\'s name: {"act": from ACT or "" when silent, "on": the MATERIAL heard, never the tool, "beside": one AMBIENCE word for something in the picture that sounds by itself, mostly ""}}}.\nSTART: ' + D(L.START) + '.\nBLOW: ' + D(L.BLOW) + '.\nACT: ' + ns['ACTS'] + ns['AN'] + '.' + ns['M'] + '\nAMBIENCE:\n' + ns['A'] + f"\n\n{p['name']}. Carries: {p['kit']}.\n" + '\n'.join(f'{k}: {v}' for k, v in q.items())
a, usd = w.call(ask); json.dump(dict(id=who, person=p, answer=a), open(w.H + '/raw/one.json', 'w'), indent=1); print(len(ask.split()), 'words', usd); print(json.dumps(q, indent=0)); print(json.dumps(a[0], indent=0))
for k, x in a[0]['pictures'].items(): print(k, x, L.ACT.get(x['act'], {}).get('how'))
