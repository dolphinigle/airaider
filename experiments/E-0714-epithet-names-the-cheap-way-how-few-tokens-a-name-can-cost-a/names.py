#!/usr/bin/env python3
"""E-0714: every offline epithet name, one call a person (archetype or disposition, one gender), thinking off, no AI reader.
python3 names.py show "himbo|m"                       the call in full
python3 names.py run TAG --model sonnet [--people "himbo|m;hothead|w"] [--lanes 4]   -> raw/TAG/<person>.json + calls.jsonl (a person written is skipped)
python3 names.py stats TAG                            counts, repeats, cost
python3 names.py read TAG [n] [seed]                  n rows a person by chance
"""
import sys, re, json, os, subprocess, tempfile, time, random, collections, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H = Path(__file__).resolve().parent; ROOT = H.parent.parent; RAW = H / 'raw'; A = sys.argv
opt = lambda k, d=None: A[A.index(k) + 1] if k in A else d
WORK = 'Nature,Athletics,Cooking,Crafting,Tailoring,Mining,Artistry,Negotiation,Leadership,Intimidation,Lore,Smithing,Roguery,Animal Handling,Doctor,Alchemy,Survival'.split(',')
MELEE = ['two-handed heavy weapon', 'two-handed graceful blade', 'polearm', 'weapon and shield', 'two weapons at once', 'single weapon', 'bare hands', 'claws and teeth', 'turning into a beast', 'odd melee weapons']
STYLE = MELEE + ['bow', 'crossbow', 'throwing', 'firearm', 'odd things that shoot', 'fire magic', 'frost magic', 'lightning magic', 'dark magic', 'elemental magic', 'blood magic', 'odd magic', 'fae spirit', 'holy spirit', 'nature spirit', 'faith', 'dragon spirit', 'animal companion', 'odd spirits']
ALL = WORK + STYLE; assert len(ALL) == 46
# key, the deed as the writer is told it, which skills (a all, w work only, m melee only), who (b both, m mercs, t thralls)
DEEDS = [
 ('army', 'struck down every enemy in a great boss fight alone, the boss too', 'a', 'b'), ('hair', 'beat a great boss while one scratch from falling', 'a', 'b'),
 ('thunder', 'felled a great boss with one enormous blow', 'a', 'b'), ('pan', 'is no fighter at all, yet felled a great boss', 'w', 'b'),
 ('last', 'was already knocked out when their poison finished the boss', 'a', 'b'), ('arm', 'felled a great boss with a ruined arm', 'm', 'b'),
 ('first', 'won the hardest kind of quest in their very first week here', 'a', 'b'), ('stayed', 'a thrall who could have run when both guards fell, and stayed and won the fight', 'a', 't'),
 ('brains', 'is no fighter, and solved every problem of a terrible quest alone', 'w', 'b'), ('odds', 'did something that had one chance in a hundred', 'a', 'b'),
 ('lucky', 'found a priceless treasure by pure luck', 'a', 'b'), ('butter', 'failed three important tasks in a row on one quest', 'a', 'b'),
 ('rental', 'was lent out to other people for work fifty times', 'a', 'm'), ('nogood', 'has no talent for this skill and got very good at it anyway', 'a', 'b'),
 ('late', 'nobody expected much of them, and they became one of the best', 'a', 'b'), ('master', 'became a true master of this skill', 'a', 'b'),
 ('genius', 'became a master of two skills, this one first', 'a', 'b'),
 ('core', 'the name that sums up who this person is, now that everybody here knows them by heart. Never about age, time or long service', 'a', 'b')]
IDX = {'a': range(46), 'w': range(17), 'm': range(17, 27)}
def entries():
    t = (ROOT / 'docs/design/archetypes.md').read_text(); out = {}; parts = re.split(r'^### ', t, flags=re.M)[1:]; n = 0
    for p in parts:
        head, body = p.split('\n', 1)
        who = re.search(r'\*\*Who:\*\* (.*)', body); talk = re.search(r'\*\*Talks:\*\* (.*)', body)
        if not who: continue
        n += 1; name = re.sub(r'\s*\(.*', '', head).strip()
        out[name] = dict(who=who[1], talk=talk[1] if talk else '', only='m' if re.search(r'\((man)\b', head) or ', man only' in head else 'w' if 'woman only' in head else '', head=head)
    names = list(out)
    for i, k in enumerate(names): out[k]['thrall'] = i >= len(names) - 31  # the dispositions stand last
    return out
