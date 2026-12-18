# E-0553: the variety checker (points 1645-1655, 1677). python3 check.py out/*.jsonl : broken lines, rule breaks, what comes too often, and the races.
# write.py uses faults() on each event as it comes in.
import json, sys, re, os, collections
here = os.path.dirname(os.path.abspath(__file__)); C = collections.Counter
D = {x['id']: x for x in [json.loads(l) for f in ('deals.jsonl', 'deals-old.jsonl', 'deals-gifts.jsonl', 'deals-hall.jsonl', 'deals-peoples.jsonl', 'deals-upkeep.jsonl') for l in open(f'{here}/{f}')]}; P = {x['id']: x for x in map(json.loads, open(here + '/places.jsonl'))}
SEEN = {'wolfkin': r'\bwolf', 'catfolk': r'\bcat', 'elf': r'\belf|\belven|pointed ears', 'orc': r'\borc|tusk|green skin', 'dragonkin': r'dragon|horn|scale'}
GONE = {13, 21, 25, 26, 27, 28, 29, 30, 33, 35, 39}
ROWS = {1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 14, 15, 17, 18, 19, 20, 22, 24, 31, 32, 34, 36, 37, 38}
START = {'The fort', 'Dormitory', 'Work Yard', 'War Room'}  # every company has these from the start (params start.buildings)
def allowed(pid, trigger):  # D-1103 point 1688: a building is shown only when the trigger names it
    p = P.get(pid); t = str(trigger).replace('\u2019', "'")
    if not p: return False
    if p['where'] != 'fort': return True
    return p['group'] in START or p['group'] in t or (p['group'] == 'Prison' and re.search(r'captive|thrall|Broker', t, re.I) is not None)
TAGS = {'restraint': {'none', 'collar', 'cuffs or chains', 'rope', 'cage', 'stocks or yoke', 'gag, hood or muzzle'}, 'marks': {'none', 'scars or lash marks', 'bandages', 'blood', 'dirt, soot or sweat'},
        'doing': {'work', 'fight', 'play', 'eat or drink', 'rest or sleep', 'talk', 'travel', 'hunt', 'care for someone', 'celebrate', 'sneak', 'punish', 'search'}}  # BRIEF-WRITE.md Output
def tally(E):  # the tags' spread: all tellings, and the thrall ones apart
    out = {}
    for th in (False, True):
        ts = [t for i, e in E.items() for t in e.get('tellings') or [] if t and isinstance(t.get('tags'), dict) and (not th or D.get(i, {}).get('source') in ('thrall', 'merc and thrall') or 'thrall' in str(D.get(i, {}).get('trigger')))]
        out['thrall' if th else 'all'] = {'n': len(ts), **{f: C(x for t in ts for x in (t['tags'].get(f) if f == 'restraint' else [t['tags'].get(f)]) or []).most_common() for f in TAGS}}
    return out
def faults(e, d):  # one event's rule breaks, each as a line its writer can act on
    bad = []; T = e.get('tellings') or []
    if len(T) != len(d['tellings']): return [f'{len(T)} tellings, not {len(d["tellings"])}']
    if not 4 <= len((e.get('ai') or '').split()) <= 26: bad.append('`ai` is missing, or not 6-18 words')
    if 'effects' not in d and 'gives' not in d and (not e.get('effects') or any(x.get('row') not in ROWS for x in e['effects'])): bad.append(f'effects {e.get("effects")} are not from the reward list')
    for k, (f, t) in enumerate(zip(d['tellings'], T), 1):
        if t is None: bad.append(f'telling {k} is missing'); continue
        if any(not isinstance(t.get(x), str) for x in ('title', 'text', 'scene')): bad.append(f'telling {k}: title, text or scene missing'); continue
        w = len(t['text'].split()); s = len(t['scene'].split()); both = t['title'] + ' ' + t['text']
        if not 10 <= w <= 48: bad.append(f'telling {k}: the text has {w} words, 15-40 wanted')
        if not 45 <= s <= 150: bad.append(f'telling {k}: the scene has {s} words, 60-130 wanted')
        if not 1 <= len(t['title'].split()) <= 7: bad.append(f'telling {k}: the title has {len(t["title"].split())} words')
        if 'gives' not in d and not re.search(r"[Cc]aptive|Prison|Broker's Hall|Training Pit", json.dumps(d.get('effects', '')) + str(d.get('trigger'))) and re.search(r'\bcaptives?\b', both + t['scene'], re.I): bad.append(f'telling {k}: a captive, and the trigger names none')
        if t.get('place') and not allowed(t['place'], d.get('trigger')): bad.append(f'telling {k}: the place {t["place"]} is a building the trigger does not name')
        if re.search(r'\{\w+\}', t['scene']): bad.append(f'telling {k}: a name slot in the scene')
        if isinstance(d.get('cast'), str) and re.search(r'\{[AB]\}', both): bad.append(f'telling {k}: this event has no {{A}} or {{B}}; say who it is in words')
        if isinstance(d.get('cast'), dict) and not all('{%s}' % r in t['text'] for r in d['cast']): bad.append(f'telling {k}: the text must name ' + ' and '.join('{%s}' % r for r in d['cast']))
        if re.search(r'\{B\}', both) and len(f['people']) < 2: bad.append(f'telling {k}: {{B}} in a telling with fewer than two people')
        if re.search(r'\{faction\}|\{other\}', both) and '{' not in str(d.get('trigger')) + str(d.get('effects')): bad.append(f'telling {k}: a faction slot, but the trigger names no faction slot')
        if re.search(r'\d', t['text']): bad.append(f'telling {k}: a number in figures in the text')
        if re.search(r'\b(Morale|Terror|XP|Effectiveness|WP)\b', both): bad.append(f'telling {k}: a game term in the text; say it in plain words')
        if not t.get('changed'):
            for r in {p['race'] for p in f['people']} & set(SEEN):
                if not re.search(SEEN[r], t['scene'], re.I): bad.append(f'telling {k}: the {r} is not in the scene')
        for p in f['people']:  # D-1103 point 1696: beast men said to be furry or scaled, in words
            if p['gender'] == 'man' and p['race'] in ('wolfkin', 'catfolk', 'dragonkin') and not t.get('changed') and not re.search(r'scal' if p['race'] == 'dragonkin' else r'fur', t['scene'], re.I): bad.append(f'telling {k}: say the {p["race"]} man is ' + ('scaled all over' if p['race'] == 'dragonkin' else 'furry, fur all over')); break
        if f['people'] and len(t.get('faces') or []) < min(2, len(f['people'])): bad.append(f'telling {k}: faces missing')
        g = t.get('tags') if isinstance(t.get('tags'), dict) else {}  # the designer: "TAG each event too eg restraints, etc and later you can check variety with the tags"
        if 'tags' in t and not (isinstance(g.get('restraint'), list) and g['restraint'] and set(g['restraint']) <= TAGS['restraint'] and g.get('marks') in TAGS['marks'] and g.get('doing') in TAGS['doing']): bad.append(f'telling {k}: `tags` not from the lists (BRIEF Output)')  # missing tags: an untagged older telling, filled by a tag pass later
    return bad
