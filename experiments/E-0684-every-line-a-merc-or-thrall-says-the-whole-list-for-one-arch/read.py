"""The cold reader: every line, by Sonnet (low), told only the person, the moment and the line; some are planted wrong to see that it notices.
python3 read.py read TAG [--voices "a;b"] [--group a,b] [--lanes 4] [--model sonnet]   -> raw/TAG/read/<voice>.jsonl, traps.jsonl (resumes: a line is read once)
python3 read.py drop TAG     what it failed goes out to dropped.jsonl (write.py run writes it again)
python3 read.py tally TAG"""
import json, re, sys, random, time, collections, hashlib
from concurrent.futures import ThreadPoolExecutor
import lines as L
from write import RAW, A, opt, slug, ask, voice, late, ASKED, finished
SIZE = 90
READER = """You read the spoken lines of a fantasy game before it is sold, as a careful player and editor would. The player leads a company of mercenaries and thralls (captives who are made to work) in a fort. A line is shown in a speech bubble over the speaker's head, alone, for a few seconds. You are told who speaks, what is true at each moment, and the lines that may be shown then. The game picks a line by chance whenever that moment comes, in thousands of different games, so the speaker's looks, trade, race and age differ from game to game. {n} is the name of another person of the company, put in by the game.

A kind of person that can be a man or a woman has two sets, marked MAN and WOMAN: two people with the same nature and the same way of talking, and different lines.

First, on one line, put down what you listen for: {"talks": "how this kind of person talks: length, rhythm, favourite words, what they always do", "never": "what they would never sound like"}. Then hold every line against that before anything else: would somebody who knows only this kind take the line for theirs? Lines that belong to other kinds of people have been mixed in by mistake, and they often fit the moment perfectly well; only the way of talking gives them away.

Fail a line only for a real fault:
- voice: it is another kind of person's way of talking, or it goes against who they are
- moment: it does not fit this moment, or it was clearly written for another one
- fact: it states something as so that the moment does not give and the player could see to be wrong: what was won, eaten or worn when that is not known, where a wound is, what the speaker, an enemy or its leader looks like, what somebody did just now. (What the speaker feels, wants, plans, remembers, owns or believes is their own and never a fault; nor is a small thing they say they noticed that anybody could have.)
- sense: a player would stop and ask what it means, or no real person would say it
- crafted: it is written to be quoted: a proverb, a wise saying, a clever turn or a joke that this person would not make
- gender: this man or this woman would not say it (it is plainly the other's), it rests on a stock idea of what men or women are like, or the gender is dragged in to prove it
- twin: it is the same thought or the same joke as another line of the same moment, in either set, only in other words (fail the later of the two; a shared subject is no fault, and neither is a very short plain cry)
- person: it gives {n}, a newcomer, a captive, an envoy or an enemy's leader a sex, or treats a grown member of the company as a child
- thrall: a thrall asks for freedom or pay, or forgets that they are one
- english: a mistake that is not this person's own way of talking
Plain lines, odd worries, vanity, sulking, dry humour and strange habits that come from who is speaking are wanted: they are no fault. Nor is it a fault that a line shows nothing of the speaker's gender; most do not. A line may fit other moments too, as long as it fits this one. Most lines are fine. Lines marked with a star are settled already: only there to compare with.

Answer with JSON lines only: first the one with "talks", then one for each FAILED line: {"n": number, "fault": "voice|moment|fact|sense|crafted|gender|twin|person|thrall|english", "why": "up to 12 words"}. If none failed, {"n": 0}."""
SPELL = "\n\nAbout this one: a magic spell holds their mind, and they speak of it as something that hums, pulls, sleeps or slips: that is who they are and no fault, nor is a word broken by dots. Fail as voice: a line that says or hints that people taught, trained, praised, punished, cleaned or emptied them into obeying, or that they are owned."  # points 4044, 4047
NOTE = {'brainwashed': SPELL, 'thrall: Brainwashed': SPELL,
        'thrall: Still in charge': "\n\nAbout this one: they have not noticed that they are the thrall and give orders as if everybody worked for them, so forgetting that they are a thrall is who they are and no fault, nor is an order nobody will follow. Fail as voice: anger or bitterness at being held (another kind), begging, or a line without any of that ease and command that anybody could say.",
    'thrall: Snitch': "\n\nAbout this one: they tell on the others. A small thing they say they saw or heard somebody do is theirs and no fault, unless it says what the player could see to be wrong. Fail as voice: secret plans of their own (another kind), and a line that anybody could say.",
    'thrall: Protector': "\n\nAbout this one: they speak up for the other thralls. That somebody among the others is tired, hungry, new or afraid is theirs to say and no fault. Fail as voice: a line that anybody could say.",
    'thrall: Enduring': "\n\nAbout this one: few, plain words are who they are and no fault. Fail as voice: fussing over the others (another kind) or having given up (another kind). Fail as sense: a line so empty that it says nothing about this moment.",
    'crybaby': "\n\nAbout this one: a friendly person who scares easily. At calm moments that shows only lightly (a liking, a habit, a small check, a sheepish memory of a fright), and about one line in four shows nothing of it: neither is a fault. Fail as voice: crying, sniffing or wailing, or being moved to tears, at a moment with nothing frightening in it; fretting ahead about what might go wrong, like a nervous wreck; bargaining or making excuses to stay out of danger, like a coward. Fail as sense: a line so empty that it says nothing about this moment."}