ENT = entries()
PEOPLE = [f'{k}|{g}' for k, e in ENT.items() for g in 'mw' if e['only'] in ('', g)]
SYS = '''You write nicknames for a finished fantasy game, for the time when its AI is off. The game is about a company of mercenaries in a fort, and their thralls. When a person does something rare, the company gives them a nickname, said between the names: Tilda "Two Pots" Marrick.

You are given one person, the skills such a person may have, and the deeds. For every deed and every skill, write two nicknames.

A good nickname:
- is one to three plain words in Title Case, at most 22 letters, the way soldiers really nickname each other: blunt, earthy, warm or teasing
- fits this kind of person first of all: read the names alone and you would guess who it is
- takes its picture from the deed or from the skill, whichever gives the better name; it need not hold both
- is understood at once, and is something people would really shout across a yard
- suits the gender given, and a medieval fantasy world: only things such people could own or have seen
- is fit for every player: teasing is fine, nothing sexual and no swear words
The two for one skill are different ideas. Over the whole answer use many different words: people, tools, food, animals, weather, sounds, places, habits, insults meant kindly. Never lean on one word: a title or word that suits this person (Lady, Big, Boss) may come at most ten times in the whole answer.

{SHAPE}
Write the answer straight away. Do not plan, draft or check anything first.'''
NUM = '--bare' not in A  # --bare: no numbers, an eighth fewer tokens, but one person in five lost a line (t2-opus)
SYS = SYS.replace('{SHAPE}', '''Answer in this shape and with nothing else: a line "#" and the deed's word, then one line for each of its skills, in the order given, none left out: ''' + ('''starting with the skill's number: 3 First Name|Second Name''' if NUM else '''First Name|Second Name'''))
def deeds(p): th = ENT[p.split('|')[0]]['thrall']; return [d for d in DEEDS if d[3] == 'b' or d[3] == ('t' if th else 'm')]
def user(p):
    k, g = p.split('|'); e = ENT[k]; w = {'m': 'man', 'w': 'woman'}[g]
    r = {'a': 'all 46 skills', 'w': 'only skills 1 to 17', 'm': 'only skills 18 to 27'}
    return (f'THE PERSON: a {w}, a {"thrall (a captive who now serves the company)" if e["thrall"] else "mercenary"}, of the kind "{k}".\nWho: {e["who"]}\nTalks: {e["talk"]}\n\n'
      + 'THE SKILLS:\n' + '\n'.join(f'{i + 1} {s}' for i, s in enumerate(ALL)) + '\n\nTHE DEEDS:\n' + '\n'.join(f'#{d[0]} ({r[d[2]]}): {d[1]}' for d in deeds(p)))
def ask(p, model, say=None):
    env = dict(os.environ, MAX_THINKING_TOKENS='0', CLAUDE_CODE_MAX_OUTPUT_TOKENS='32000')
    k = 0
    while k < 5:
        t = time.time()
        q = subprocess.run(['nice', os.path.expanduser('~/.local/bin/claude'), '-p', '--model', model, '--effort', 'low', '--system-prompt', SYS, '--output-format', 'json', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], input=say or user(p), capture_output=True, text=True, timeout=900, env=env, cwd=tempfile.gettempdir())
        try: j = json.loads(q.stdout)
        except Exception: j = {'is_error': 1, 'result': q.stdout[-200:] + q.stderr[-300:]}
        if isinstance(j, list): j = next((x for x in j if x.get('type') == 'result'), {'is_error': 1, 'result': 'no result'})
        if not j.get('is_error'): return j, time.time() - t
        m = str(j.get('result')); lim = re.search(r'limit|overload|quota|429|529', m, re.I); print(time.strftime('%H:%M'), 'WAIT' if lim else 'AGAIN', p, m[:160], flush=True); k += 0 if lim else 1; time.sleep(180 if re.search(r'limit reached|usage limit|hit your|resets', m, re.I) else 25 + 30 * random.random())
    raise RuntimeError(p)
OUT = re.compile(r'\b(bus|train|car|phone|robot|electric|plastic|radio|camera|film|movie|bitch|slut|whore|cunt|fuck\w*|shit\w*|bastard|tits?|boobs?)\b', re.I)
def worn(names, most=40):
    """a word that carries too many of one person's names: the whole person is written again"""
    c = collections.Counter(w for x in names.values() for w in set(x.lower().split()) if len(w) > 3 and w not in ('with', 'that', 'from', 'them', 'this', 'over'))
    return [(w, n) for w, n in c.most_common(3) if n > most]