if __name__ == '__main__':
    E, bad, titles = {}, [], C()
    for f in sys.argv[1:]:
        for n, l in enumerate(open(f), 1):
            if not l.strip(): continue
            try: e = json.loads(l)
            except Exception: bad.append(f'{f}:{n} not JSON'); continue
            i = e.get('id')
            if i not in D or i in E: bad.append(f'{i}: no such frame, or twice'); continue
            E[i] = e
    T = []  # (id, frame telling, written telling)
    for i, e in E.items():
        bad += [f'{i}: {b}' for b in faults(e, D[i])]
        for d, t in zip(D[i]['tellings'], e['tellings']):
            if t: T.append((i, {**d, **({'place': t['place']} if t.get('place') in P else {})}, t)); titles[t['title'].lower()] += 1
    GRIEF = re.compile(r"\b(dead|dying|died|death|graves?|funeral|mourn\w*|grie[fv]\w*|widow\w*|coffins?|tombs?|wept|weep\w*|in tears|late (?:father|mother|husband|wife|brother|sister|friend))\b", re.I)
    sad = [(f'{i}', t['title']) for i, _, t in T if GRIEF.search(t['title'] + ' ' + t['text'])]
    if len(sad) > max(1, .02 * len(T)): bad.append(f'{len(sad)} stories about death or grief, at most 1 in 50 (point 1663): {sad[:20]}')
    bad += [f'title twice: {t}' for t, c in titles.items() if c > 1]
    n = len(T); print(len(E), 'events,', n, 'tellings,', len(bad), 'problems'); [print('  ', b) for b in bad[:40]]
    def top(name, xs, cap, of=None):
        c = C(xs); of = of or n; over = [(k, v) for k, v in c.most_common() if v > max(2, cap * of)]; print(f'{name}: {len(c)} different; most {c.most_common(4)}', 'TOO OFTEN ' + str(over[:12]) if over else 'ok')
    for f, cap in (('place', .02), ('tone', .12), ('kind', .07), ('light', .12), ('frame', .14), ('cast', .4)): top(f, [d[f] for _, d, _ in T], cap)
    top('material', [P.get(d['place'], {}).get('material', '?') for _, d, _ in T], .15)
    faces = [f.lower() for *_, t in T for f in t.get('faces', [])]; top('faces', faces, .04, len(faces))
    print('smiling faces', round(100 * sum(bool(re.search(r'smil|grin|laugh|happy|joy|delight|beam', f)) for f in faces) / max(1, len(faces))), '%')
    for g in ('man', 'woman'):  # every race even, orc women at half (point 1655): flagged when a race is a third off its share and more than 3 people
        c = C(p['race'] for i, d, _ in T for k, p in enumerate(d['people']) if p['gender'] == g and not ('gives' in D[i] and k == 0)); m = sum(c.values()); w = {r: .5 if (g, r) == ('woman', 'orc') else 1 for r in SEEN.keys() | {'northerner', 'westerner', 'easterner', 'southerner'}}
        off = [(r, c[r], round(m * x / sum(w.values()))) for r, x in w.items() if abs(c[r] - m * x / sum(w.values())) > max(3, m * x / sum(w.values()) / 3)]; print('races,', g, dict(c.most_common()), 'OFF ' + str(off) if off else 'ok')
    top('effect rows', [x['row'] for e_, d_ in ((e, D[i]) for i, e in E.items()) for x in (d_.get('effects') or e_.get('effects') or [])], .4, len(E)); top('title words', [w for *_, t in T for w in set(re.findall(r"[a-z']{4,}", t['title'].lower()))], .03)
    stop = set('that this with from they them their have been were when what into onto over then than only everyone company week while after before until there every other nobody somebody gains gain morale loses lose both'.split())
    top('story words', [w for *_, t in T for w in set(re.findall(r"[a-z]{4,}", t['text'].lower())) - stop], .08); top('openings', [' '.join(t['text'].split()[:2]).lower() for *_, t in T], .04)
    print('frames changed', sum(bool(t.get('changed')) for *_, t in T), 'of', n)
    for k, v in tally(E).items(): print('tags,', k, v)

