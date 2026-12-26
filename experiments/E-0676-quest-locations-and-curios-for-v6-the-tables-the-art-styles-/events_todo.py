#!/usr/bin/env python3
"""E-0676: events-todo.json, for whoever rewrites the events of the locations (E-0553 `quest_at`, one event a location, four stories).
Reads locations.json, events-of.json (location -> event id) and events-read.json (two Opus readers' verdict on every story of a kept or renamed place).
A story is ok (leave it), name (swap the words in `why`), rewrite (tell it anew); at a new place all four are rewrite. `picture`: the story that has a drawn picture."""
import json, os, glob, collections as c
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(H + '/' + f))
ev, rd = J('events-of.json'), {t['id']: t for t in J('events-read.json')}; P = c.defaultdict(list)
for f in glob.glob('/mnt/work/airaider/airaider-events/pics/*.webp'): i, v = os.path.basename(f)[:-5].split('-')[:2]; P[i].append(v)
out = []
for l in J('locations.json'):
    i = ev[l['enemy'] + '|' + l['land']]; t = rd.get(i, {}); new = l['mark'] == 'new'
    s = {v: 'rewrite' if new else t[v] for v in '1234'}
    out.append({'id': i, 'enemy': l['enemy'], 'land': l['land'], 'place': l['mark'], 'was': l['was'], 'name': l['name'], 'concept': l['concept'], 'stories': s, 'why': 'another place now' if new else t['why'], 'picture': sorted(P[i])})
json.dump(out, open(H + '/events-todo.json', 'w'), ensure_ascii=False, indent=0)
n = c.Counter(x for o in out for x in o['stories'].values()); redo = [(o['id'], v) for o in out for v in o['picture'] if o['stories'][v] == 'rewrite']
print(len(out), 'events', dict(n), '| pictures', sum(len(o['picture']) for o in out), 'to draw again', len(redo))
