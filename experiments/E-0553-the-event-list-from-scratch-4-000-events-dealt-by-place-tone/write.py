# E-0553: the one writing phase (points 1660, 1677): Opus writers through the claude CLI, a dozen events each, several at once.
# python3 write.py plan            -> raw/plan.json: the batches (old and new events and gifts shuffled together, the thrall ones spread)
# python3 write.py run N [IDS..]   -> N at once: each batch not in written/ yet (or only the batches named) is asked, checked, its faulty events asked
#                                     once more with their faults, and saved as written/<batch>.jsonl. Safe to stop and start again.
import json, sys, os, glob, random, re, threading, time, collections
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
from check import faults, D, P
from reader import read as reader_read
here = os.path.dirname(os.path.abspath(__file__)); W = here + '/written'; os.makedirs(W, exist_ok=True); os.makedirs(here + '/raw', exist_ok=True)
read = lambda f: open(f'{here}/{f}').read()
DRAWN = {os.path.basename(f)[:-4] for f in glob.glob(here + '/raw/pics/*.png')}; KEEP = {}
FRESH = os.environ.get('FRESH') == '1'  # point 1739: the full rewrite keeps no pilot telling (they were written under the old rules)
for f in glob.glob(here + '/out/*.jsonl') + glob.glob(here + '/out-thralls/t*.jsonl'):  # the pilot's drawn tellings stand as they are (point 1675)
    for x in map(json.loads, open(f)):
        for k, t in enumerate(x['tellings'], 1):
            if t and not FRESH and f'{x["id"]}-{k}' in DRAWN: KEEP.setdefault(x['id'], {})[(D[x['id']].get('slot', 0) + 1) if x['id'][0] == 'T' else k] = (t, x)
def system():
    b = read('BRIEF.md'); b = re.sub(r'\nRead first, under .*?\n', '\n', b); b = b[:b.index('## Output')].replace('look the id up in `places.jsonl`, and use the things that belong there', 'use the things that belong there').replace('; their scenes are in `out-thralls/`', '')
    goods = 'The goods of the game: ' + ', '.join(json.load(open(here + '/names.json'))['goods']) + '.'
    G = collections.defaultdict(list); [G[(p['group'], p['where'])].append(f"{p['id']} {p['name']}") for p in P.values()]
    places = 'The place list (id and name; pick the one where the story would really happen):\n' + '\n'.join(f"- {g} ({ {'fort': 'a building of the fort' if g not in ('The fort',) else 'the fort itself', 'around': 'around the fort', 'town': 'town and road', 'quest': 'on a quest, far away'}[w]}): " + '; '.join(xs) for (g, w), xs in G.items())
    return b + '\n\n' + read('BRIEF-WRITE.md') + '\n' + goods + '\n\n' + places
SYS = system()
GIFT = '\n\n# The "one of each" events in this batch (their id begins with G)\n' + '\n'.join(l for l in read('BRIEF-GIFTS.md').split('\n')[1:]) + '\n(`effects` is not needed: leave it out. `tellings` holds one.)'
used = collections.defaultdict(list); lock = threading.Lock(); titles = {}
def learn(e):
    for t, f in zip(e['tellings'], D[e['id']]['tellings']):
        if t: used[t.get('place') or f['place']].append(t['title']); titles.setdefault(t['title'].lower(), e['id'])
def frame(i):
    d = D[i]; o = [f'## {i}: {d["star"]}★, {d["side"]}' + (f', gives {d["gives"]}' if d.get('gives') else '')]
    if 'trigger' in d or 'gives' not in d: o.append(f'trigger: {d.get("trigger") or "none: it can happen in any week, to any company"}')
    if 'was' in d:
        c = d['cast']; o.append('cast: ' + (c if isinstance(c, str) else '; '.join('{%s} = %s' % x for x in c.items()))); o.append('effects (keep): ' + '; '.join(x['text'] for x in d['effects'])); o.append('was: ' + d['was'])
    for k, t in enumerate(d['tellings'], 1):
        if k in KEEP.get(i, {}): y = KEEP[i][k][0]; o.append(f'telling {k} KEEP, already written: "{y["title"]}": {y["text"]}'); continue
        ppl = '; '.join(f'{x["gender"]}, {x["race"]}' + (f', {x["build"]}' if x.get('build') else '') for x in t['people']) or 'nobody'
        o.append(f'telling {k}: tone {t["tone"]}' + (' | a slice of life' if t['kind'] == 'a slice of life' else '') + f' | picture: {t["frame"]} | {t["cast"]}: {ppl}')  # point 1750: no dealt light  # point 1742: no place, no kind but a slice of life; the writer picks the place
    return '\n'.join(o)
