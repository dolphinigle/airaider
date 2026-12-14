#!/usr/bin/env python3
"""E-0527: write 3-4 news texts an event (D-1103 point 1564) with Opus through the local claude CLI, thinking off.
  python3 news.py pilot            # the 20 pilot events -> raw/pilot.json
  python3 news.py all [--jobs 2]   # every event not yet written, batches of 20 -> raw/b-<n>.json
  python3 news.py merge            # checked lines -> v5/src/engine/data/pools/event-news.json
"""
import json, os, re, subprocess, sys, random, glob
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.join(HERE, '..', '..', 'v5')
EV = json.load(open(os.path.join(V5, 'src/engine/data/events-list.json')))
BY = {e['id']: e for e in EV}
RAW = os.path.join(HERE, 'raw'); os.makedirs(RAW, exist_ok=True)
SYSTEM = open(os.path.join(HERE, 'writer.md')).read()

def slots(e):
    j = json.dumps(e['when']) + json.dumps(e['give'])
    return ('{faction}' in j or '"both"' in j), ('{other}' in j or '"both"' in j)

def card(e):
    f, o = slots(e)
    cast = e['cast']
    if cast == 'all': who = 'the whole company, nobody named'
    else: who = '; '.join(f'{{{k}}} = {v}' for k, v in cast.items())
    extra = []
    if f: extra.append('{faction} = the people or realm this event is about (the engine fills a name like "the Northern Jarldom")')
    if o: extra.append('{other} = the second people or realm')
    return '\n'.join([f'{e["id"]}: "{e["title"]}" ({"good" if e["good"] else "bad"} news, {e["star"]} of 4 stars, {e["fam"]})',
                      f'  cast: {who}', *(f'  {x}' for x in extra), f'  what happens: {e["ai"]}'])

def ask(events):
    msg = 'The events:\n\n' + '\n\n'.join(card(e) for e in events) + '\n\nAnswer with the JSON object only.'
    env = dict(os.environ, MAX_THINKING_TOKENS='0')
    r = subprocess.run(['claude', '-p', '--model', 'opus', '--system-prompt', SYSTEM, '--allowedTools', '', '--', msg],
                       capture_output=True, text=True, env=env, stdin=subprocess.DEVNULL, timeout=900)
    t = r.stdout; i, k = t.find('{'), t.rfind('}')
    return json.loads(t[i:k + 1])

GENDER = re.compile(r"\b(he|she|him|her|his|hers|himself|herself)\b", re.I)
def problems(e, lines):
    out = []
    f, o = slots(e)
    keys = set(e['cast']) if e['cast'] != 'all' else set()
    if 'B' in keys: keys.add('A')  # a pair cast named under B alone ("the two sellswords"): the engine binds A and B
    allowed = {'{A}', '{B}'} & {f'{{{k}}}' for k in keys} | ({'{faction}'} if f else set()) | ({'{other}'} if o else set())
    if not 3 <= len(lines) <= 4: out.append(f'{len(lines)} lines')
    for l in lines:
        w = len(l.split())
        if not 10 <= w <= 45: out.append(f'{w} words: {l}')
        if re.search(r'\d', l): out.append(f'digit: {l}')
        bad = set(re.findall(r'\{\w+\}', l)) - allowed
        if bad: out.append(f'slot {bad}: {l}')
        if e['cast'] != 'all' and GENDER.search(l): out.append(f'pronoun: {l}')
    return out

def run(ids, name):
    evs = [BY[i] for i in ids]
    got = ask(evs)
    json.dump(got, open(os.path.join(RAW, f'{name}.json'), 'w'), indent=1, ensure_ascii=False)
    for e in evs:
        p = problems(e, got.get(e['id'], []))
        if p: print(e['id'], p)
    return got

def pilot_ids():
    rnd = random.Random(1564); fams = sorted({e['fam'] for e in EV}); ids = []
    for f in fams:
        pool = [e for e in EV if e['fam'] == f]; rnd.shuffle(pool)
        ids += [pool[0]['id']] + ([pool[1]['id']] if len(ids) < 18 else [])
    return ids[:20]

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'pilot':
        got = run(pilot_ids(), 'pilot')
        for i in pilot_ids():
            e = BY[i]; print(f'\n{i} [{e["title"]}] {e["ai"]}'); [print('  -', l) for l in got.get(i, [])]
    elif cmd == 'all':
        jobs = int(sys.argv[sys.argv.index('--jobs') + 1]) if '--jobs' in sys.argv else 2
        done = set()
        for f in glob.glob(os.path.join(RAW, 'b-*.json')): done |= set(json.load(open(f)))
        todo = [e['id'] for e in EV if e['id'] not in done]
        batches = [todo[i:i + 20] for i in range(0, len(todo), 20)]
        start = len(glob.glob(os.path.join(RAW, 'b-*.json')))
        def one(a):
            n, ids = a
            try: run(ids, f'b-{n:04d}')
            except Exception as x: print('batch', n, 'failed', x)
        with ThreadPoolExecutor(jobs) as ex: list(ex.map(one, [(start + i, b) for i, b in enumerate(batches)]))
    elif cmd == 'merge':
        out, bad = {}, 0
        for f in sorted(glob.glob(os.path.join(RAW, 'b-*.json'))):
            for k, v in json.load(open(f)).items():
                if k in BY and not problems(BY[k], v): out[k] = v
                elif k in BY: bad += 1
        json.dump(dict(sorted(out.items())), open(os.path.join(V5, 'src/engine/data/pools/event-news.json'), 'w'), indent=1, ensure_ascii=False)
        print(len(out), 'events merged;', bad, 'refused;', len(EV) - len(out), 'missing')
