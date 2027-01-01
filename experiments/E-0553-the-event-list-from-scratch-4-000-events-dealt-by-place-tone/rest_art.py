"""Picture plans and prompts for every story without a picture of its own (D-1103 points 4290, 4301), without the homes of the retired (e8099 to e8141) and the rituals. The steps, readers and rules of gentle_art.py.
python3 rest_art.py deal          -> table/art/gentle/rNN/ids.json, about 44 stories a set, the stories of one event together
RUN=1 python3 rest_art.py run N   the sets that are not finished, N at a time: plan, reader, prompts (raw/gentle/prompts/ID.txt) ; python3 rest_art.py count
Mended here, not in the shared files: an event for "a merc or a thrall" is told to the writer as one of our people (a thrall's collar came from there); southerners and westerners by unit-art.md as of 1 January 2027; numbers of one.jsonl without "v" are no sexes."""
import glob, hashlib, io, json, os, re, sys, contextlib, subprocess
import art_lean as A, gentle_art as G
D = A.D + 'gentle/'; B = '/mnt/work/airaider-events/'; WORDS = 'you may draw them.'; PT = 4310
def free(e):  # nobody in it is known to be a merc or a thrall
    n = e.get('needs') or ''
    if not re.search(r'merc or (a )?thrall', n): return e
    n = re.sub(r'(, )?\b(who is |and is |is )?an? merc or an? thrall', '', n); n = re.sub(r'\bmerc or (a )?thrall\b', 'person of our company', n)
    return {**e, 'needs': n, 'row': 'Two people of our company' if '{B}' in n else 'One of our company', 'general': ''}
ALL = A.everything(); E = {e['id']: free(e) for e in ALL}
def lost(): return [f"{e['id']}-{c.get('v') or k}" for e in ALL if e['id'] != 'n0134' and e.get('cards') and not ('e8099' <= e['id'] <= 'e8141' and len(e['id']) == 5) for k, c in enumerate(e['cards'], 1) if c.get('new') or not os.path.exists(f"{B}pics/{e['id']}-{c.get('v') or k}.webp")]
def drawn(i):  # what the other pictures of the event show already
    e, out = i.rsplit('-', 1)[0], []
    for f in sorted(glob.glob(f'{B}prompts/{e}-*.txt'))[:3]:
        t = open(f).read(); p = re.search(r'^The place: (.*)$', t, re.M); w = re.search(r'^The people: ([^:;]*: [^,;]*)', t, re.M)
        if p and f'{e}-' in f and os.path.basename(f) != i + '.txt': out.append(f"{p[1][:80]}{' (' + w[1][:60] + ')' if w else ''}")
    return '. Other pictures of this event, drawn already: ' + ' / '.join(out) if out else ''
word = lambda t: re.sub(r'\{([^}]{2,})\}', lambda m: 'that land' if m[1] == 'land' else m[1], t)  # a blank the game fills in is a plain word for the picture
def rows(ids):
    out = []
    for i in ids:
        e = E[i.rsplit('-', 1)[0]]; n = int(i.rsplit('-', 1)[1]); k = next(k for k, c in enumerate(e['cards'], 1) if (c.get('v') or k) == n) - 1; c = e['cards'][k]; r = {**A.row(e, k), 'id': i}; r['v'] = c.get('v') if e['id'][0] == 'e' or '{A} a ' in (c.get('who') or '') else 0
        if r['v'] in G.CAST: r['who'] += '; ' + G.CAST[r['v']]
        elif '{A}' not in r['who']: r['who'] = 'men and women'
        r['title'], r['text'] = (x.replace('{nickname}', '{A}') for x in (r['title'], r['text'])); r['why'] += drawn(i); r['why'] += SEXY if e['id'] in ('e8202', 'e8203') else ''; r['title'], r['text'] = word(r['title']), word(r['text']); out.append(r)
    return out