MODEL, EFFORT = 'opus', 'medium'  # the writer (point 1706: medium, the designer's pick over low) (the reader is Opus always)
BUILD = 'Builds in ordinary words: Hunk = tall and muscular; Bara = big and heavily muscled; Musclegut = strong with a belly; Bear = broad and burly; Chubby = round and soft; Lean = lean; Mature = a fit older man or woman; Slender, Curvy, Athletic as they say; Voluptuous = full-figured; Thick = strong, heavy thighs and hips.'
def job(name, ids, note=''):  # note: a line for a sample batch only
    f = f'{W}/{name}.jsonl'
    if os.path.exists(f): return
    with lock: body = '\n\n'.join(frame(i) for i in ids)
    sys_ = system() + '\n\n' + BUILD + (GIFT if any(i[0] == 'G' and 'gives' in D[i] for i in ids) else ''); out, tok, t0 = {}, 0, time.time()
    old = sorted(r for r in glob.glob(f'{here}/raw/replies/{name}-*.txt') if int(r.rsplit('-', 1)[1][:-4]) >= 1797584440)  # replies of the full rewrite's crashed start (written/ was missing), reused in order
    def call(user):
        if old: return open(old.pop(0)).read(), 0
        return ask(sys_, model=MODEL, effort=EFFORT, user=user)
    def take(text, want, saved=False):
        os.makedirs(here + '/raw/replies', exist_ok=True); saved or open(f'{here}/raw/replies/{name}-{int(time.time())}.txt', 'w').write(text)  # kept to see why an event is missing
        bad = {i: ['no line came back for it'] for i in want}
        for e in lines(text):
            i = e.get('id')
            if i not in want or not isinstance(e.get('tellings'), list): continue
            for k, (y, x) in KEEP.get(i, {}).items():
                if len(e['tellings']) == len(D[i]['tellings']): e['tellings'][k - 1] = y
            if i in out and len(e['tellings']) == len(out[i]['tellings']):  # a mend's null keeps the telling written before
                e['tellings'] = [t if t is not None else p for t, p in zip(e['tellings'], out[i]['tellings'])]
            e['bad'] = faults(e, D[i])
            e['bad'] += [f'telling {k}: the title "{t["title"]}" is taken by another event' for k, t in enumerate(e['tellings'], 1) if t and k not in KEEP.get(i, {}) and titles.get(str(t.get('title')).lower(), i) != i]
            out[i] = e; bad[i] = e['bad']
        return {i: b for i, b in bad.items() if b}
    for n in range(8):  # a usage limit or a lost call: wait and ask again
        try: reused = bool(old); text, k = call(f'Write these {len(ids)} events.{note}\n\n{body}'); break
        except Exception as x:
            print(name, 'waits:', str(x)[:160], flush=True); time.sleep(60 * 2 ** min(n, 5))
    else: return
    tok += k; bad = take(text, ids, reused)
    if reused: pass
    else:
      try:  # the reader (point 1690): tellings a player would not understand go back with the faults
          r, k = reader_read([out[i] for i in out], D); tok += k
          for i, ks in r.items():
              if i in out:
                  extra = [f'telling {n}: a player would not understand it ({w}); write it new, plain and sensible' for n, w in ks.items() if n not in KEEP.get(i, {}) and 0 < n <= len(out[i]['tellings']) and out[i]['tellings'][n - 1]]
                  out[i]['bad'] += extra; bad[i] = bad.get(i, []) + extra
      except Exception as x: print(name, 'reader:', str(x)[:120], flush=True)
    if bad or old:
        with lock: again = '\n\n'.join(frame(i) + (f'\nyour line: {json.dumps({k: v for k, v in out[i].items() if k != "bad"}, ensure_ascii=False)}' if i in out else '') + '\nFAULTS: ' + '; '.join(b) for i, b in bad.items())
        try: reused = bool(old); text, k = call(f'These events came back with faults. Write each one again whole, keeping what was good and mending only the faults.\n\n{again}'); tok += k; bad = take(text, ids if reused else list(bad), reused)
        except Exception as x: print(name, 'second call:', str(x)[:120], flush=True)
    with lock:
        for e in out.values(): learn(e)
    open(f + '.tmp', 'w').write(''.join(json.dumps(out[i], ensure_ascii=False) + '\n' for i in ids if i in out)); os.rename(f + '.tmp', f)
    print(f'{name}: {len(out)}/{len(ids)} events, {sum(bool(e["bad"]) for e in out.values())} with faults, {tok} tokens, {time.time() - t0:.0f} s', flush=True)
def plan():
    R = random.Random(1660); th = [i for i, d in D.items() if d.get('source') in ('thrall', 'merc and thrall')]; g = [i for i, d in D.items() if 'gives' in d and not KEEP.get(i)]
    rest = [i for i, d in D.items() if 'gives' not in d and i not in set(th)]; [R.shuffle(x) for x in (th, g, rest)]
    n = round((len(th) + len(rest) + len(g) / 4) / 12); B = [[] for _ in range(n)]
    for xs in (th, rest, g): # each batch gets its share of each
        for k, i in enumerate(xs): min(B, key=lambda b: (sum(.25 if 'gives' in D[j] else 1 for j in b) if xs is not th else len(b))).append(i)
    R.shuffle(B); json.dump({f'b{k + 1:03d}': b for k, b in enumerate(B)}, open(here + '/raw/plan.json', 'w')); print(n, 'batches', sum(map(len, B)), 'events; thrall', len(th), 'gifts', len(g))
if __name__ == '__main__':
    if sys.argv[1] == 'plan': plan(); sys.exit()
    Q = json.load(open(here + '/raw/plan.json')); want = sys.argv[3:] or list(Q)
    for x in KEEP: [used[D[x]['tellings'][k - 1]['place']].append(y['title']) or titles.setdefault(y['title'].lower(), x) for k, (y, _) in KEEP[x].items()]
    for f in sorted(glob.glob(W + '/[bh]*.jsonl')): [learn(e) for e in map(json.loads, open(f))]
    with ThreadPoolExecutor(int(sys.argv[2])) as ex: list(ex.map(lambda n: job(n, Q[n]), want))
