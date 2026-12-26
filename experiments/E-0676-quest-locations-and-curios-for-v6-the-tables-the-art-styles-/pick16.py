"""E-0676, second trial (point 2790: "do another 10-20 trials"): 16 rooms, each with a curio that can stand in it. The kinds are chosen (mostly those the designer spoke about), the places and rooms are drawn by lot. -> raw/play/pick16.json; a curio is kept by its place in the list, for readers are still changing words"""
import glob, json, random, final as F
D = [(f, F.load(f)) for f in sorted(glob.glob('final/*.yaml'))]; D = [(f, d) for f, d in D if not any('picture' in x for x in d['rooms'])]
random.seed(2790); random.shuffle(D); out = []; seen = set()
for k in ['danger: everyone is hurt'] * 3 + ['danger: one injury'] * 3 + ['next fight easier'] * 3 + ['danger: next fight harder'] * 2 + ['danger: the quest ends'] * 2 + ['prize'] * 3:
    f, d = next((f, d) for f, d in D if f not in seen and d['enemy'] not in {o['enemy'] for o in out}); seen.add(f)
    i = random.choice([i for i, q in enumerate(d['curios']) if (k in q['holds'] if k != 'prize' else not any(h.startswith(('danger', 'next')) for h in q['holds']))]); q = d['curios'][i]; r = next(r for r in d['rooms'] if r['name'] == random.Random(i).choice(q['rooms']))
    out.append(dict(file=f, place=d['location'], enemy=d['enemy'], land=d['land'], room=r['name'], curio=i))
    print(f"{len(out)}. {d['location']} ({d['enemy']}, {d['land']})\n   ROOM {r['name']}: {r['concept']} [{r['ground']}; {r['cover']}]\n   CURIO {q['name']} {q['holds']} {q['kind']}: {q['concept']} | {'; '.join(s[0]+': '+s[1]+' ('+s[2]+')' for s in q['skills'])} | AFTER {q['after']}")
json.dump(out, open('raw/play/pick16.json', 'w'), indent=1)
