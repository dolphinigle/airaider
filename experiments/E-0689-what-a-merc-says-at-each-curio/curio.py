"""What a merc or thrall says at each curio (FT-140; points 2783, 2851, 2875): two lines a curio and voice, not split by gender: before (the chance is even or better) and when it worked. Opus writes, Sonnet reads each call at once, what fails is written again. Resumes.
python3 curio.py run TAG [--lanes 40] [--readers 12] [--from 0] [--to 1080] [--voices "a;b"]    the curios of the first set of pictures come first (1,080), then the rest
python3 curio.py prompt VOICE | count | look TAG [N]"""
import sys, os, json, glob, random, collections, re, time, threading, pathlib
H = pathlib.Path(__file__).resolve().parent; E = next(H.parent.glob('E-0684-*')); C = next(H.parent.glob('E-0676-*')); sys.path.insert(0, str(E))
import write as W, lines as L, rules as Q
A, opt, slug = sys.argv, W.opt, W.slug; BLOCK = 40; THINK = opt('--effort', 'medium')
def curios():
    F = json.loads((C / 'first.json').read_text()); one, two = [], []
    for f in sorted(glob.glob(str(C / 'final/*.json'))):
        d = json.loads(open(f).read())
        if 'curios' not in d: continue
        p = next((o for o in F.values() if o['location'] == d['location']), {}); first = {p.get('loot'), p.get('prize'), p.get('barrier')}
        for c in d['curios']: (one if c['name'] in first else two).append(dict(c, id=f"{os.path.basename(f)[:-5]} | {c['name']}"))
    g = random.Random(140); g.shuffle(one); g.shuffle(two); return one + two
CU = curios(); BY = {c['id']: c for c in CU}
talk = lambda c: c['kind'] == 'person'
GET = {'gold': 'gold', 'recruit': 'they want to join the company', 'valuable item': 'something valuable to sell', 'loot box': 'a closed box to open at home', 'captive': 'a prisoner who is taken along', 'material': 'raw materials for the fort', 'goods': 'goods for the fort', 'heals the squad': 'everybody has a rest and feels better', 'next fight easier': 'the next fight will be easier', 'danger: everyone is hurt': 'nobody gets hurt', 'danger: next fight harder': 'the enemies ahead are not warned or helped', 'danger: one injury': 'nobody gets hurt', 'danger: the quest ends': 'the way is open'}
def about(c, i): return f"{i}. {'[A PERSON: spoken to] ' if talk(c) else ''}{c['concept']} WAYS TO DEAL WITH IT (one of them, not known which): " + '; or '.join(f"{s[1]} ({s[0]})" for s in c['skills']) + f". WHEN IT WORKED: {c['after']} What it brings: {', '.join(GET[h] for h in c['holds'])}."
TASK = """WHERE THEY ARE. Out on a job. On the way the squad comes to something in the road: a thing, an animal or a person. The speaker is the one who steps up and deals with it, while the others watch. The player sees it on the screen, just as it is described.

THE MOMENTS. For each number write two lines, first B, then S:
B: the speaker steps up to it, nothing is done yet, and the chances are good.
S: a moment later: it worked, and what is told after "WHEN IT WORKED" is there to see.

THE LINES ARE ABOUT THIS VERY THING. Whoever hears one knows which of the things below it belongs to, because it speaks of what is there: the pot, the drum, the frozen paw. It is what this kind of person, and no other, would say on seeing just that.
[A PERSON: spoken to] means both lines are SAID TO THAT PERSON, face to face, as "you", like the merchant in the pot who hears "Out you come, sir, before the carrots are done.": a question, an offer, a threat, comfort, a word of thanks. Never about them to the squad. All the others are free: said to the thing or the animal, to the squad, to the leader or to nobody.
Which way it is dealt with is not known, so no line says how; nor does B say what will come of it. What the one in the road looks like is known, so there "he" and "she" are fine.
THE SPEAKER MAY BE A MAN OR A WOMAN: the same lines are said by both, so no line shows which.
The B and the S of one number are two thoughts.

"""
END = "\n\nAnswer with the number after a #, then the B line and the S line, one to a row, without the letters, and nothing else.\n\nIN EVERY LINE: it is the {n} who speaks, with the {n}'s way of talking and the {n}'s own view of what is in the road; if any good-humoured person could say it, it is not yet theirs. They mean what they say: most lines are a plain feeling, wish, question, offer, order or worry, and none is built as a set-up and a punchline. The player understands the line with nothing before it."
def bad(t, k, v):
    c = BY[k.rsplit('/', 1)[0]]; x = Q.PRON.sub('it', t); T = Q.TITLES
    if talk(c): x = re.sub(T, 'friend', x, flags=re.I); x = re.sub(r"(?<=[ ,])(sir|madam|captain|lad|lass|girl|boy)(?=[.!?,])", 'friend', x, flags=re.I)
    if L.thrall(v) and not re.search(r'\bmy (chains?|collar|cuffs|irons|shackles)\b', x, re.I): x = Q.GEAR.sub('rope', x)
    for s in ('man', 'woman'):
        w = Q.bad(x, f'curio/{s}/Stepping up to a curio | Whatever it is: a chest, a person, an animal', v)
        if w: return w