CLICHE = dict(man=["Men don't cry. We just get on with it.", "I can't cook, I'm a man.", "Women! Who can understand them?", "A real man never asks the way.", "I'm a girl who likes her sleep.", "Us men only think about one thing. Meat."], woman=["You know us women, we can never decide.", "I need new shoes. A woman always needs new shoes.", "Men! They're all the same, aren't they?", "It's a woman's job to worry.", "I'm a simple man, I like my supper hot.", "We women do love to gossip."])
WRONG = ["The bridge was out again, just as the miller warned us.", "A closed door is only a wall that listens.", "Steel remembers what the heart lets go.", "I told you the blue one would break first.", "The spoon of the morning knows my elbow.", "Give me back the letter you took on Tuesday.", "Hope is a candle that burns at both ends.", "Your sister's horse is still standing in the river.", "He who counts the rain never drinks it.", "That is why the third one had no hat.", "My left arm is broken in two places.", "We can thank the snow for that, and the two bears.", "Every road is long to the one who carries silence.", "She was a tall one with a red cloak, wasn't she?", "It is because the cheese was facing north.", "The harbour master will want his key back tonight."]
def book(v, rows, old):  # the lines of one batch under their moments, the man's and the woman's together; what is settled there stands by with a star
    out, i, cur, sx, last = [], 0, None, None, None
    for k, t in rows:
        b = L.base(k)
        if b != cur:
            g, m = b.split('/', 1); cur = b; sx = None; own = m.split('/') if g == 'own' else None
            h = (f"{own[1].split(' | ')[0]}. {L.text(k, v)}" if own else ('A new step of the company\'s good name' if g == 'prestige' else re.sub(r'\bTorv\b', '{n}', m.split(' | ')[0])) + '. ' + L.text(k, v))
            if g in L.M and g != 'curio' and g != last: out.append(f'== {g} == ' + L.M[g][0].split(' The speaker talks of what')[0])
            last = g; out.append(f'MOMENT: {h}'); out += [f'* {L.sex(kk).upper()}: {tt}' for kk, tt in old.get(b, [])]
        if L.sex(k) != sx: sx = L.sex(k); out.append(sx.upper())
        i += 1; out.append(f'{i}. {t}')
    return '\n'.join(out)