SEXY = ". THE DESIGNER on this event: 'it should be themed about sexiness', 'the classic pervert thing'. The mercs are the picture: two in front, grown, very attractive adults of popular peoples with hot bodies, seen from head to knee at least, in exactly the little that the story names, opaque and covering what must be covered (bare chests and wet skin for men; short thin nightdresses, a laced bodice and short drawers, skirts tied up high for women); behind them the admirers, adults all, staring, blushing, fanning themselves. Playful, sunny, safe for work. Simple poses: every person has their own two arms free of the others'"
G.rows = rows
G.NOTE += '''Where a story is about "one of our people" or "a person of our company", nobody is called a merc or a thrall in the picture's words, and nobody wears a collar, cuffs or a chain.
"Other pictures of this event, drawn already": make yours look like another day, with other peoples, another place or corner, another hour and view.
Weather and wonders that a story names (the Blood Moon: a huge blood-red moon at night; the Dread Fog: a thick, dark fog) belong in "hour". A story about a whole land, a faction or an enemy may show them and not us.
Crying has to make sense: tears and wet eyes only where the story itself has them (a real loss, pain, onions); joy, pride and a goodbye show in another way: a grin, a firm hug, a raised chin, wide eyes.
Southerners are brown, tanned or olive people of a desert, tribal, Indian-style or Mediterranean look; westerners are fair Europeans.
'''
SOUTH = ['a tanned southern {g} of a desert people', 'a brown-skinned southern {g} of a tribal people', 'a brown-skinned, Indian-looking southern {g}', 'an olive-skinned Mediterranean {g}']
class Seen(dict):  # a southerner's heritage in quarters, by the picture
    at = ''
    n = 0
    def __getitem__(s, k):
        if k == 'southerner': s.n += 1; return SOUTH[(int(hashlib.md5(s.at.encode()).hexdigest(), 16) + s.n) % 4]
        return dict.__getitem__(s, k)
A.AP.SEEN = Seen({**A.AP.SEEN, 'westerner': 'a fair-skinned, brown-haired European {g}'}); A.MANY = {**A.MANY, 'westerner': 'fair-skinned European human', 'southerner': 'brown-skinned southern human'}
def deal():
    L = lost(); old = json.load(open(D + 'recovery/gate.json')); L = [i for i in L if i not in {t['id'] for t in old}]; G_ = {}; [G_.setdefault(i.rsplit('-', 1)[0], []).append(i) for i in L]; kinds = lambda e: (E[e]['id'][0], str(E[e].get('cat'))); S = [[]]
    for e in sorted(G_, key=lambda e: hashlib.md5(e.encode()).hexdigest()):  # mixed on purpose: a writer who sees many kinds of story varies more
        if len(S[-1]) + len(G_[e]) > 46: S.append([])
        S[-1] += G_[e]
    for n, x in enumerate(S, 1): os.makedirs(f'{D}r{n:02}', exist_ok=True); json.dump(x, open(f'{D}r{n:02}/ids.json', 'w'))
    print(len(L), 'stories', len(G_), 'events', len(S), 'sets')
def one(n):
    ids = json.load(open(f'{D}{n}/ids.json')); A.AP.SEEN.at = n
    if not os.path.exists(f'{D}{n}/read.json'): G.plan(n, *ids)
    G.prompts(n, PT, WORDS)
def run(k, only=''):
    from concurrent.futures import ThreadPoolExecutor
    L = only.split(',') if only else [os.path.basename(os.path.dirname(f)) for f in sorted(glob.glob(D + 'r[0-9]*/ids.json')) if not os.path.exists(os.path.dirname(f) + '/gate.json')]; os.makedirs('raw/rest', exist_ok=True)
    def go(n):
        if os.path.exists('raw/rest/STOP'): return
        with open(f'raw/rest/{n}.log', 'a') as o: c = subprocess.run([sys.executable, '-u', 'rest_art.py', 'one', n], stdout=o, stderr=o).returncode
        print(n, 'ok' if not c else f'FAILED {c}', flush=True)
    with ThreadPoolExecutor(int(k)) as ex: list(ex.map(go, L))
def count():
    S = sorted(glob.glob(D + 'r[0-9]*/ids.json')); d = [s for s in S if os.path.exists(os.path.dirname(s) + '/gate.json')]; print(len(d), 'of', len(S), 'sets,', sum(len(json.load(open(s))) for s in d), 'of', sum(len(json.load(open(s))) for s in S), 'stories have prompts')
if __name__ == '__main__': globals()[sys.argv[1]](*sys.argv[2:])