MARK = '(line'
READER = """You read the spoken lines of a fantasy game before it is sold, as a careful player and editor would. Out on a job, a squad meets things, animals and people in the road. One of the squad steps up and deals with it, and says a line, shown in a speech bubble over their head: B as they step up (nothing done yet, good chances), S a moment later when it has worked. You get the kind of person who speaks, then every thing with what is there to see, and its lines. The same lines are used for men and women of this kind.

First, on one line: {"talks": "how this kind of person talks", "never": "what they would never sound like"}. Then hold every line against that.

Fail a line only for a real fault:
- voice: it is another kind of person's way of talking, or it goes against who they are
- to: the thing is marked [A PERSON: spoken to], and the line is plainly not said to that person (it speaks of them as "he", "she" or "they" to somebody else)
- moment: it does not fit this thing, or not this moment (a B that says it is done, an S before it is)
- fact: the player can see that it is wrong, or it says which way it was dealt with though that is not known
- sense: a player would stop and ask what it means, or no real person would say it
- crafted: written to be quoted: a proverb, a clever turn, a joke this person would not make
- gender: it shows that the speaker is a man or a woman
- twin: B and S are the same thought in other words (fail S)
- thrall: a thrall asks for freedom or pay, or forgets that they are one
- english: a mistake that is not this person's own way of talking
Plain lines, odd worries, vanity, sulking, dry humour and strange habits that come from who is speaking are wanted. Most lines are fine.

Answer with JSON lines only: first the one with "talks", then one for each FAILED line: {"n": number, "l": "B" or "S", "fault": "...", "why": "up to 12 words"}. If none failed, {"n": 0}."""
class Run:
    def __init__(s, tag):
        s.d = H / 'raw' / tag; (s.d / 'v').mkdir(parents=True, exist_ok=True); s.lock = threading.Lock(); s.near = Q.Near(); s.jokes = Q.Jokes(); s.rows = collections.defaultdict(list); s.w = threading.Semaphore(int(opt('--lanes', 40))); s.r = threading.Semaphore(int(opt('--readers', 12))); s.t0 = time.time()
        for v in L.SPEAK:
            p = s.d / 'v' / f'{slug(v)}.jsonl'; keep = {}
            if p.exists():
                for r in map(json.loads, p.read_text().splitlines()): keep.pop((r['k'], r['t']), 0) if r.get('out') else keep.__setitem__((r['k'], r['t']), r)
                for r in keep.values(): s.keep(v, r['k'], r['t'], True)
    def own(s, k):
        b = L.base(s.key(k))
        if b not in s.jokes.own: c = BY[k.rsplit('/', 1)[0]]; s.jokes.own[b] = {Q.st(w) for w in Q.W(' '.join([c['name'], c['concept'], c['after']]))}
        return s.key(k)
    key = staticmethod(lambda k: f"curio/any/{k.replace('/', ' = ')}")
    def keep(s, v, k, t, force=False):
        kk = s.own(k)
        if x := s.near.add(t, kk, v, force): return f'too like: {x[0]}: {x[2]}'
        if not force and (x := s.jokes.full(t, kk, v)): return f'everybody says it here: {x[0]} + {x[1]}'
        s.jokes.add(t, kk, v); s.rows[v].append(dict(k=k, t=t))
    def log(s, f, r):
        with s.lock, open(s.d / f, 'a') as h: h.write(json.dumps(r, ensure_ascii=False) + '\n')
    def write(s, v, ks):
        ids = list(dict.fromkeys(k.rsplit('/', 1)[0] for k in ks)); need = set(ks); random.Random(f'{v}{ids[0]}').shuffle(ids); n = L.called(v)
        u = W.voice(v, True) + '\n\n' + TASK + '\n'.join(about(BY[i], j) for j, i in enumerate(ids, 1)) + W.worn(s.rows[v], v) + END.replace('{n}', n)
        with s.w:
            if W.late(): return []
            o, tok, sec, usd = W.ask(SYSTEM, u, 'opus', THINK, True)
        cur, at, new, drop = None, 0, [], collections.Counter()
        for l in o.splitlines():
            l = l.strip()
            if not l: continue
            if m := re.match(r'#+\s*(\d+)', l): cur = ids[int(m[1]) - 1] if 0 < int(m[1]) <= len(ids) else None; at = 0; continue
            if not cur or at > 1: continue
            k = f"{cur}/{'BS'[at]}"; at += 1; t = re.sub(r'^(?:[-•*]\s+|[BS]:\s*)', '', l).replace('’', "'").replace('‘', "'").replace('…', '...').strip('"“”').strip(); t = re.sub(r'\s*[—–]\s*', ', ', t)
            if k not in need: continue
            why = bad(t, k, v) or s.keep(v, k, t)
            if why: drop[why.split(':')[0]] += 1; s.log('dropped.jsonl', dict(v=v, k=k, t=t, why=why)); continue
            new.append((k, t)); s.log(f'v/{slug(v)}.jsonl', dict(k=k, t=t))
        s.log('calls.jsonl', dict(v=v, asked=len(ks), kept=len(new), tok=tok, usd=usd, sec=round(sec), at=round(time.time()), drop=drop)); print(time.strftime('%H:%M:%S'), v, f'{len(new)} of {len(ks)}, {tok} tokens, {sec:.0f} s', dict(drop), flush=True); return new
    def read(s, v, new):
        if not new or W.late(): return
        by = collections.defaultdict(dict); [by[k.rsplit('/', 1)[0]].__setitem__(k[-1], t) for k, t in new]; ids = list(by)
        u = W.voice(v, False).replace('This is the bar for voice and length; the lines and their ideas are taken, so find others:', '') + '\n\n' + '\n'.join(about(BY[i], j) + ''.join(f'\n   {l}: {t}' for l, t in sorted(by[i].items())) for j, i in enumerate(ids, 1))
        with s.r: o, tok, sec, usd = W.ask(READER, u, 'sonnet', 'low', True)
        n = 0
        for l in o.splitlines():
            try: j = json.loads(l.strip().rstrip(',')); i = ids[int(j['n']) - 1] if j.get('fault') else None; t = i and by[i].get(j['l'])
            except Exception: continue
            if not t: continue
            k = f"{i}/{j['l']}"; n += 1; s.log(f'v/{slug(v)}.jsonl', dict(k=k, t=t, out=1)); s.log('dropped.jsonl', dict(v=v, k=k, t=t, why=f"reader, {j['fault']}: {j.get('why')}")); s.rows[v] = [r for r in s.rows[v] if (r['k'], r['t']) != (k, t)]
        s.log('reads.jsonl', dict(v=v, read=len(new), failed=n, usd=usd, tok=tok, sec=round(sec), at=round(time.time())))
    def voice(s, v, ids):
        for i in range(0, len(ids), BLOCK):
            have = {r['k'] for r in s.rows[v]}; ks = [f'{x}/{l}' for x in ids[i:i + BLOCK] for l in 'BS' if f'{x}/{l}' not in have]
            if len(ks) > BLOCK * .5: s.read(v, s.write(v, ks))
            if W.late(): return
        for _ in range(3):
            have = {r['k'] for r in s.rows[v]}; ks = [f'{x}/{l}' for x in ids for l in 'BS' if f'{x}/{l}' not in have]
            for i in range(0, len(ks), 60): s.read(v, s.write(v, ks[i:i + 60]))