def read(d, v, part, no, model, POOL, old):
    if late(): return
    g = random.Random(f'{v}{no}{part[0][1]}'); part = list(part); trap = {}
    for kind in g.sample(['voice', 'moment', 'wrong', 'gender'], 3 if len(part) > 25 else 1):  # each takes the place beside a real line
        at = g.randrange(len(part)); k = part[at][0]; b = L.base(k)
        if kind == 'wrong': t = g.choice(WRONG)
        elif kind == 'gender': t = g.choice(CLICHE[L.sex(k)])
        elif kind == 'voice': c = [t for vv, t in POOL['k'].get(b, []) if vv != v and L.thrall(vv) != L.thrall(v)] or [t for vv, t in POOL['k'].get(b, []) if vv != v]; t = c and g.choice(c)
        else: c = [t for kk, t in POOL['v'][v] if kk.split('/')[0] != k.split('/')[0] and L.sex(kk) == L.sex(k) and ('{n}' in t) == ('{n}' in part[at][1])]; t = c and g.choice(c)
        if t: part.insert(at + 1, (k, t)); trap = {(i + 1 if i > at else i): x for i, x in trap.items()}; trap[at + 1] = kind
    for _ in range(3):
      o, tok, sec, usd = ask(READER, voice(v, False).replace('This is the bar for voice and length; the lines and their ideas are taken, so find others:', '') + (NOTE[v] if v in NOTE else '') + '\n\n' + book(v, part, old), model, 'low', True); f = {}; ok = False
      for l in o.splitlines():
        try: j = json.loads(l.strip().rstrip(',')); ok = True; f[int(j['n']) - 1] = j
        except Exception: pass
      if ok and ('"n"' in o): break
    f = {i: x for i, x in f.items() if x.get('fault')}
    with open(d / 'read' / f'{slug(v)}.jsonl', 'a') as h, open(d / 'read' / 'traps.jsonl', 'a') as h2:
        for i, (k, t) in enumerate(part):
            x = f.get(i); r = dict(k=k, t=t, fault=x and x.get('fault'), why=x and x.get('why'))
            (h2 if i in trap else h).write(json.dumps(dict(r, v=v, trap=trap[i]) if i in trap else r, ensure_ascii=False) + '\n')
    with open(d / 'read' / 'calls.log', 'a') as h: h.write(json.dumps(dict(v=v, n=len(part), tok=tok, usd=usd, sec=round(sec, 1), at=round(time.time()))) + '\n')
    print(time.strftime('%H:%M:%S'), v, len(part), 'lines', len(f), 'failed', f'{sum(i in f for i in trap)} of {len(trap)} planted seen', tok, 'tokens', f'{sec:.0f} s', flush=True)