def fits(x): return x.lower() not in ('none', 'n/a') and not OUT.search(x) and 1 <= len(x.split()) <= 4 and len(x) <= 26 and not re.search(r'\d|\||#', x)
def parse(p, text):
    """without numbers a deed counts only when it has exactly its lines, so no name can slip to another skill"""
    got = {}; bad = []; want = {x[0]: [i + 1 for i in IDX[x[2]]] for x in deeds(p)}; blocks = {}; d = None
    for l in map(str.strip, text.splitlines()):
        if l.startswith('#'): d = (l.lstrip('# ').split() or [''])[0].strip(':'); blocks[d] = []
        elif l and d is not None: blocks[d].append(l)
    for d, w in want.items():
        L = blocks.get(d, [])
        if NUM or (L and all(re.match(r'\d+\s', l) for l in L)): L = {int(m[1]): m[2] for m in (re.match(r'(\d+)[.):]?\s+(.+)$', l) for l in L) if m}
        elif len(L) == len(w): L = dict(zip(w, L))
        else: bad.append(f'{d}: {len(L)} lines of {len(w)}'); continue
        for i in w:
            for n, x in enumerate(L.get(i, '').split('|')[:2]):
                x = x.strip(' "\u201c\u201d')
                if x and fits(x): got[f'{d}/{i}/{n + 1}'] = x
                elif x: bad.append(x)
    return got, bad
slug = lambda p: re.sub(r'[^a-z0-9]+', '-', p.lower()).strip('-') + ('-thrall' if p.split('|')[0] in ('Obsessive', 'Schemer', 'Brainwashed') else '') # both a merc archetype and a thrall disposition have these names
def run(tag, model, people, lanes):
    D = RAW / tag; D.mkdir(parents=True, exist_ok=True); lock = threading.Lock()
    def one(p):
        f = D / f'{slug(p)}.json'
        if f.exists(): return
        time.sleep(random.random() * 20); j, s = ask(p, model); got, bad = parse(p, j['result']); u = j['usage']
        if len(got) < 1200 or worn(got):
            with lock, open(D / 'calls.jsonl', 'a') as h: h.write(json.dumps(dict(p=p, model=model, out=u.get('output_tokens'), usd=j.get('total_cost_usd'), s=round(s), n=0, bad=0, again=1)) + '\n')
            j2, s = ask(p, model); g2, b2 = parse(p, j2['result'])
            if len(g2) - 400 * len(worn(g2)) > len(got) - 400 * len(worn(got)): j, got, bad = j2, g2, b2
            u = j2['usage']
        with lock:
            f.write_text(json.dumps(dict(person=p, names=got, bad=bad), ensure_ascii=False, indent=0)); (D / f'{slug(p)}.txt').write_text(j['result'])
            with open(D / 'calls.jsonl', 'a') as h: h.write(json.dumps(dict(p=p, model=model, out=u.get('output_tokens'), inp=u.get('input_tokens', 0) + u.get('cache_creation_input_tokens', 0) + u.get('cache_read_input_tokens', 0), usd=j.get('total_cost_usd'), s=round(s), n=len(got), bad=len(bad))) + '\n')
        print('WORN' if worn(got) else 'ok', worn(got), p, len(got), 'names', len(bad), 'bad', u.get('output_tokens'), 'tokens', round(s), 's', round(j.get('total_cost_usd', 0), 3), flush=True)
    with ThreadPoolExecutor(lanes) as ex: list(ex.map(one, people))