SYSTEM = W.SYSTEM.split('\n\nWrite each moment as its number')[0].replace(' What the moment calls "not known" stays open: "it", "this", "that one".', '').replace('- {n} stands for', '- (Not here:) {n} stands for'); SYSTEM = '\n'.join(l for l in SYSTEM.split('\n') if not l.startswith('- (Not here:)'))
if __name__ == '__main__':
    ids = [c['id'] for c in CU][int(opt('--from', 0)):int(opt('--to', 1080))]; V = [x for x in opt('--voices', '').split(';') if x] or L.SPEAK
    if A[1] == 'count': print(len(CU), collections.Counter(c['kind'] for c in CU[:1080]), len(L.SPEAK), 'voices', len(set(BY)))
    if A[1] == 'prompt': print(SYSTEM, '\n=====\n', W.voice(A[2], True) + '\n\n' + TASK + '\n'.join(about(c, j) for j, c in enumerate(CU[:6], 1)) + END.replace('{n}', L.called(A[2])))
    if A[1] == 'look':
        r = Run(A[2]); x = [(v, q) for v, rs in r.rows.items() for q in rs]
        for v, q in random.sample(x, min(len(x), int(A[3]) if len(A) > 3 else 20)): c = BY[q['k'][:-2]]; print(f"[{v}] {c['kind']} {q['k'][-1]} | {c['concept']}\n     -> {q['t']}")
    if A[1] == 'run':
        r = Run(A[2]); T = [threading.Thread(target=r.voice, args=(v, ids), daemon=True) for v in V]; [t.start() for t in T]; [t.join() for t in T]; print('done', sum(map(len, r.rows.values())), 'lines', round(time.time() - r.t0), 's')