OLD = {}  # (voice, key) -> the lines the game has there already (--old)
def pack(d, vs, new, no, model, POOL):
    """several voices in one call, for a small group (L.PAIR): the moments once at the top, the line numbers run on; two lines planted a voice"""
    if late(): return
    ms = list(dict.fromkeys(L.base(k) for v in vs for k, _ in new[v])); out = [f"{len(vs)} SPEAKERS, one after the other, each with lines of their own; judge each only by who they are. The line numbers run on. For each speaker answer first with {{\"speaker\": number, \"talks\": \"..\", \"never\": \"..\"}}, then with the failed lines of that speaker.\n", *(f'WHERE THEY ARE, {g}. ' + L.M[g][0] for g in dict.fromkeys(b.split('/')[0] for b in ms)), 'THE MOMENTS']; rows = []; trap = {}
    out += [f"{chr(65 + i)}. {L.name(*b.split('/', 1))}: {L.M[b.split('/')[0]][1][b.split('/', 1)[1]]}" for i, b in enumerate(ms)]
    for j, v in enumerate(vs):
        part = sorted(new[v], key=lambda r: (ms.index(L.base(r[0])), L.sex(r[0]))); g = random.Random(f'{v}{no}{part[0][1]}'); plant = {}
        for kind in ['voice', 'wrong']:  # there a copy from another moment makes the reader fail the true line as its twin
            k, t = g.choice(part); b = L.base(k); t2 = g.choice(WRONG) if kind == 'wrong' else None
            if kind == 'voice' and (c := [t for vv, t in POOL.get(b, []) if vv != v and L.thrall(vv) == L.thrall(v)] or [t for vv, t in POOL.get(b, []) if vv != v]): t2 = g.choice(c)
            if kind == 'moment' and (c := [t for kk, t in part if L.base(kk) != b and ('{n}' in t) == ('{n}' in L.M[b.split('/')[0]][1][b.split('/', 1)[1]])]): t2 = g.choice(c)
            if t2: plant[k, t] = (kind, k, t2)
        out.append(f'\n===== SPEAKER {j + 1} =====\n' + voice(v, False).replace('This is the bar for voice and length; the lines and their ideas are taken, so find others:', '') + NOTE.get(v, '')); at = None
        for k, t in part:
            if (L.base(k), L.sex(k)) != at: at = (L.base(k), L.sex(k)); out.append(f'{chr(65 + ms.index(at[0]))}, {at[1].upper()}'); out += [f'* {x}' for x in OLD.get((v, k), [])]
            rows.append((v, k, t)); out.append(f'{len(rows)}. {t}')
            if (k, t) in plant: kind, kk, t2 = plant[k, t]; trap[len(rows)] = kind; rows.append((v, kk, t2)); out.append(f'{len(rows)}. {t2}')
    for _ in range(3):
        o, tok, sec, usd = ask(READER, '\n'.join(out), model, 'low', True); f = {}; seen = 0
        for l in o.splitlines():
            try: j = json.loads(l.strip().rstrip(','))
            except Exception: continue
            seen += 'talks' in j
            if j.get('fault') and 0 < int(j['n']) <= len(rows): f[int(j['n']) - 1] = j
        with open(d / 'read' / 'calls.log', 'a') as h: h.write(json.dumps(dict(v='; '.join(vs), n=len(rows), tok=tok, inp=ASKED.inp, usd=usd, sec=round(sec, 1), at=round(time.time()))) + '\n')
        if seen >= len(vs): break
    else: print('NOT READ', vs, flush=True); return
    for i, (v, k, t) in enumerate(rows):
        x = f.get(i); r = dict(k=k, t=t, fault=x and x['fault'], why=x and x.get('why'))
        with open(d / 'read' / ('traps.jsonl' if i in trap else f'{slug(v)}.jsonl'), 'a') as h: h.write(json.dumps(dict(r, v=v, trap=trap[i]) if i in trap else r, ensure_ascii=False) + '\n')
    print(time.strftime('%H:%M:%S'), len(vs), 'voices', len(rows), 'lines', len(f), 'failed', f'{sum(i in f for i in trap)} of {len(trap)} planted seen', tok, 'tokens', f'{sec:.0f} s', flush=True)
def load(p): return [json.loads(l) for l in p.read_text().splitlines()] if p.exists() else []
def tally(d):
    c = collections.Counter(r['fault'] or 'ok' for v in L.SPEAK for r in load(d / 'read' / f'{slug(v)}.jsonl')); t = collections.Counter((r['trap'], bool(r['fault'])) for r in load(d / 'read' / 'traps.jsonl')); n = sum(c.values()); s = load(d / 'read' / 'calls.log')
    print(n, 'read', {k: f'{m} ({m * 100 / n:.1f}%)' for k, m in c.most_common()}); print('planted seen', {k: f"{t[k, True]} of {t[k, True] + t[k, False]}" for k in ('voice', 'moment', 'wrong', 'gender')}, 'seconds a call', round(sum(x['sec'] for x in s) / max(1, len(s)), 1), 'tokens a line', round(sum(x['tok'] for x in s) / max(1, n), 1))