def missing(p, names): return [(d[0], i + 1) for d in deeds(p) for i in IDX[d[2]] if not (names.get(f'{d[0]}/{i + 1}/1') and names.get(f'{d[0]}/{i + 1}/2'))]
def fill(tag, model, lanes):
    """the gaps the checks left: one small call a person, until none is left (three rounds at most)"""
    D = RAW / tag; lock = threading.Lock()
    def one(f):
        j = json.loads(f.read_text()); p = j['person']; N = j['names']
        for _ in range(3):
            M = missing(p, N)
            if not M: break
            say = user(p) + '\n\nMost are written already. Write only these, in the same shape, two names a line, each name at most four short words:\n' + '\n'.join(f'#{d}\n' + '\n'.join(f'{i} ({ALL[i - 1]})' for e, i in M if e == d) for d in dict.fromkeys(d for d, _ in M))
            r, s = ask(p, model, say); d = None; u = r['usage']; old = {x.lower() for x in N.values()}
            for l in map(str.strip, r['result'].splitlines()):
                if l.startswith('#'): d = (l.lstrip('# ').split() or [''])[0].strip(':'); continue
                m = re.match(r'(\d+)[.):]?\s+(?:\([^)]*\)\s*)?(.+)$', l)
                if not m or (d, int(m[1])) not in M: continue
                new = [x.strip(' "\u201c\u201d') for x in m[2].split('|')]; new = [x for x in new if x and fits(x) and x.lower() not in old]
                for n in '12':
                    if not N.get(f'{d}/{m[1]}/{n}') and new: N[f'{d}/{m[1]}/{n}'] = new.pop(0)
            with lock, open(D / 'calls.jsonl', 'a') as h: h.write(json.dumps(dict(p=p, model=model, out=u.get('output_tokens'), usd=r.get('total_cost_usd'), s=round(s), n=0, bad=0, fill=len(M))) + '\n')
        j['names'] = N; f.write_text(json.dumps(j, ensure_ascii=False, indent=0))
        if missing(p, N): print('STILL', p, missing(p, N), flush=True)
    todo = [f for f in sorted(D.glob('*.json')) if missing((q := json.loads(f.read_text()))['person'], q['names'])]; print(len(todo), 'people with gaps', flush=True)
    with ThreadPoolExecutor(lanes) as ex: list(ex.map(one, todo))
def prog(tag):
    D = RAW / tag; F = list(D.glob('*.json')); C = [json.loads(l) for l in open(D / 'calls.jsonl')]
    print(time.strftime('%H:%M'), len(F), 'of', len(PEOPLE), 'people,', sum(len(json.loads(f.read_text())['names']) for f in F), 'names, $%.0f' % sum(c['usd'] or 0 for c in C), sum('again' in c for c in C), 'written again')
def stats(tag):
    D = RAW / tag; C = [json.loads(l) for l in open(D / 'calls.jsonl')]; n = sum(c['n'] for c in C); usd = sum(c['usd'] for c in C); out = sum(c['out'] for c in C)
    print(f'{tag}: {len(C)} calls, {n} names of {1376 * len(C)}, {out / n:.1f} tokens a name, ${1000 * usd / n:.3f} a thousand, {sum(c["s"] for c in C) / len(C):.0f} s a call; all 521,504: ${521504 * usd / n:.0f}, {379 * sum(c["s"] for c in C) / len(C) / 3600:.1f} hours of calls')
    for f in sorted(D.glob('*.json')):
        j = json.loads(f.read_text()); v = [x.lower() for x in j['names'].values()]; c = collections.Counter(v); w = collections.Counter(z for x in v for z in x.split() if z != 'the')
        print(' ', j['person'], len(v), 'names,', len(c), 'different; most repeated', c.most_common(5), '; words', w.most_common(8))
def read(tag, n=12, seed=1):
    R = random.Random(seed)
    for f in sorted((RAW / tag).glob('*.json')):
        j = json.loads(f.read_text()); print('\n' + j['person']); ks = sorted({k.rsplit('/', 1)[0] for k in j['names']})
        for k in R.sample(ks, min(n, len(ks))): d, i = k.split('/'); print(f'  {d:8} {ALL[int(i) - 1]:26} {j["names"].get(k + "/1")} | {j["names"].get(k + "/2")}')
if __name__ == '__main__':
    if A[1] == 'show': print(SYS, '\n\n=====\n\n', user(A[2]), sep='')
    elif A[1] == 'people': print(len(PEOPLE), sum(ENT[p.split('|')[0]]['thrall'] for p in PEOPLE))
    elif A[1] == 'run': run(A[2], opt('--model', 'sonnet'), opt('--people').split(';') if '--people' in A else PEOPLE, int(opt('--lanes', 4)))
    elif A[1] == 'fill': fill(A[2], opt('--model', 'opus'), int(opt('--lanes', 8)))
    elif A[1] == 'prog': prog(A[2])
    elif A[1] == 'stats': stats(A[2])
    elif A[1] == 'read': read(A[2], *(int(x) for x in A[3:5]))