if __name__ == '__main__':
    d = RAW / A[2]; (d / 'read').mkdir(parents=True, exist_ok=True); V = opt('--voices'); V = V.split(';') if V else L.SPEAK; G = opt('--group'); G = G and G.split(',')
    if A[1] == 'tally': tally(d)
    if A[1] == 'drop':
        n = 0
        for v in V:
            p = d / f'{slug(v)}.jsonl'; b = {(r['k'], r['t']): r for r in load(d / 'read' / f'{slug(v)}.jsonl') if r['fault']}; rows = load(p); out = [r for r in rows if (r['k'], r['t']) in b]
            if not out: continue
            with open(d / 'dropped.jsonl', 'a') as h: h.writelines(json.dumps(dict(v=v, k=r['k'], t=r['t'], why=f"reader, {b[r['k'], r['t']]['fault']}: {b[r['k'], r['t']]['why']}"), ensure_ascii=False) + '\n' for r in out)
            q = p.with_suffix('.tmp'); q.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in rows if (r['k'], r['t']) not in b)); q.replace(p); n += len(out)
        print(n, 'put out')
    if A[1] == 'pack':  # python3 read.py pack TAG [--pack 180] [--model claude-opus-5-6]
        R = {v: [(r['k'], r['t']) for r in load(d / f'{slug(v)}.jsonl')] for v in V}; POOL = collections.defaultdict(list); new = {}; jobs = [[]]; size = int(opt('--pack', 180))
        for v, x in R.items():
            for k, t in x: POOL[L.base(k)].append((v, t))
            done = {(r['k'], r['t']) for r in load(d / 'read' / f'{slug(v)}.jsonl')}; new[v] = [r for r in x if r not in done]
        if '--old' in A:
            for v in V:
                ks = {k for k, _ in new[v]}; [OLD.setdefault((v, r['k']), []).append(r['t']) for r in (finished(v) if ks else []) if r['k'] in ks]
        for v in sorted((v for v in V if new[v]), key=L.thrall):  # mercs, then thralls
            if jobs[-1] and sum(len(new[x]) for x in jobs[-1]) + len(new[v]) > size: jobs.append([])
            jobs[-1].append(v)
        with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex:
            for f in [ex.submit(pack, d, vs, new, i, opt('--model', 'claude-opus-5-6'), POOL) for i, vs in enumerate(jobs) if vs]: f.result()
        tally(d)
    if A[1] == 'read':
        R = {v: load(d / f'{slug(v)}.jsonl') for v in L.SPEAK}; POOL = dict(k=collections.defaultdict(list), v={v: [(r['k'], r['t']) for r in x] for v, x in R.items()}); jobs = []; t = time.time()
        if '--base' in A:  # another run's lines to plant from
            for v in L.SPEAK:
                for r in load(RAW / opt('--base') / f'{slug(v)}.jsonl'): POOL['v'][v].append((r['k'], r['t'])); POOL['k'][L.base(r['k'])].append((v, r['t']))
        for v, x in R.items():
            for r in x: POOL['k'][L.base(r['k'])].append((v, r['t']))
        for v in V:
            done = {(r['k'], r['t']) for r in load(d / 'read' / f'{slug(v)}.jsonl')}; order = {}; old = collections.defaultdict(list); new = collections.defaultdict(list)
            for k in L.keys(v): order.setdefault(L.base(k), len(order))
            for r in R[v]:
                if not G or r['k'].split('/')[0] in G: (old if (r['k'], r['t']) in done else new)[L.base(r['k'])].append((r['k'], r['t']))
            batch = []; no = 0
            for b in sorted(new, key=order.get):  # a moment is never cut in two
                if batch and len(batch) + len(new[b]) > SIZE: jobs.append((v, batch, no, old)); no += 1; batch = []
                batch += sorted(new[b], key=lambda x: L.sex(x[0]))
            if batch: jobs.append((v, batch, no, old))
        with ThreadPoolExecutor(int(opt('--lanes', 4))) as ex:
            for f in [ex.submit(read, d, v, p, i, opt('--model', 'sonnet'), POOL, o) for v, p, i, o in jobs]: f.result()
        print(f'{time.time() - t:.0f} s'); tally(d)
